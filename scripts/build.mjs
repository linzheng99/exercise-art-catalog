import { access, copyFile, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeReferenceLibrary } from './library.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const records = join(project, 'sources', 'exercises');
const artwork = join(project, 'sources', 'artwork', 'previews');
const output = join(project, 'dist');
const names = (await readdir(records)).filter((name) => name.endsWith('.md')).sort();
const splitTerms = (value = '') => value.split(/[、，,]/u).map((term) => term.trim()).filter(Boolean);

async function readExercise(filename) {
  const raw = await readFile(join(records, filename), 'utf8');
  const [intro, ...sections] = raw.trim().split(/^## /m);
  const [heading, description] = intro.trim().split(/\r?\n\s*\r?\n/);
  const fields = new Map([...intro.matchAll(/^\| (.+?) \| (.+?) \|$/gm)].map(([, key, value]) => [key, value]));
  const body = (name) => sections.find((section) => section.split(/\r?\n/, 1)[0] === name) ?? '';
  const steps = [...body('动作步骤').matchAll(/^\d+\. (.+)$/gm)].map(([, step]) => step);
  const mistakes = [...body('常见错误').matchAll(/^- (.+)$/gm)].map(([, mistake]) => mistake);
  const sources = [...body('来源').matchAll(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)]
    .map(([, title, url]) => ({ title, url }));
  const id = fields.get('动作标识')?.replaceAll('`', '');
  const required = ['英文名', '动作类型', '主要肌群', '器械'];
  if (!heading.startsWith('# ') || !description || !id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || filename !== `${id}.md` || required.some((field) => !fields.get(field)) || !steps.length || !mistakes.length || !sources.length) {
    throw new Error(`动作档案不完整或格式有误 ${filename}`);
  }

  const coverName = `${id}-cover.png`;
  const animationName = `${id}-loop.gif`;
  await access(join(artwork, coverName));
  const hasAnimation = await access(join(artwork, animationName)).then(() => true, () => false);
  return {
    id,
    name: heading.slice(2),
    english_name: fields.get('英文名'),
    aliases: [fields.get('中文别名'), fields.get('搜索词')].flatMap(splitTerms),
    description,
    muscle: fields.get('主要肌群'),
    secondary_muscles: splitTerms(fields.get('辅助肌群')),
    equipment: fields.get('器械'),
    movement_type: fields.get('动作类型'),
    artwork: `assets/${coverName}`,
    animation: hasAnimation ? `assets/${animationName}` : null,
    steps,
    mistakes,
    source: sources[0],
    sources,
  };
}

const exercises = await Promise.all(names.map(readExercise));
exercises.sort((first, second) => Number(Boolean(second.animation)) - Number(Boolean(first.animation)));
if (!exercises.some(({ id }) => id === 'front-squat')) throw new Error('首页需要杠铃前蹲插画');
const catalog = await mergeReferenceLibrary(exercises);

await rm(output, { recursive: true, force: true });
await cp(join(project, 'site'), output, { recursive: true });
await mkdir(join(output, 'assets'), { recursive: true });
const paths = exercises.flatMap(({ artwork: cover, animation }) => [cover, animation].filter(Boolean));
await Promise.all(paths.map((path) => copyFile(join(artwork, path.slice('assets/'.length)), join(output, path))));
await writeFile(join(output, 'manifest.json'), `${JSON.stringify(catalog)}\n`);
console.log(`已构建 ${catalog.exercises.length} 个动作（${exercises.length} 个带插画），输出到 dist/`);
