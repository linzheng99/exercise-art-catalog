import { planLevels } from "./training-plan-selection";
import type { PlanGoal, PlanSelection, PlanSplit } from "./training-plan-selection";

type ExerciseOptions = string | readonly [string, string, string];
const exercises = {
  squat: { gym: ["fedb-leg-press", "fedb-barbell-squat", "front-squat"], home: ["bodyweight-squat", "fedb-dumbbell-squat", "fedb-dumbbell-squat"] },
  hinge: { gym: ["fedb-stiff-legged-dumbbell-deadlift", "fedb-romanian-deadlift", "fedb-romanian-deadlift"], home: "fedb-stiff-legged-dumbbell-deadlift" },
  singleLeg: { gym: ["fedb-bodyweight-walking-lunge", "fedb-dumbbell-step-ups", "fedb-split-squat-with-dumbbells"], home: ["fedb-bodyweight-walking-lunge", "fedb-split-squat-with-dumbbells", "fedb-split-squat-with-dumbbells"] },
  hipExtension: { gym: ["glute-bridge", "fedb-barbell-hip-thrust", "fedb-barbell-hip-thrust"], home: ["glute-bridge", "fedb-single-leg-glute-bridge", "fedb-single-leg-glute-bridge"] },
  legCurl: { gym: "fedb-seated-leg-curl", home: "fedb-platform-hamstring-slides" },
  calf: { gym: "fedb-standing-calf-raises", home: "fedb-standing-dumbbell-calf-raise" },
  chest: { gym: ["fedb-dumbbell-bench-press", "fedb-barbell-bench-press-medium-grip", "fedb-barbell-bench-press-medium-grip"], home: ["fedb-incline-push-up", "push-up", "fedb-push-ups-with-feet-elevated"] },
  upperChest: { gym: "fedb-incline-dumbbell-press", home: "fedb-dumbbell-floor-press" },
  overhead: { gym: "fedb-seated-dumbbell-press", home: "fedb-standing-dumbbell-press" },
  lateral: { gym: "dumbbell-lateral-raise", home: "dumbbell-lateral-raise" },
  triceps: { gym: "fedb-triceps-pushdown", home: "fedb-standing-dumbbell-triceps-extension" },
  row: { gym: ["fedb-seated-cable-rows", "bent-over-dumbbell-row", "bent-over-dumbbell-row"], home: "bent-over-dumbbell-row" },
  singleRow: { gym: "fedb-one-arm-dumbbell-row", home: "fedb-one-arm-dumbbell-row" },
  pull: { gym: ["lat-pulldown", "lat-pulldown", "fedb-pullups"], home: "fedb-straight-arm-dumbbell-pullover" },
  rearShoulder: { gym: "fedb-face-pull", home: "fedb-reverse-flyes" },
  biceps: { gym: "dumbbell-curl", home: "dumbbell-curl" },
  core: { gym: "forearm-plank", home: "forearm-plank" },
  sideCore: { gym: "fedb-side-bridge", home: "fedb-side-bridge" },
  dynamicCore: { gym: "fedb-dead-bug", home: "fedb-dead-bug" },
  outerHip: { gym: "fedb-thigh-abductor", home: "fedb-side-leg-raises" },
} satisfies Record<string, { gym: ExerciseOptions; home: ExerciseOptions }>;

type Movement = keyof typeof exercises;
interface Session {
  title: string;
  movements: readonly Movement[];
}

const sessions = {
  "full-a": { title: "全身 A", movements: ["squat", "chest", "row", "hipExtension", "core"] },
  "full-b": { title: "全身 B", movements: ["hinge", "overhead", "pull", "singleLeg", "sideCore"] },
  "full-c": { title: "全身 C", movements: ["squat", "upperChest", "singleRow", "legCurl", "dynamicCore"] },
  "push-a": { title: "推 · 胸肩三头", movements: ["chest", "overhead", "lateral", "triceps"] },
  "pull-a": { title: "拉 · 背部二头", movements: ["row", "pull", "rearShoulder", "biceps"] },
  "legs-a": { title: "腿 · 深蹲重点", movements: ["squat", "hinge", "singleLeg", "calf", "core"] },
  "push-b": { title: "推 · 肩胸三头", movements: ["overhead", "upperChest", "lateral", "triceps"] },
  "pull-b": { title: "拉 · 背部二头", movements: ["pull", "singleRow", "rearShoulder", "biceps"] },
  "legs-b": { title: "腿 · 臀腿后侧", movements: ["hipExtension", "singleLeg", "legCurl", "calf", "dynamicCore"] },
  "upper-a": { title: "上肢 A", movements: ["chest", "row", "pull", "lateral", "triceps"] },
  "upper-b": { title: "上肢 B", movements: ["overhead", "singleRow", "upperChest", "rearShoulder", "biceps"] },
} satisfies Record<string, Session>;

type SessionKey = keyof typeof sessions | "rest";
const schedules: Record<PlanSplit, readonly [SessionKey, SessionKey, SessionKey, SessionKey, SessionKey, SessionKey, SessionKey]> = {
  full: ["full-a", "rest", "full-b", "rest", "full-c", "rest", "rest"],
  three: ["push-a", "rest", "pull-a", "rest", "legs-a", "rest", "rest"],
  four: ["upper-a", "legs-a", "rest", "upper-b", "legs-b", "rest", "rest"],
  five: ["upper-a", "legs-a", "rest", "push-b", "pull-b", "legs-b", "rest"],
  six: ["push-a", "pull-a", "legs-a", "push-b", "pull-b", "legs-b", "rest"],
};
const conditioningDays: Record<PlanSplit, readonly number[]> = {
  full: [1, 5], three: [1, 5], four: [2, 5], five: [2, 4], six: [0, 3],
};

export const weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] as const;

export interface PlanExercise {
  id: string;
  sets: number;
  amount: string;
  restSeconds: number;
}

export type PlanDay =
  | { kind: "strength"; title: string; exercises: PlanExercise[]; cardioMinutes?: number }
  | { kind: "cardio"; title: string; cardioMinutes: number }
  | { kind: "rest"; title: string };

const unilateral = new Set([
  "fedb-bodyweight-walking-lunge", "fedb-dumbbell-step-ups", "fedb-split-squat-with-dumbbells",
  "fedb-single-leg-glute-bridge", "fedb-one-arm-dumbbell-row", "fedb-side-leg-raises",
  "fedb-side-bridge", "fedb-dead-bug",
]);
const shapeFocus = new Set<Movement>(["hipExtension", "lateral", "rearShoulder", "outerHip", "core", "sideCore", "dynamicCore"]);

function prescribe(movement: Movement, primary: boolean, goal: PlanGoal, level: number): PlanExercise {
  const options = exercises[movement][goal === "home" ? "home" : "gym"];
  const id = typeof options === "string" ? options : options[level];
  const hold = movement === "core" || movement === "sideCore";
  const heavy = goal === "strength" && primary;
  const sets = (() => {
    if (level === 0) return 2;
    if (goal === "fat-loss" || goal === "shape") return primary || (goal === "shape" && shapeFocus.has(movement)) ? 3 : 2;
    return level === 2 && primary && (goal === "strength" || goal === "muscle") ? 4 : 3;
  })();
  const target = hold
    ? ["15–25 秒", "20–35 秒", "30–45 秒"][level]
    : heavy
      ? ["8–10 次", "5–8 次", "4–6 次"][level]
      : goal === "shape" || goal === "home"
        ? "10–15 次"
        : "8–12 次";
  return { id, sets, amount: `${target}${unilateral.has(id) ? " / 侧" : ""}`, restSeconds: heavy ? 120 + level * 30 : primary ? 90 : 60 };
}

export function buildWeek({ goal, level, split }: PlanSelection): PlanDay[] {
  const tier = planLevels.findIndex(({ id }) => id === level);
  return schedules[split].map((key, index) => {
    const cardioMinutes = goal === "fat-loss" && conditioningDays[split].includes(index) ? [15, 25, 30][tier] : undefined;
    if (key === "rest") return cardioMinutes
      ? { kind: "cardio", title: "中等强度有氧", cardioMinutes }
      : { kind: "rest", title: "休息与恢复" };

    const { title, movements } = sessions[key];
    return {
      kind: "strength",
      title,
      exercises: movements.map((movement, i) => {
        const emphasis = goal === "shape" && (movement === "calf" || (key === "full-c" && movement === "legCurl"));
        return prescribe(emphasis ? "outerHip" : movement, i < 2, goal, tier);
      }),
      cardioMinutes,
    };
  });
}

export const progressionStages = [
  { level: "beginner", title: "练熟动作", window: "先练 4–6 周后复盘", action: "从三日全身开始。记下每组次数和重量，每组留约 2–3 次余力。", ready: "连续两周能按计划训练，主要动作姿势稳定，下一次训练前已恢复。" },
  { level: "intermediate", title: "逐步加量", window: "练习 6–8 周后复盘", action: "尝试上肢／下肢四分化。连续两次训练每组都达到次数上限时，用最小可用增量加重。", ready: "能稳定完成四天计划，训练表现持续数周稳定，再考虑增加训练日。" },
  { level: "expert", title: "按恢复调整", window: "在进阶训练稳定后开始", action: "根据时间和恢复选择五分化或六分化。优先增加需要发展的肌群训练量，分次调整。", ready: "每周回看完成量和表现。若连续两次训练明显退步，先减少几组再观察。" },
] as const;
