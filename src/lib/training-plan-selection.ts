export const planGoals = [
  { id: "muscle", label: "增肌训练", description: "用稳定的训练量和逐步加重，发展主要肌群。" },
  { id: "fat-loss", label: "减脂训练", description: "保留力量训练，安排两次中等强度有氧。" },
  { id: "shape", label: "塑形训练", description: "在全身训练基础上，多分配一些练习给肩、背、臀和核心。" },
  { id: "home", label: "家庭训练", description: "在家用自重和哑铃训练，部分动作需要稳固的支撑面。" },
  { id: "strength", label: "力量训练", description: "把精力留给主要复合动作，采用较少次数和更长的组间休息。" },
] as const;

export const planLevels = [
  { id: "beginner", label: "入门", split: "full" },
  { id: "intermediate", label: "进阶", split: "four" },
  { id: "expert", label: "高手", split: "five" },
] as const;

export const planSplits = [
  { id: "full", label: "三日全身", description: "隔天练习全身，便于建立训练习惯。" },
  { id: "three", label: "三分化", description: "推、拉、腿各安排一天，中间留出恢复日。" },
  { id: "four", label: "四分化", description: "上肢和下肢各练两天，交替安排。" },
  { id: "five", label: "五分化", description: "先练上肢和下肢，再用推、拉、腿三天补足训练量。" },
  { id: "six", label: "六分化", description: "每周两轮推、拉、腿，第二轮侧重不同动作。" },
] as const;

export type PlanGoal = (typeof planGoals)[number]["id"];
export type PlanLevel = (typeof planLevels)[number]["id"];
export type PlanSplit = (typeof planSplits)[number]["id"];

export interface PlanSelection {
  goal: PlanGoal;
  level: PlanLevel;
  split: PlanSplit;
  day?: number;
  exerciseLevel?: PlanLevel;
}

export function parsePlanSelection(params: URLSearchParams): PlanSelection {
  const goal = planGoals.find(({ id }) => id === params.get("goal")) ?? planGoals[0];
  const level = planLevels.find(({ id }) => id === params.get("level")) ?? planLevels[0];
  const split = planSplits.find(({ id }) => id === params.get("split"))?.id ?? level.split;
  const day = params.get("day");
  const exerciseLevel = planLevels.find(({ id }) => id === params.get("exerciseLevel"))?.id;
  return {
    goal: goal.id, level: level.id, split,
    day: day && /^[1-7]$/.test(day) ? Number(day) - 1 : undefined,
    exerciseLevel: exerciseLevel === level.id ? undefined : exerciseLevel,
  };
}
