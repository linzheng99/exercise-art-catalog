export const activityCategories = [
  { id: "water", category: "水上", name: "游泳与水上", examples: "自由泳、蛙泳、皮划艇" },
  { id: "outdoor", category: "户外", name: "户外与爬山", examples: "爬山、徒步、抱石、骑行" },
  { id: "ball", category: "球类", name: "球类与飞盘", examples: "羽毛球、篮球、足球" },
  { id: "winter", category: "冰雪", name: "冰雪运动", examples: "高山滑雪、滑冰" },
  { id: "mind-body", category: "身心与舞蹈", name: "身心与舞蹈", examples: "瑜伽、普拉提、太极" },
] as const;

export type ActivityCategory = (typeof activityCategories)[number]["id"];

export function activitySectionId(category: ActivityCategory) {
  return `activity-${category}`;
}
