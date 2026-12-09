import { useEffect, useState } from "react";
import { fetchActivities } from "@/lib/catalog-client";
import type { Activity } from "@/lib/energy";

export type ActivityCatalog = { status: "loading" } | { status: "error" } | { status: "ready"; activities: Activity[] };

export function useActivityCatalog(enabled: boolean) {
  const [catalog, setCatalog] = useState<ActivityCatalog>({ status: "loading" });

  useEffect(() => {
    if (!enabled || catalog.status !== "loading") return;
    const request = new AbortController();
    fetchActivities(request.signal).then(
      (activities) => { if (!request.signal.aborted) setCatalog({ status: "ready", activities }); },
      () => { if (!request.signal.aborted) setCatalog({ status: "error" }); },
    );
    return () => request.abort();
  }, [catalog.status, enabled]);

  return { catalog, retry: () => setCatalog({ status: "loading" }) };
}
