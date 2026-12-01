import { useEffect, useState } from "react";
import type { Exercise, ExerciseListEntry } from "@/lib/catalog";
import { fetchExerciseDetail } from "@/lib/catalog-client";

type DetailState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; item: Exercise };

const detailsCache = new Map<string, Exercise>();

export function useExerciseDetail(entry: ExerciseListEntry | undefined) {
  const [state, setState] = useState<DetailState>(() => {
    const item = entry && detailsCache.get(entry.detail);
    return item ? { status: "ready", item } : { status: "loading" };
  });

  useEffect(() => {
    if (!entry || state.status !== "loading") return;
    const request = new AbortController();
    fetchExerciseDetail(entry, request.signal).then(
      (item) => {
        if (request.signal.aborted) return;
        detailsCache.set(entry.detail, item);
        setState({ status: "ready", item });
      },
      () => {
        if (!request.signal.aborted) setState({ status: "error" });
      },
    );
    return () => request.abort();
  }, [entry, state.status]);

  return { state, retry: () => setState({ status: "loading" }) };
}
