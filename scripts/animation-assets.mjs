import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const gifEdge = 400;
const webpEdge = 640;
const gifOptions = { colours: 128, dither: 0.1, effort: 5, reuse: false, keepDuplicateFrames: true };
const webpOptions = { quality: 72, alphaQuality: 100, effort: 4, smartSubsample: true, minSize: true };
const encoderVersion = JSON.stringify({ version: 1, versions: sharp.versions, gifEdge, webpEdge, gifOptions, webpOptions });

function dimensions(image) {
  return { width: image.width, height: image.pageHeight ?? image.height };
}

async function compareAnimation(data, source) {
  const image = await sharp(data, { animated: true }).metadata();
  const sameDelays = image.delay?.length === source.delay.length &&
    image.delay.every((delay, index) => delay === source.delay[index]);
  if (image.pages !== source.pages || image.loop !== source.loop || !sameDelays || image.hasAlpha !== source.hasAlpha) return null;
  return { data, bytes: data.length, ...dimensions(image) };
}

async function encodeVariants(original, filename) {
  const source = await sharp(original, { animated: true }).metadata();
  if (source.format !== 'gif' || source.pages < 2 || source.delay?.length !== source.pages) {
    throw new Error(`无法读取 GIF 动图的帧信息 ${filename}`);
  }
  const timing = { loop: source.loop, delay: source.delay };
  const resized = (edge) => sharp(original, { animated: true }).resize({
    width: edge, height: edge, fit: 'inside', withoutEnlargement: true,
  });
  const [gif, webp] = await Promise.all([
    resized(gifEdge).gif({ ...gifOptions, ...timing }).toBuffer().then((data) => compareAnimation(data, source)),
    // Preserve the master resolution where possible to avoid introducing partial alpha at the edge.
    resized(webpEdge).webp({ ...webpOptions, ...timing }).toBuffer().then((data) => compareAnimation(data, source)),
  ]);

  const fallback = { data: original, bytes: original.length, ...dimensions(source) };
  const publishedGif = gif && gif.bytes < fallback.bytes ? gif : fallback;
  return webp && webp.bytes < publishedGif.bytes ? { gif: publishedGif, webp } : { gif: publishedGif };
}

async function readIndex(directory) {
  try {
    return JSON.parse(await readFile(join(directory, 'variants.json'), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function cacheVariants(directory, variants) {
  const staging = await mkdtemp(`${directory}-`);
  try {
    const index = {};
    for (const [format, { data, ...metadata }] of Object.entries(variants)) {
      await writeFile(join(staging, `animation.${format}`), data);
      index[format] = metadata;
    }
    await writeFile(join(staging, 'variants.json'), JSON.stringify(index));
    try {
      await rename(staging, directory);
      return index;
    } catch (error) {
      // Another build can publish the same content-addressed entry while we encode.
      if (error.code !== 'EEXIST' && error.code !== 'ENOTEMPTY') throw error;
      const existing = await readIndex(directory);
      if (!existing) throw error;
      return existing;
    }
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

export async function prepareAnimation(animation, sourceDirectory, cacheDirectory) {
  const filename = basename(animation);
  const original = await readFile(join(sourceDirectory, filename));
  const key = createHash('sha256').update(encoderVersion).update(original).digest('hex');
  const directory = join(cacheDirectory, key);
  let index = await readIndex(directory);
  if (!index) {
    await mkdir(cacheDirectory, { recursive: true });
    index = await cacheVariants(directory, await encodeVariants(original, filename));
  }

  const animationFormats = {};
  const files = [];
  for (const [format, metadata] of Object.entries(index)) {
    const path = format === 'gif' ? animation : animation.replace(/\.gif$/u, `.${format}`);
    animationFormats[format] = { path, ...metadata };
    files.push([path, join(directory, `animation.${format}`)]);
  }
  return { animationFormats, files };
}
