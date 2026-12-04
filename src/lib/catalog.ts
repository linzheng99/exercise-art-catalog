import type { CardioEnergyModel } from "./cardio-energy";
import type { EnergyEstimationBasis, EnergyProfile } from "./energy";

export interface ExerciseSource {
  title: string;
  url: string;
}

interface AnimationFile {
  path: string;
  bytes: number;
  width: number;
  height: number;
}

export interface ExerciseTrainingVolume {
  kind: "reps" | "hold" | "rounds";
  sets: [number, number];
  amount: [number, number];
  per_side?: boolean;
  continuous?: boolean;
  rest_seconds?: number;
  source: ExerciseSource;
}

export interface Exercise {
  id: string;
  name: string;
  name_language?: string;
  english_name: string;
  aliases: string[];
  description: string;
  muscle: string;
  secondary_muscles?: string[];
  equipment: string;
  movement_type: string;
  difficulty?: ExerciseDifficulty;
  training_volume?: ExerciseTrainingVolume;
  energy_profiles?: EnergyProfile[];
  energy_estimation_basis?: EnergyEstimationBasis;
  energy_model?: CardioEnergyModel;
  artwork: string | null;
  animation: string | null;
  animation_formats?: { gif: AnimationFile; webp?: AnimationFile };
  steps: string[];
  steps_language?: string;
  steps_translations?: Partial<Record<"zh-CN" | "en", string[]>>;
  mistakes: string[];
  source: ExerciseSource;
  sources?: ExerciseSource[];
}

export interface ExerciseListEntry extends Pick<Exercise,
  "id" | "name" | "name_language" | "english_name" | "aliases" | "muscle" | "secondary_muscles" |
  "equipment" | "movement_type" | "difficulty" | "artwork" | "animation"
> {
  source_names: string[];
  detail: string;
}

export const scopes = ["all", "artwork", "animation"] as const;
export type CatalogScope = (typeof scopes)[number];
export const difficultyLabels = { beginner: "入门", intermediate: "进阶", expert: "高级" } as const;
export type ExerciseDifficulty = keyof typeof difficultyLabels;

export const trainingTypes = [
  { id: "stretching", name: "拉伸" },
  { id: "cardio", name: "有氧" },
] as const;
export type TrainingType = (typeof trainingTypes)[number]["id"];

export function trainingTypeFor(movementType: string) {
  return trainingTypes.find(({ name }) => name === movementType);
}

export interface CatalogFilters {
  query: string;
  muscle: string;
  equipment: string;
  source: string;
  difficulty: ExerciseDifficulty | "";
  scope: CatalogScope;
}

export const defaultFilters: CatalogFilters = {
  query: "",
  muscle: "",
  equipment: "",
  source: "",
  difficulty: "",
  scope: "all",
};

export interface IndexedExercise {
  item: ExerciseListEntry | Exercise;
  muscles: string[];
  sources: string[];
  searchTerms: string[];
}

const normalize = (text: string) => text.normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "");
const compact = (text: string) => normalize(text).replace(/[^\p{Letter}\p{Number}]/gu, "");

export function indexExercises(exercises: readonly (ExerciseListEntry | Exercise)[]): IndexedExercise[] {
  return exercises.map((item) => {
    const muscles = [item.muscle, ...(item.secondary_muscles ?? [])];
    const sources = "source_names" in item
      ? item.source_names
      : [...new Set((item.sources ?? [item.source]).map(({ title }) => title.split(" · ", 1)[0]))];
    const searchTerms = [item.name, item.english_name, item.equipment, item.movement_type, ...muscles, ...item.aliases, ...sources].map(compact);
    return { item, muscles, sources, searchTerms };
  });
}

export function filterExercises(exercises: IndexedExercise[], filters: CatalogFilters) {
  const terms = normalize(filters.query).split(/\s+/u).map(compact).filter(Boolean);
  return exercises.filter(({ item, muscles, sources, searchTerms }) => {
    return (!filters.muscle || muscles.includes(filters.muscle)) &&
      (!filters.equipment || item.equipment === filters.equipment) &&
      (!filters.source || sources.includes(filters.source)) &&
      (!filters.difficulty || item.difficulty === filters.difficulty) &&
      (filters.scope === "all" || Boolean(item[filters.scope])) &&
      terms.every((term) => searchTerms.some((value) => value.includes(term)));
  });
}

export interface FilterOption {
  value: string;
  label: string;
}

export function filterOptions(values: string[], showCounts = false): FilterOption[] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts]
    .sort(([first], [second]) => first.localeCompare(second, "zh-CN"))
    .map(([value, count]) => ({ value, label: showCounts ? `${value} (${count})` : value }));
}

const catalogPageSize = 24;

export function paginateExercises(exercises: IndexedExercise[], requestedPage: number) {
  const pageCount = Math.max(1, Math.ceil(exercises.length / catalogPageSize));
  const page = Math.max(1, Math.min(requestedPage, pageCount));
  const start = (page - 1) * catalogPageSize;
  return { page, pageCount, entries: exercises.slice(start, start + catalogPageSize) };
}
