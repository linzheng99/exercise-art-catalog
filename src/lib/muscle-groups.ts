export interface MuscleGroup {
  id: string;
  name: string;
  muscles: string[];
}

export const muscleGroups: MuscleGroup[] = [
  { id: "chest", name: "胸部", muscles: ["胸大肌"] },
  { id: "back", name: "背部", muscles: ["背阔肌", "大圆肌", "中背部", "下背部", "竖脊肌", "斜方肌", "斜方肌上束", "斜方肌中束", "斜方肌下束", "菱形肌"] },
  { id: "shoulders", name: "肩部", muscles: ["肩部肌群", "三角肌前束", "三角肌中束", "三角肌后束", "冈下肌", "小圆肌"] },
  { id: "core", name: "腹部", muscles: ["腹肌", "腹直肌", "腹横肌"] },
  { id: "biceps", name: "肱二头肌", muscles: ["肱二头肌"] },
  { id: "triceps", name: "肱三头肌", muscles: ["肱三头肌"] },
  { id: "forearms", name: "前臂", muscles: ["前臂肌群"] },
  { id: "neck", name: "颈部", muscles: ["颈部"] },
  { id: "glutes", name: "臀部与髋外侧", muscles: ["臀肌", "髋外展肌群"] },
  { id: "quads", name: "大腿前侧与内侧", muscles: ["股四头肌", "髋内收肌群"] },
  { id: "hamstrings", name: "大腿后侧", muscles: ["腘绳肌"] },
  { id: "calves", name: "小腿", muscles: ["小腿肌群"] },
];

export function muscleGroupFor(muscle: string) {
  return muscleGroups.find((group) => group.muscles.includes(muscle));
}
