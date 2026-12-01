import { copyFile, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeReferenceLibrary } from './library.mjs';
import { prepareAnimation } from './animation-assets.mjs';
import { withTrainingVolume } from './training-volume.mjs';
import { withEnergyProfiles } from './energy-profiles.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const records = join(project, 'sources', 'exercises');
const artwork = join(project, 'sources', 'artwork', 'previews');
const output = join(project, '.generated', 'public');
const animationCache = join(project, '.generated', 'animation-cache');
const names = (await readdir(records)).filter((name) => name.endsWith('.md')).sort();
const artworkFiles = new Set(await readdir(artwork));
const splitTerms = (value = '') => value.split(/[、，,]/u).map((term) => term.trim()).filter(Boolean);

function withArtwork(item) {
  const cover = `${item.id}-cover.png`;
  const loop = `${item.id}-loop.gif`;
  if (artworkFiles.has(loop) && !artworkFiles.has(cover)) throw new Error(`动图缺少封面 ${item.id}`);
  return {
    ...item,
    artwork: artworkFiles.has(cover) ? `assets/${cover}` : null,
    animation: artworkFiles.has(loop) ? `assets/${loop}` : null,
  };
}

function exerciseListEntry(item) {
  return {
    id: item.id,
    name: item.name,
    name_language: item.name_language,
    english_name: item.english_name,
    aliases: item.aliases,
    muscle: item.muscle,
    secondary_muscles: item.secondary_muscles,
    equipment: item.equipment,
    movement_type: item.movement_type,
    difficulty: item.difficulty,
    artwork: item.artwork,
    animation: item.animation,
    source_names: [...new Set((item.sources ?? [item.source]).map(({ title }) => title.split(' · ', 1)[0]))],
    detail: `exercise-details/${item.id}.json`,
  };
}

async function readExercise(filename) {
  const raw = await readFile(join(records, filename), 'utf8');
  const [intro, ...sections] = raw.trim().split(/^## /m);
  const [heading, description] = intro.trim().split(/\r?\n\s*\r?\n/);
  const fields = new Map([...intro.matchAll(/^\| (.+?) \| (.+?) \|$/gm)].map(([, key, value]) => [key, value]));
  const body = (name) => sections.find((section) => section.split(/\r?\n/, 1)[0] === name) ?? '';
  const readSteps = (section) => [...body(section).matchAll(/^\d+\. (.+)$/gm)].map(([, step]) => step);
  const steps = readSteps('动作步骤');
  const englishSteps = readSteps('英文步骤');
  const mistakes = [...body('常见错误').matchAll(/^- (.+)$/gm)].map(([, mistake]) => mistake);
  const sources = [...body('来源').matchAll(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)]
    .map(([, title, url]) => ({ title, url }));
  const id = fields.get('动作标识')?.replaceAll('`', '');
  const required = ['英文名', '动作类型', '主要肌群', '器械'];
  if (!heading.startsWith('# ') || !description || !id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || filename !== `${id}.md` || required.some((field) => !fields.get(field)) || !steps.length || !mistakes.length || !sources.length) {
    throw new Error(`动作档案不完整或格式有误 ${filename}`);
  }

  if (!artworkFiles.has(`${id}-cover.png`)) throw new Error(`动作档案缺少封面 ${id}`);
  return withArtwork({
    id,
    name: heading.slice(2),
    english_name: fields.get('英文名'),
    aliases: [fields.get('中文别名'), fields.get('搜索词')].flatMap(splitTerms),
    description,
    muscle: fields.get('主要肌群'),
    secondary_muscles: splitTerms(fields.get('辅助肌群')),
    equipment: fields.get('器械'),
    movement_type: fields.get('动作类型'),
    steps,
    ...(englishSteps.length ? { steps_translations: { en: englishSteps } } : {}),
    mistakes,
    source: sources[0],
    sources,
  });
}

const exercises = await Promise.all(names.map(readExercise));
exercises.sort((first, second) => Number(Boolean(second.animation)) - Number(Boolean(first.animation)));
const catalog = await mergeReferenceLibrary(exercises);
catalog.exercises = catalog.exercises.map((item) => withEnergyProfiles(withTrainingVolume(withArtwork(item))));

const animationFiles = [];
const animatedExercises = catalog.exercises.filter(({ animation }) => animation);
const encodingConcurrency = 4;
for (let offset = 0; offset < animatedExercises.length; offset += encodingConcurrency) {
  const batch = animatedExercises.slice(offset, offset + encodingConcurrency);
  await Promise.all(batch.map(async (item) => {
    const { animationFormats, files } = await prepareAnimation(item.animation, artwork, animationCache);
    item.animation_formats = animationFormats;
    animationFiles.push(...files);
  }));
}

await rm(output, { recursive: true, force: true });
await cp(join(project, 'public'), output, { recursive: true });
await Promise.all(['assets', 'exercise-details'].map((directory) => mkdir(join(output, directory), { recursive: true })));
const covers = catalog.exercises.flatMap(({ artwork: cover }) => cover ? [[cover, join(artwork, cover.slice('assets/'.length))]] : []);
await Promise.all([...covers, ...animationFiles].map(([path, source]) => copyFile(source, join(output, path))));
const entries = catalog.exercises.map(exerciseListEntry);
const writeJSON = (path, data) => writeFile(join(output, path), `${JSON.stringify(data)}\n`);
const { schema_version } = catalog;
await Promise.all(catalog.exercises.map((exercise, index) => writeJSON(entries[index].detail, { schema_version, exercise })));
await Promise.all([
  writeJSON('manifest.json', catalog),
  writeJSON('manifest-lite.json', { schema_version, exercises: entries }),
]);
const illustrated = catalog.exercises.filter(({ artwork }) => artwork).length;
const animated = catalog.exercises.filter(({ animation }) => animation).length;
console.log(`已生成 ${catalog.exercises.length} 个动作（${illustrated} 个带插画、${animated} 个带动图）的站点数据`);
