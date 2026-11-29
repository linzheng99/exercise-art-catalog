import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const batchSize = 8;
const priority = [
  'glute-bridge', 'forearm-plank', 'fedb-barbell-curl', 'fedb-barbell-bench-press-medium-grip',
  'fedb-barbell-deadlift', 'fedb-pullups', 'fedb-leg-extensions', 'bodyweight-squat',
  'push-up', 'front-squat', 'dumbbell-curl', 'dumbbell-lateral-raise', 'bent-over-dumbbell-row',
  'lat-pulldown', 'fedb-dumbbell-bench-press', 'fedb-seated-cable-rows',
];
const positions = new Map(priority.map((id, index) => [id, index]));
const staticHolds = new Set([
  'fedb-adductor-groin',
  'fedb-all-fours-quad-stretch',
  'fedb-ankle-on-the-knee',
  'fedb-balance-board',
  'fedb-behind-head-chest-stretch',
  'fedb-brachialis-smr',
  'fedb-calf-stretch-elbows-against-wall',
  'fedb-calf-stretch-hands-against-wall',
  'fedb-cat-stretch',
  'fedb-chair-lower-back-stretch',
  'fedb-chair-upper-body-stretch',
  'fedb-chest-stretch-on-stability-ball',
  'fedb-childs-pose',
  'fedb-chin-to-chest-stretch',
  'fedb-crucifix',
  'fedb-dancers-stretch',
  'fedb-elbows-back',
  'fedb-hamstring-stretch',
  'fedb-hug-a-ball',
  'fedb-hug-knees-to-chest',
  'fedb-intermediate-groin-stretch',
  'fedb-intermediate-hip-flexor-and-quad-stretch',
  'fedb-isometric-chest-squeezes',
  'fedb-isometric-neck-exercise-front-and-back',
  'fedb-isometric-neck-exercise-sides',
  'fedb-it-band-and-glute-stretch',
  'fedb-knee-across-the-body',
  'fedb-kneeling-forearm-stretch',
  'fedb-kneeling-hip-flexor',
  'fedb-latissimus-dorsi-smr',
  'fedb-leg-up-hamstring-stretch',
  'fedb-looking-at-ceiling',
  'fedb-lying-bent-leg-groin',
  'fedb-lying-crossover',
  'fedb-lying-glute',
  'fedb-lying-hamstring',
  'fedb-lying-prone-quadriceps',
  'fedb-middle-back-stretch',
  'fedb-on-your-back-quad-stretch',
  'fedb-on-your-side-quad-stretch',
  'fedb-one-arm-against-wall',
  'fedb-one-half-locust',
  'fedb-one-handed-hang',
  'fedb-one-knee-to-chest',
  'fedb-overhead-lat',
  'fedb-overhead-stretch',
  'fedb-overhead-triceps',
  'fedb-peroneals-stretch',
  'fedb-plate-pinch',
  'fedb-posterior-tibialis-stretch',
  'fedb-pyramid',
  'fedb-quad-stretch',
  'fedb-seated-biceps',
  'fedb-seated-calf-stretch',
  'fedb-seated-floor-hamstring-stretch',
  'fedb-seated-front-deltoid',
  'fedb-seated-glute',
  'fedb-seated-hamstring',
  'fedb-seated-hamstring-and-calf-stretch',
  'fedb-seated-overhead-stretch',
  'fedb-shoulder-stretch',
  'fedb-side-bridge',
  'fedb-side-lying-floor-stretch',
  'fedb-side-lying-groin-stretch',
  'fedb-side-neck-stretch',
  'fedb-side-wrist-pull',
  'fedb-standing-biceps-stretch',
  'fedb-standing-elevated-quad-stretch',
  'fedb-standing-gastrocnemius-calf-stretch',
  'fedb-standing-hamstring-and-calf-stretch',
  'fedb-standing-hip-flexors',
  'fedb-standing-lateral-stretch',
  'fedb-standing-soleus-and-achilles-stretch',
  'fedb-standing-toe-touches',
  'fedb-stomach-vacuum',
  'fedb-the-straddle',
  'fedb-tricep-side-stretch',
  'fedb-triceps-stretch',
  'fedb-upper-back-leg-grab',
  'fedb-upper-back-stretch',
  'fedb-upward-stretch',
  'musclewiki-long-lever-forearm-plank',
  'musclewiki-weighted-forearm-plank',
]);
const { values } = parseArgs({ options: { batch: { type: 'string' }, json: { type: 'boolean' } } });
const { exercises } = JSON.parse(await readFile(new URL('../.generated/public/manifest.json', import.meta.url), 'utf8'));

function describeArtwork(item) {
  const motion = item.movement_type === '等长支撑' || staticHolds.has(item.id)
    ? 'still'
    : item.movement_type === '拉伸' ? 'review' : 'loop';
  let status = 'pending';
  if (item.artwork) status = item.animation || motion === 'still' ? 'ready' : 'cover-ready';
  return { motion, status };
}

const entries = exercises.toSorted((a, b) => {
  const priorityDifference = (positions.get(a.id) ?? priority.length) - (positions.get(b.id) ?? priority.length);
  return priorityDifference || a.id.localeCompare(b.id, 'en');
}).map((item, index) => ({
  batch: Math.floor(index / batchSize) + 1,
  id: item.id,
  name: item.name,
  ...describeArtwork(item),
  artwork: item.artwork,
  animation: item.animation,
  source: item.source.url,
}));

const summary = {
  total: entries.length,
  batches: Math.ceil(entries.length / batchSize),
  illustrated: entries.filter(({ artwork }) => artwork).length,
  animated: entries.filter(({ animation }) => animation).length,
  ready: entries.filter(({ status }) => status === 'ready').length,
};
const batch = values.batch == null ? null : Number(values.batch);
if (batch !== null && (!Number.isSafeInteger(batch) || batch < 1 || batch > summary.batches)) {
  throw new Error(`批次必须是 1–${summary.batches} 的整数`);
}

if (values.json) {
  const selected = batch === null ? entries : entries.filter((item) => item.batch === batch);
  console.log(JSON.stringify({ ...summary, entries: selected }, null, 2));
} else {
  const labels = { ready: '已完成', 'cover-ready': '已有封面', pending: '待绘制' };
  const next = batch ?? entries.find(({ status }) => status !== 'ready')?.batch;
  console.log(`共 ${summary.total} 条 / ${summary.batches} 批 · ${summary.illustrated} 张封面 · ${summary.animated} 段动图 · ${summary.ready} 条已完成`);
  if (next) {
    console.log(`第 ${next} 批`);
    for (const item of entries.filter(({ batch }) => batch === next)) {
      console.log(`${labels[item.status]}\t${item.name}\t${item.id}`);
    }
  }
}
