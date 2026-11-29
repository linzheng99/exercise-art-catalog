import { create } from "zustand";
import { defaultFilters } from "@/lib/catalog";
import type { CatalogFilters } from "@/lib/catalog";

interface CatalogState {
  filters: CatalogFilters;
  resultsPage: number;
  updateFilters: (changes: Partial<CatalogFilters>) => void;
  setResultsPage: (page: number) => void;
  clearFilters: () => void;
}

export const useCatalogStore = create<CatalogState>((set) => ({
  filters: defaultFilters,
  resultsPage: 1,
  updateFilters: (changes) => set(({ filters }) => ({ filters: { ...filters, ...changes }, resultsPage: 1 })),
  setResultsPage: (resultsPage) => set({ resultsPage }),
  clearFilters: () => set({ filters: defaultFilters, resultsPage: 1 }),
}));
