import { readFile } from 'node:fs/promises';

const library = new URL('../sources/library/', import.meta.url);
const projectIDs = {
  'fedb-band-hip-adductions': 'Band_Hip_Adductions',
  'bent-over-dumbbell-row': 'Bent_Over_Two-Dumbbell_Row_With_Palms_In',
  'bodyweight-squat': 'Bodyweight_Squat',
  'fedb-cable-hip-adduction': 'Cable_Hip_Adduction',
  'fedb-dumbbell-lying-pronation': 'Dumbbell_Lying_Pronation',
  'fedb-dumbbell-lying-supination': 'Dumbbell_Lying_Supination',
  'fedb-dumbbell-seated-one-leg-calf-raise': 'Dumbbell_Seated_One-Leg_Calf_Raise',
  'dumbbell-curl': 'Dumbbell_Bicep_Curl',
  'dumbbell-lateral-raise': 'Side_Lateral_Raise',
  'forearm-plank': 'Plank',
  'front-squat': 'Front_Squat_Clean_Grip',
  'glute-bridge': 'Butt_Lift_Bridge',
  'fedb-iron-cross': 'Iron_Cross',
  'lat-pulldown': 'Wide-Grip_Lat_Pulldown',
  'fedb-lower-back-curl': 'Lower_Back_Curl',
  'fedb-one-arm-kettlebell-swings': 'One-Arm_Kettlebell_Swings',
  'push-up': 'Pushups',
  'fedb-push-press': 'Push_Press',
};

const muscles = {
  abdominals: '腹肌', abductors: '髋外展肌群', adductors: '髋内收肌群',
  biceps: '肱二头肌', calves: '小腿肌群', chest: '胸大肌', forearms: '前臂肌群',
  glutes: '臀肌', hamstrings: '腘绳肌', lats: '背阔肌', 'lower back': '下背部',
  'middle back': '中背部', neck: '颈部', quadriceps: '股四头肌', shoulders: '肩部肌群',
  traps: '斜方肌', triceps: '肱三头肌',
};
const equipment = {
  bands: '弹力带', barbell: '杠铃', 'body only': '自重', cable: '绳索器械',
  dumbbell: '哑铃', 'e-z curl bar': '曲杆杠铃', 'exercise ball': '健身球',
  'foam roll': '泡沫轴', kettlebells: '壶铃', machine: '固定器械',
  'medicine ball': '药球', other: '其他器械',
};
const equipmentOverrides = {
  Ab_Roller: '健腹轮', Bench_Dips: '训练凳', Box_Jump_Multiple_Response: '跳箱',
  'Chin-Up': '单杠', Hanging_Leg_Raise: '单杠', Hanging_Pike: '单杠', Pullups: '单杠',
};
const categories = {
  cardio: '有氧', 'olympic weightlifting': '奥林匹克举重', plyometrics: '爆发力',
  powerlifting: '力量举', strength: '力量训练', stretching: '拉伸', strongman: '壮汉训练',
};

async function readJSON(filename) {
  return JSON.parse(await readFile(new URL(filename, library), 'utf8'));
}

function additionalSources(id, { musclewiki, repdb }) {
  const sources = [{
    title: 'Free Exercise DB',
    url: `https://github.com/yuhonas/free-exercise-db/blob/main/exercises/${encodeURIComponent(id)}.json`,
  }];
  if (musclewiki[id]) sources.push({ title: 'MuscleWiki', url: `https://musclewiki.com/exercise/${musclewiki[id]}` });
  if (repdb[id]) sources.push({ title: 'RepDB', url: `https://exercise-dataset.com/exercise/${repdb[id]}/` });
  return sources;
}

function referenceExercise(raw, indexes) {
  const chinese = indexes.chinese[raw.id];
  const sources = additionalSources(raw.id, indexes);
  const translatedMuscles = [...new Set([...raw.primaryMuscles, ...raw.secondaryMuscles].map((name) => muscles[name] ?? name))];
  const id = `fedb-${raw.id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

  return {
    id,
    name: chinese?.[0] ?? raw.name,
    name_language: chinese ? 'zh-CN' : 'en',
    english_name: raw.name,
    aliases: chinese?.slice(1) ?? [],
    description: '',
    muscle: translatedMuscles[0] ?? '未标注',
    secondary_muscles: translatedMuscles.slice(1),
    equipment: equipmentOverrides[raw.id] ?? equipment[raw.equipment] ?? raw.equipment ?? '未标注',
    movement_type: categories[raw.category] ?? raw.category,
    artwork: null,
    animation: null,
    steps: raw.instructions.map((step) => step.trim()).filter(Boolean),
    steps_language: 'en',
    mistakes: [],
    source: sources[0],
    sources,
    source_id: raw.id,
  };
}

function withReferenceLinks(item, indexes) {
  const id = projectIDs[item.id];
  if (!id) return item;
  const linked = additionalSources(id, indexes).filter(({ title }) => !item.sources.some((source) => source.title === title));
  return { ...item, sources: [...item.sources, ...linked], source_id: id };
}

export async function mergeReferenceLibrary(illustrated) {
  const [snapshot, indexes, websiteReferences] = await Promise.all([
    readJSON('free-exercise-db.json'), readJSON('references.json'), readJSON('website-references.json'),
  ]);
  const originalIDs = new Set(snapshot.exercises.map(({ id }) => id));
  const mappedIDs = new Set(illustrated.map(({ id }) => projectIDs[id]).filter(Boolean));
  const indexedIDs = [...mappedIDs, ...Object.values(indexes).flatMap(Object.keys)];
  if (originalIDs.size !== snapshot.exercises.length || indexedIDs.some((id) => !originalIDs.has(id))) {
    throw new Error('动作来源索引包含失效或重复的 Free Exercise DB 标识');
  }

  const references = snapshot.exercises.filter(({ id }) => !mappedIDs.has(id)).map((raw) => referenceExercise(raw, indexes));
  for (const item of websiteReferences) {
    references.push({ ...item, name_language: 'zh-CN', artwork: null, animation: null, steps: [], mistakes: [], sources: [item.source] });
  }
  references.sort((first, second) => Number(first.name_language === 'en') - Number(second.name_language === 'en'));
  const exercises = [...illustrated.map((item) => withReferenceLinks(item, indexes)), ...references];
  if (new Set(exercises.map(({ id }) => id)).size !== exercises.length) throw new Error('动作目录存在重复的站内标识');

  return {
    schema_version: 1,
    upstream: { free_exercise_db: { count: snapshot.exercises.length, blob_sha: snapshot.blob_sha, license: snapshot.license } },
    exercises,
  };
}
