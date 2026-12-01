import { create } from "zustand";
import { defaultFilters } from "@/lib/catalog";
import type { CatalogFilters } from "@/lib/catalog";
import type { CatalogBrowse } from "@/lib/site-navigation";

interface CatalogState {
  filters: CatalogFilters;
  browse: CatalogBrowse;
  setBrowse: (browse: CatalogBrowse) => void;
  resultsPage: number;
  updateFilters: (changes: Partial<CatalogFilters>) => void;
  setResultsPage: (page: number) => void;
  clearFilters: () => void;
}

export const useCatalogStore = create<CatalogState>((set) => ({
  filters: defaultFilters,
  browse: { muscle: "", trainingType: "" },
  setBrowse: (browse) => set((state) =>
    state.browse.muscle === browse.muscle && state.browse.trainingType === browse.trainingType
      ? state
      : { browse, resultsPage: 1, filters: defaultFilters },
  ),
  resultsPage: 1,
  updateFilters: (changes) => set(({ filters }) => ({ filters: { ...filters, ...changes }, resultsPage: 1 })),
  setResultsPage: (resultsPage) => set({ resultsPage }),
  clearFilters: () => set({ filters: defaultFilters, resultsPage: 1 }),
}));
