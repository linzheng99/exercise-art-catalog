const workoutShow = (slug, kind, sets, amount) => ({
  kind,
  sets: [sets, sets],
  amount,
  source: { title: 'Workout Show', url: `https://workout.show/info/${slug}` },
});

// 按站内动作标识匹配同一变式，避免将自重动作的数值套给负重变式。
const exerciseReferences = new Map([
  ['bodyweight-squat', workoutShow('squats', 'reps', 3, [12, 15])],
  ['glute-bridge', workoutShow('hip-bridge', 'reps', 3, [12, 15])],
  ['push-up', workoutShow('push-ups', 'reps', 3, [8, 15])],
  ['forearm-plank', workoutShow('plank', 'hold', 3, [20, 60])],
  ['fedb-crunches', workoutShow('crunches', 'reps', 3, [15, 20])],
  ['fedb-superman', workoutShow('superman', 'reps', 3, [10, 12])],
  // 30 秒同时符合外站的轮次示例与本目录的动作步骤。
  ['fedb-mountain-climbers', workoutShow('mountain-climbers', 'rounds', 3, [30, 30])],
]);

const strengthMovements = new Set([
  '力量训练', '水平拉', '深蹲', '屈肘', '肩外展', '髋伸', '垂直拉', '水平推', '动态支撑',
]);

const strengthExceptions = new Set([
  'fedb-balance-board', 'fedb-downward-facing-balance', 'fedb-iron-cross',
  'fedb-isometric-neck-exercise-front-and-back', 'fedb-isometric-neck-exercise-sides',
  'fedb-plate-pinch', 'fedb-side-bridge', 'fedb-sled-overhead-backward-walk',
]);

const unilateralStretches = new Set([
  'fedb-calf-stretch-hands-against-wall', 'fedb-kneeling-hip-flexor',
  'fedb-seated-calf-stretch', 'fedb-seated-hamstring-and-calf-stretch', 'fedb-seated-overhead-stretch',
  'fedb-standing-hamstring-and-calf-stretch', 'fedb-triceps-stretch',
]);

const generalStrength = {
  kind: 'reps',
  sets: [1, 3],
  amount: [8, 12],
  source: {
    title: '通用力量参考',
    url: 'https://professional.heart.org/en/science-news/resistance-exercise-training-in-individuals-with-and-without-cardiovascular-disease-2023-update%5Ctop-things-to-know',
  },
};

const generalStretch = {
  kind: 'hold',
  sets: [3, 5],
  amount: [10, 30],
  per_side: true,
  source: {
    title: '通用拉伸参考',
    url: 'https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/flexibility-exercise-stretching',
  },
};

export function withTrainingVolume(item) {
  const reference = exerciseReferences.get(item.id);
  if (reference) return { ...item, training_volume: reference };
  if (unilateralStretches.has(item.id)) return { ...item, training_volume: generalStretch };
  if (strengthMovements.has(item.movement_type) && item.difficulty !== 'expert' && !strengthExceptions.has(item.id)) {
    return { ...item, training_volume: generalStrength };
  }
  return item;
}
