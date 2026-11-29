import { useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { CatalogFilterBar } from "@/components/catalog-filters";
import { ExerciseGallery, ExerciseReferences } from "@/components/catalog-results";
import type { OpenExercise } from "@/components/catalog-results";
import type { CatalogState } from "@/hooks/use-catalog";
import { filterExercises, filterOptions, indexExercises, paginateExercises } from "@/lib/catalog";
import type { Exercise } from "@/lib/catalog";
import { useCatalogStore } from "@/stores/catalog-store";

const emptyExercises: Exercise[] = [];

export function Catalog({ catalog, onOpen, onRetry }: { catalog: CatalogState; onOpen: OpenExercise; onRetry: () => void }) {
  const exercises = catalog.status === "ready" ? catalog.exercises : emptyExercises;
  const search = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const filters = useCatalogStore((state) => state.filters);
  const clearFilters = useCatalogStore((state) => state.clearFilters);
  const resultsPage = useCatalogStore((state) => state.resultsPage);
  const setResultsPage = useCatalogStore((state) => state.setResultsPage);

  const { index, options, scopeCounts } = useMemo(() => {
    const index = indexExercises(exercises);
    return {
      index,
      options: {
        muscle: filterOptions(index.flatMap((entry) => entry.muscles)),
        equipment: filterOptions(exercises.map((item) => item.equipment)),
        source: filterOptions(index.flatMap((entry) => entry.sources), true),
      },
      scopeCounts: {
        all: exercises.length,
        artwork: exercises.filter((item) => item.artwork).length,
        animation: exercises.filter((item) => item.animation).length,
      },
    };
  }, [exercises]);
  const matching = useMemo(() => {
    return filterExercises(index, filters)
      .sort((first, second) => Number(Boolean(second.item.artwork)) - Number(Boolean(first.item.artwork)));
  }, [index, filters]);
  const { page, pageCount, entries } = paginateExercises(matching, resultsPage);
  const countText = catalog.status === "ready" ? `${matching.length} 个动作` : catalog.status === "loading" ? "正在加载动作" : "加载失败";

  function changePage(nextPage: number) {
    setResultsPage(nextPage);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }

  function resetFilters() {
    clearFilters();
    search.current?.focus();
  }

  return (
    <section className="catalog" id="catalog" aria-labelledby="catalog-title">
      <div className="section-heading">
        <h2 ref={heading} id="catalog-title" tabIndex={-1}>动作图鉴</h2>
        <p id="result-count" role="status">{countText}</p>
      </div>
      {catalog.status === "ready" && (
        <>
          <CatalogFilterBar searchRef={search} filters={filters} options={options} scopeCounts={scopeCounts} />
          <ExerciseGallery exercises={entries.filter(({ item }) => item.artwork)} onOpen={onOpen} />
          <ExerciseReferences exercises={entries.filter(({ item }) => !item.artwork)} onOpen={onOpen} />
          {pageCount > 1 && (
            <nav className="catalog-pagination" aria-label="动作图鉴翻页">
              <Button variant="outline" className="button button-secondary" type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>上一页</Button>
              <span role="status">第 {page} / {pageCount} 页</span>
              <Button variant="outline" className="button button-secondary" type="button" disabled={page === pageCount} onClick={() => changePage(page + 1)}>下一页</Button>
            </nav>
          )}
          {!matching.length && (
            <div className="catalog-message" id="empty-state">
              <p>没有找到符合条件的动作。</p>
              <Button variant="outline" className="button button-secondary" id="reset" type="button" onClick={resetFilters}>清除筛选</Button>
            </div>
          )}
        </>
      )}
      {catalog.status === "error" && (
        <div className="catalog-message" id="error-state">
          <p>动作目录暂时无法加载。</p>
          <Button variant="outline" className="button button-secondary" id="retry" type="button" onClick={onRetry}>重新加载</Button>
        </div>
      )}
    </section>
  );
}
