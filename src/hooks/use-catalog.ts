import { useEffect, useState } from "react";
import type { ExerciseListEntry } from "@/lib/catalog";
import { fetchExercises } from "@/lib/catalog-client";

export type CatalogState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; exercises: ExerciseListEntry[] };

export function useCatalog(enabled: boolean) {
  const [catalog, setCatalog] = useState<CatalogState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled || catalog.status !== "loading") return;
    const request = new AbortController();
    fetchExercises(request.signal).then(
      (exercises) => {
        if (!request.signal.aborted) setCatalog({ status: "ready", exercises });
      },
      () => {
        if (!request.signal.aborted) setCatalog({ status: "error" });
      },
    );
    return () => request.abort();
  }, [attempt, catalog.status, enabled]);

  function retry() {
    setCatalog({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return { catalog, retry };
}
