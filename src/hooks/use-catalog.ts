import { useEffect, useState } from "react";
import type { Exercise } from "@/lib/catalog";
import { fetchExercises } from "@/lib/catalog-client";

export type CatalogState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; exercises: Exercise[] };

export function useCatalog() {
  const [catalog, setCatalog] = useState<CatalogState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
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
  }, [attempt]);

  function retry() {
    setCatalog({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return { catalog, retry };
}
