const range = (value) => Array.isArray(value) ? value : [value, value];

const reference = (source, kind, sets, amount, options) => ({
  kind,
  sets: range(sets),
  amount: range(amount),
  source,
  ...options,
});

const workoutShow = (slug, kind, sets, amount, options) =>
  reference({ title: 'Workout Show', url: `https://workout.show/info/${slug}` }, kind, sets, amount, options);

const nscaPrograms = {
  title: 'NSCA 专项训练示例',
  url: 'https://www.nsca.com/education/articles/ptq/time-efficient-training/',
};
const catalystBasics = {
  title: 'Catalyst Athletics · Back to Basics',
  url: 'https://www.catalystathletics.com/olympic-weightlifting-training-program/73/Back-to-Basics/',
};
const catalystProgram = {
  title: 'Catalyst Athletics · 举重训练计划',
  url: 'https://www.catalystathletics.com/article/1686/The-Simplest-Olympic-Weightlifting-Program-in-the-World/',
};
const concept2 = {
  title: 'Concept2 · 入门训练',
  url: 'https://www.concept2.com/blog/getting-started-try-these-workouts',
};
const nhsRunning = {
  title: 'NHS Couch to 5K',
  url: 'https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan/',
};

// 按站内动作标识匹配同一变式，避免将自重动作的数值套给负重变式。
const exerciseReferences = new Map([
  ['bodyweight-squat', workoutShow('squats', 'reps', 3, [12, 15])],
  ['glute-bridge', workoutShow('hip-bridge', 'reps', 3, [12, 15])],
  ['push-up', workoutShow('push-ups', 'reps', 3, [8, 15])],
  ['forearm-plank', workoutShow('plank', 'hold', 3, [20, 60])],
  ['fedb-crunches', workoutShow('crunches', 'reps', 3, [15, 20])],
  ['fedb-dead-bug', workoutShow('dead-bug', 'reps', 3, [8, 10], { per_side: true })],
  ['fedb-side-bridge', workoutShow('side-plank', 'hold', 3, [15, 45], { per_side: true })],
  ['fedb-superman', workoutShow('superman', 'reps', 3, [10, 12])],
  // 30 秒同时符合外站的轮次示例与本目录的动作步骤。
  ['fedb-mountain-climbers', workoutShow('mountain-climbers', 'rounds', 3, 30)],
  ['fedb-dumbbell-bench-press', reference(nscaPrograms, 'reps', 3, 15)],
  ['fedb-seated-dumbbell-press', reference(nscaPrograms, 'reps', 3, 15)],
  ['fedb-seated-leg-curl', reference(nscaPrograms, 'reps', 3, 15)],
  ['fedb-standing-dumbbell-calf-raise', reference(nscaPrograms, 'reps', 3, 15)],
  ['fedb-trap-bar-deadlift', reference(nscaPrograms, 'reps', 3, [5, 6], { rest_seconds: 120 })],
  ['fedb-romanian-deadlift', reference(nscaPrograms, 'reps', 3, [5, 6], { rest_seconds: 120 })],
  ['fedb-overhead-slam', reference(nscaPrograms, 'reps', 3, 15)],
  ['front-squat', reference(catalystProgram, 'reps', [3, 5], 3)],
  ['fedb-barbell-squat', reference(catalystProgram, 'reps', [3, 5], 5)],
  ['fedb-push-press', reference(catalystBasics, 'reps', 3, 5)],
  ['fedb-hang-clean', reference(catalystBasics, 'reps', 5, 3)],
  ['fedb-hang-snatch', reference(catalystBasics, 'reps', 5, 3)],
  ['musclewiki-weighted-forearm-plank', reference({
    title: 'Catalyst Athletics · 举重队示范训练周',
    url: 'https://www.catalystathletics.com/olympic-weightlifting-teams/',
  }, 'hold', 3, [20, 30])],
  ['fedb-rope-jumping', reference(nscaPrograms, 'rounds', 3, [20, 30])],
  ['fedb-rowing-stationary', reference(concept2, 'rounds', [1, 4], [180, 300])],
  ['fedb-bicycling-stationary', reference(concept2, 'rounds', 1, [900, 1200], { continuous: true })],
  ['fedb-bicycling', reference({
    title: 'Cycling UK · 骑行入门',
    url: 'https://www.cyclinguk.org/article/getting-fit-through-cycling',
  }, 'rounds', 1, [1200, 1800], { continuous: true })],
  ['fedb-walking-treadmill', reference({
    title: 'NHS · 健康步行',
    url: 'https://www.nhs.uk/live-well/exercise/walking-for-health/',
  }, 'rounds', 1, 600, { continuous: true })],
  ['fedb-jogging-treadmill', reference(nhsRunning, 'rounds', 8, 60, { rest_seconds: 90 })],
  ['fedb-running-treadmill', reference(nhsRunning, 'rounds', 1, [1200, 1800], { continuous: true })],
]);

const strengthMovements = new Set([
  '力量训练', '水平拉', '深蹲', '屈肘', '肩外展', '髋伸', '垂直拉', '水平推', '动态支撑',
]);

const strengthExceptions = new Set([
  'fedb-balance-board', 'fedb-downward-facing-balance', 'fedb-iron-cross',
  'fedb-isometric-neck-exercise-front-and-back', 'fedb-isometric-neck-exercise-sides',
  'fedb-plate-pinch', 'fedb-side-bridge', 'fedb-sled-overhead-backward-walk',
]);

// 按步骤核对静态、单侧与动态动作。上游「拉伸」也包含动态热身和搭档抗阻。
const unilateralStretches = new Set([
  'fedb-all-fours-quad-stretch', 'fedb-ankle-on-the-knee',
  'fedb-calf-stretch-hands-against-wall', 'fedb-chair-leg-extended-stretch',
  'fedb-chair-lower-back-stretch', 'fedb-dancers-stretch',
  'fedb-hamstring-stretch', 'fedb-intermediate-groin-stretch',
  'fedb-intermediate-hip-flexor-and-quad-stretch', 'fedb-it-band-and-glute-stretch',
  'fedb-knee-across-the-body', 'fedb-kneeling-hip-flexor', 'fedb-leg-up-hamstring-stretch',
  'fedb-middle-back-stretch', 'fedb-on-your-back-quad-stretch', 'fedb-on-your-side-quad-stretch',
  'fedb-one-arm-against-wall', 'fedb-one-knee-to-chest', 'fedb-peroneals-stretch',
  'fedb-posterior-tibialis-stretch', 'fedb-quad-stretch', 'fedb-runners-stretch',
  'fedb-seated-calf-stretch', 'fedb-seated-floor-hamstring-stretch',
  'fedb-seated-hamstring-and-calf-stretch', 'fedb-seated-overhead-stretch',
  'fedb-shoulder-stretch', 'fedb-side-lying-floor-stretch', 'fedb-side-lying-groin-stretch',
  'fedb-side-neck-stretch', 'fedb-side-wrist-pull', 'fedb-spinal-stretch',
  'fedb-standing-elevated-quad-stretch', 'fedb-standing-gastrocnemius-calf-stretch',
  'fedb-standing-hamstring-and-calf-stretch', 'fedb-standing-hip-flexors',
  'fedb-standing-lateral-stretch', 'fedb-standing-soleus-and-achilles-stretch',
  'fedb-tricep-side-stretch', 'fedb-triceps-stretch',
]);

const bilateralStretches = new Set([
  'fedb-calf-stretch-elbows-against-wall', 'fedb-cat-stretch', 'fedb-chair-upper-body-stretch',
  'fedb-childs-pose', 'fedb-chin-to-chest-stretch',
  'fedb-elbows-back', 'fedb-hug-a-ball', 'fedb-hug-knees-to-chest',
  'fedb-kneeling-forearm-stretch', 'fedb-pyramid', 'fedb-standing-biceps-stretch',
  'fedb-standing-toe-touches', 'fedb-the-straddle', 'fedb-upper-back-leg-grab',
  'fedb-upper-back-stretch', 'fedb-upward-stretch',
]);

const bilateralJumps = new Set([
  'fedb-box-jump-multiple-response', 'fedb-bench-jump', 'fedb-depth-jump-leap',
  'fedb-double-leg-butt-kick', 'fedb-dumbbell-seated-box-jump', 'fedb-freehand-jump-squat',
  'fedb-frog-hops', 'fedb-front-box-jump', 'fedb-front-cone-hops-or-hurdle-hops',
  'fedb-hurdle-hops', 'fedb-knee-tuck-jump', 'fedb-lateral-box-jump', 'fedb-linear-depth-jump',
  'fedb-rocket-jump', 'fedb-standing-long-jump', 'fedb-weighted-jump-squat',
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
  source: {
    title: '通用拉伸参考',
    url: 'https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/flexibility-exercise-stretching',
  },
};

const generalJump = reference({
  title: 'NSCA · 增强式训练指南',
  url: 'https://www.nsca.com/education/articles/kinetic-select/plyometric-exercises/',
}, 'reps', 3, [2, 5]);

export function withTrainingVolume(item) {
  const exact = exerciseReferences.get(item.id);
  if (exact) return { ...item, training_volume: exact };
  if (unilateralStretches.has(item.id)) return { ...item, training_volume: { ...generalStretch, per_side: true } };
  if (bilateralStretches.has(item.id)) return { ...item, training_volume: generalStretch };
  if (bilateralJumps.has(item.id)) return { ...item, training_volume: generalJump };
  if (strengthMovements.has(item.movement_type) && item.difficulty !== 'expert' && !strengthExceptions.has(item.id)) {
    return { ...item, training_volume: generalStrength };
  }
  return item;
}
