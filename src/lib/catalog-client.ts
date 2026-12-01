import type { Exercise } from "./catalog";
import { siteURL } from "./site-navigation";

interface Manifest {
  schema_version: 1;
  exercises: Exercise[];
}

export async function fetchExercises(signal: AbortSignal): Promise<Exercise[]> {
  const response = await fetch(siteURL("manifest.json"), { signal });
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
  const data: Manifest = await response.json();
  if (data?.schema_version !== 1 || !Array.isArray(data.exercises)) throw new Error("Unsupported catalog");
  return data.exercises;
}
