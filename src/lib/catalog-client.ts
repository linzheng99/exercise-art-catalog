import type { Exercise } from "./catalog";

interface Manifest {
  schema_version: 1;
  exercises: Exercise[];
}

export function siteURL(path: string) {
  const base = new URL(import.meta.env.BASE_URL, window.location.href);
  return new URL(path, base);
}

export async function fetchExercises(signal: AbortSignal): Promise<Exercise[]> {
  const response = await fetch(siteURL("manifest.json"), { signal });
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
  const data: Manifest = await response.json();
  if (data?.schema_version !== 1 || !Array.isArray(data.exercises)) throw new Error("Unsupported catalog");
  return data.exercises;
}
