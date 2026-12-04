function profile(code, met, label, category = 'conditioning-exercise') {
  return { code, met, label, source: `https://pacompendium.com/${category}/` };
}

const bodyweight = [
  profile('02056', 3, '常规自重训练'),
  profile('02057', 6.5, '高强度自重训练'),
];
const vigorousResistance = profile('02050', 6, '高强度抗阻训练');
const squatOrDeadlift = [profile('02052', 5, '负重深蹲或硬拉训练'), vigorousResistance];
const mildStretch = [profile('02101', 2.3, '轻度拉伸')];

// 先匹配能识别到动作或器械的参考条件。其余动作按同类活动估算。
const exerciseProfiles = new Map([
  ['bodyweight-squat', bodyweight],
  ['push-up', bodyweight],
  ['fedb-crunches', bodyweight],
  ['front-squat', squatOrDeadlift],
  ['fedb-barbell-deadlift', squatOrDeadlift],
  ['forearm-plank', [profile('02024', 2.8, '轻度徒手训练（含平板支撑）')]],
  ['fedb-kneeling-hip-flexor', mildStretch],
  ['fedb-standing-hamstring-and-calf-stretch', mildStretch],
  ['fedb-triceps-stretch', mildStretch],
  ['fedb-bicycling', [
    profile('01015', 4.3, '轻松骑行', 'bicycling'),
    profile('01016', 7, '中等用力骑行', 'bicycling'),
  ]],
  ['fedb-bicycling-stationary', [
    profile('01214', 4, '轻松骑行 · 50 瓦参考', 'bicycling'),
    profile('01220', 6, '中等至较高强度 · 90–100 瓦参考', 'bicycling'),
  ]],
  ['fedb-elliptical-trainer', [
    profile('02048', 5, '中等用力'),
    profile('02049', 9, '高强度'),
  ]],
  ['fedb-walking-treadmill', [
    profile('17352', 3.5, '平坡 · 4.0–4.7 km/h', 'walking'),
    profile('17358', 4.8, '平坡 · 5.6–6.3 km/h', 'walking'),
  ]],
  ['fedb-rope-jumping', [
    profile('15552', 8.3, '慢速 · 少于 100 次/分钟', 'sports'),
    profile('15551', 11.8, '中速 · 100–120 次/分钟', 'sports'),
  ]],
  ['fedb-rowing-stationary', [
    profile('02071', 5, '中等用力 · 低于 100 瓦'),
    profile('02072', 7.5, '高强度 · 100–149 瓦'),
  ]],
  ['fedb-step-mill', [profile('02065', 9.3, '台阶式爬楼机 · 常规')]],
]);

const strengthTraining = [
  profile('02054', 3.5, '常规抗阻训练 · 不同阻力'),
  vigorousResistance,
];
const mobility = [
  ...mildStretch,
  profile('02024', 2.8, '轻度动态活动参考'),
];
const calisthenics = [
  profile('02022', 3.8, '中等强度动态徒手活动'),
  profile('02020', 7.5, '高强度动态徒手活动'),
];
const loadedPower = [
  strengthTraining[0],
  profile('02040', 7.5, '高强度混合循环 · 仅适用于少休息的循环训练'),
];
const lightCalisthenics = [profile('02024', 2.8, '轻度徒手训练参考')];
const isometricIDs = new Set([
  'fedb-balance-board', 'fedb-iron-cross', 'fedb-isometric-neck-exercise-front-and-back',
  'fedb-isometric-neck-exercise-sides', 'fedb-plate-pinch', 'fedb-side-bridge',
]);
const unloadedEquipment = new Set(['自重', '无器械', '跳箱']);
const cyclingErgometer = exerciseProfiles.get('fedb-bicycling-stationary');

const cardioProxies = new Map([
  ['fedb-jogging-treadmill', [
    profile('12026', 3.3, '慢跑参考 · 约 4.2–6.0 km/h', 'running'),
    profile('12020', 7.5, '自选速度慢跑参考', 'running'),
  ]],
  ['fedb-running-treadmill', [
    profile('12030', 8.5, '跑步参考 · 约 8.0–8.4 km/h', 'running'),
    profile('12050', 9.3, '跑步参考 · 约 9.7–10.1 km/h', 'running'),
  ]],
  ['fedb-prowler-sprint', loadedPower],
  ['fedb-recumbent-bike', cyclingErgometer],
  ['fedb-skating', [
    profile('15590', 7, '轮滑 · 常规', 'sports'),
    profile('19030', 7, '冰上滑行 · 常规', 'winter-activities'),
  ]],
  ['fedb-stairmaster', exerciseProfiles.get('fedb-step-mill')],
  ['fedb-trail-running-walking', [
    profile('17082', 5.3, '山野徒步 · 常速、无负重', 'walking'),
    profile('12140', 9.3, '越野跑', 'running'),
  ]],
]);

function categoryProfiles(item) {
  if (item.movement_type === '有氧') {
    return cardioProxies.get(item.id) ?? [
      profile('02005', 4.8, '同类有氧 · 中等强度、低冲击'),
      profile('02000', 7.3, '同类有氧 · 常规有氧训练'),
    ];
  }
  if (item.movement_type === '拉伸') {
    return item.equipment === '泡沫轴' ? lightCalisthenics : mobility;
  }
  if (item.movement_type === '等长支撑' || isometricIDs.has(item.id)) return lightCalisthenics;
  if (item.movement_type === '爆发力') return unloadedEquipment.has(item.equipment) ? calisthenics : loadedPower;
  return unloadedEquipment.has(item.equipment) ? bodyweight : strengthTraining;
}

const deviceEnergyModels = new Map([
  ['fedb-walking-treadmill', 'treadmill-walk'],
  ['fedb-jogging-treadmill', 'treadmill-run'],
  ['fedb-running-treadmill', 'treadmill-run'],
  ['fedb-bicycling-stationary', 'cycle-power'],
  ['fedb-recumbent-bike', 'cycle-power'],
  ['fedb-rowing-stationary', 'row-power'],
]);

export function withEnergyProfiles(item) {
  const matched = exerciseProfiles.get(item.id);
  const model = deviceEnergyModels.get(item.id);
  return {
    ...item,
    energy_profiles: matched ?? categoryProfiles(item),
    energy_estimation_basis: matched ? 'activity_match' : 'category_proxy',
    ...(model && { energy_model: model }),
  };
}
