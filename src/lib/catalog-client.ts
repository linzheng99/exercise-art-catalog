import type { Exercise, ExerciseListEntry } from "./catalog";
import type { Activity } from "./energy";
import { siteURL } from "./site-navigation";

export const liteManifestPath = "manifest-lite.json";
export const activitiesPath = "activities.json";

async function readJSON<T>(url: URL, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
  return response.json();
}

export async function fetchExercises(signal: AbortSignal): Promise<ExerciseListEntry[]> {
  const data = await readJSON<{ schema_version: number; exercises: ExerciseListEntry[] }>(siteURL(liteManifestPath), signal);
  if (data?.schema_version !== 1 || !Array.isArray(data.exercises)) throw new Error("Unsupported catalog");
  return data.exercises;
}

export async function fetchExerciseDetail(entry: ExerciseListEntry, signal: AbortSignal): Promise<Exercise> {
  const data = await readJSON<{ schema_version: number; exercise: Exercise }>(
    new URL(entry.detail, siteURL(liteManifestPath)), signal,
  );
  if (data?.schema_version !== 1 || data.exercise?.id !== entry.id ||
      !Array.isArray(data.exercise.steps) || !Array.isArray(data.exercise.mistakes)) {
    throw new Error("Invalid exercise detail");
  }
  return data.exercise;
}

export async function fetchActivities(signal: AbortSignal): Promise<Activity[]> {
  const data = await readJSON<{ schema_version: number; activities: Activity[] }>(siteURL(activitiesPath), signal);
  if (data?.schema_version !== 1 || !Array.isArray(data.activities) || !data.activities.length) {
    throw new Error("Unsupported activity catalog");
  }
  return data.activities;
}
