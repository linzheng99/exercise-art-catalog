import { useLayoutEffect, useMemo, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatalogFilterBar } from "@/components/catalog-filters";
import { ExerciseGallery } from "@/components/catalog-results";
import type { CatalogState } from "@/hooks/use-catalog";
import { filterExercises, filterOptions, indexExercises, paginateExercises } from "@/lib/catalog";
import type { ExerciseListEntry } from "@/lib/catalog";
import { muscleGroups } from "@/lib/muscle-groups";
import { catalogURL, pageURL } from "@/lib/site-navigation";
import { useCatalogStore } from "@/stores/catalog-store";

const emptyExercises: ExerciseListEntry[] = [];

export function Catalog({ catalog, selectedMuscle, onRetry }: {
  catalog: CatalogState;
  selectedMuscle: string;
  onRetry: () => void;
}) {
  const exercises = catalog.status === "ready" ? catalog.exercises : emptyExercises;
  const group = muscleGroups.find(({ id }) => id === selectedMuscle);
  const search = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const filters = useCatalogStore((state) => state.filters);
  const setMuscleGroup = useCatalogStore((state) => state.setMuscleGroup);
  const clearFilters = useCatalogStore((state) => state.clearFilters);
  const resultsPage = useCatalogStore((state) => state.resultsPage);
  const setResultsPage = useCatalogStore((state) => state.setResultsPage);

  useLayoutEffect(() => { setMuscleGroup(selectedMuscle); }, [selectedMuscle, setMuscleGroup]);

  const fullIndex = useMemo(() => indexExercises(exercises), [exercises]);

  const { index, options, scopeCounts } = useMemo(() => {
    const index = group ? fullIndex.filter(({ item }) => group.muscles.includes(item.muscle)) : fullIndex;
    return {
      index,
      options: {
        muscle: filterOptions(index.flatMap((entry) => entry.muscles)),
        equipment: filterOptions(index.map(({ item }) => item.equipment)),
        source: filterOptions(index.flatMap((entry) => entry.sources), true),
      },
      scopeCounts: {
        all: index.length,
        artwork: index.filter(({ item }) => item.artwork).length,
        animation: index.filter(({ item }) => item.animation).length,
      },
    };
  }, [fullIndex, group]);

  const matching = useMemo(() => filterExercises(index, filters)
    .sort((first, second) => Number(Boolean(second.item.artwork)) - Number(Boolean(first.item.artwork))), [index, filters]);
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
    <section className="catalog-padding" id="catalog" aria-labelledby="catalog-results">
      <div className="mb-[17px] tablet:mb-[22px]">
        <a data-route className="inline-link mb-[13px]" href={pageURL("muscles").href}>
          <ArrowLeft size={15} aria-hidden="true" />{group ? "返回肌群图鉴" : "按肌群浏览"}
        </a>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 ref={heading} className="catalog-heading scroll-mt-5" id="catalog-results" tabIndex={-1}>{group ? `${group.name}动作` : "全部动作"}</h1>
          <div className="flex flex-wrap items-baseline gap-3 text-sm text-muted-foreground">
            <p id="result-count" role="status">{countText}</p>
            {group && <a data-route className="inline-link" href={catalogURL().href}>查看全部</a>}
          </div>
        </div>
      </div>
      {catalog.status === "ready" && (
        <>
          <CatalogFilterBar searchRef={search} filters={filters} options={options} scopeCounts={scopeCounts} />
          <ExerciseGallery exercises={entries} muscle={selectedMuscle} />
          {pageCount > 1 && (
            <nav className="mt-6 flex items-center justify-center gap-3 text-sm text-muted-foreground" aria-label="动作图鉴翻页">
              <Button variant="surface" size="catalog" type="button" disabled={page === 1} onClick={() => changePage(page - 1)}><ArrowLeft aria-hidden="true" />上一页</Button>
              <span role="status">第 {page} / {pageCount} 页</span>
              <Button variant="surface" size="catalog" type="button" disabled={page === pageCount} onClick={() => changePage(page + 1)}>下一页<ArrowRight aria-hidden="true" /></Button>
            </nav>
          )}
          {!matching.length && (
            <div className="catalog-message">
              <p>没有找到符合条件的动作。</p>
              <Button variant="surface" size="catalog" type="button" onClick={resetFilters}>清除筛选</Button>
            </div>
          )}
        </>
      )}
      {catalog.status === "error" && (
        <div className="catalog-message">
          <p>动作目录暂时无法加载。</p>
          <Button variant="surface" size="catalog" type="button" onClick={onRetry}>重新加载</Button>
        </div>
      )}
    </section>
  );
}
