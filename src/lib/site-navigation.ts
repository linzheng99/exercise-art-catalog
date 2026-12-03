import { activityCategories } from "./activities";
import type { ActivityCategory } from "./activities";
import { trainingTypes } from "./catalog";
import type { TrainingType } from "./catalog";
import { parsePlanSelection } from "./training-plan-selection";
import type { PlanSelection } from "./training-plan-selection";

const paths = { home: "", muscles: "muscles/", catalog: "catalog/", activities: "activities/", plans: "plans/" } as const;
export type SitePage = keyof typeof paths;

export interface CatalogBrowse {
  muscle: string;
  trainingType: TrainingType | "";
}

export interface SiteRoute extends CatalogBrowse {
  page: SitePage;
  exercise: string;
  activityCategory?: ActivityCategory;
  plan?: PlanSelection;
}

const defaultBrowse: CatalogBrowse = { muscle: "", trainingType: "" };

// 入口页记录静态站点的相对根目录，客户端切换路径后，素材仍从同一个位置读取。
const siteRoot = typeof document === "undefined" ? undefined : new URL(
  document.documentElement.dataset.entry ? "../" : "./", window.location.href,
);

export function siteURL(path = "") {
  return new URL(path, siteRoot ?? new URL("./", window.location.href));
}

export function pageURL(page: SitePage) {
  return siteURL(paths[page]);
}

export function activitiesURL(category?: ActivityCategory) {
  const url = pageURL("activities");
  if (category) url.searchParams.set("category", category);
  return url;
}

export function planURL(plan?: PlanSelection, exercise?: string) {
  const url = pageURL("plans");
  if (plan) {
    url.searchParams.set("goal", plan.goal);
    url.searchParams.set("level", plan.level);
    url.searchParams.set("split", plan.split);
    if (plan.day !== undefined) url.searchParams.set("day", String(plan.day + 1));
    if (plan.exerciseLevel) url.searchParams.set("exerciseLevel", plan.exerciseLevel);
  }
  if (exercise) url.searchParams.set("exercise", exercise);
  return url;
}

export function catalogURL({ muscle, trainingType, exercise }: Partial<Omit<SiteRoute, "page">> = {}) {
  const url = pageURL("catalog");
  if (muscle) url.searchParams.set("muscle", muscle);
  if (trainingType) url.searchParams.set("type", trainingType);
  if (exercise) url.searchParams.set("exercise", exercise);
  return url;
}

export function routeForURL(url: URL): SiteRoute | undefined {
  if (url.origin !== siteURL().origin) return;
  const matches = (path: string) => [path, `${path}index.html`].includes(url.pathname);
  const muscle = url.searchParams.get("muscle") ?? "";
  const exercise = url.searchParams.get("exercise") ?? "";
  const type = url.searchParams.get("type");
  const trainingType = trainingTypes.find(({ id }) => id === type)?.id ?? "";

  if (matches(pageURL("catalog").pathname) || matches(siteURL("exercise/").pathname)) {
    return { page: "catalog", muscle, trainingType, exercise };
  }

  if (matches(pageURL("home").pathname) && (exercise || url.hash === "#catalog")) {
    return { page: "catalog", muscle, trainingType, exercise };
  }

  if (matches(pageURL("activities").pathname)) {
    const category = url.searchParams.get("category");
    const activityCategory = activityCategories.find(({ id }) => id === category)?.id;
    return { page: "activities", ...defaultBrowse, exercise: "", activityCategory };
  }

  if (matches(pageURL("plans").pathname)) {
    return { page: "plans", ...defaultBrowse, exercise, plan: parsePlanSelection(url.searchParams) };
  }

  const page = (Object.keys(paths) as SitePage[]).find((key) => matches(pageURL(key).pathname));
  if (page) return { page, ...defaultBrowse, exercise: "" };
}
