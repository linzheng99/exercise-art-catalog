import { useLayoutEffect, useMemo, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatalogCategoryPicker } from "@/components/catalog-category-picker";
import { CatalogFilterBar } from "@/components/catalog-filters";
import { ExerciseGallery } from "@/components/catalog-results";
import type { CatalogState } from "@/hooks/use-catalog";
import { filterExercises, filterOptions, indexExercises, paginateExercises, trainingTypeFor, trainingTypes } from "@/lib/catalog";
import type { ExerciseListEntry } from "@/lib/catalog";
import { muscleGroups } from "@/lib/muscle-groups";
import { catalogURL, pageURL } from "@/lib/site-navigation";
import type { CatalogBrowse } from "@/lib/site-navigation";
import { useCatalogStore } from "@/stores/catalog-store";

const emptyExercises: ExerciseListEntry[] = [];
const catalogLink = "inline-flex items-center gap-[7px] text-sm font-bold text-highlight hover:underline";
const catalogMessage = "grid justify-items-center gap-3 px-5 py-[54px] text-center text-muted-foreground";

export function Catalog({ catalog, browse, onRetry }: {
  catalog: CatalogState;
  browse: CatalogBrowse;
  onRetry: () => void;
}) {
  const exercises = catalog.status === "ready" ? catalog.exercises : emptyExercises;
  const { muscle, trainingType } = browse;
  const group = muscleGroups.find(({ id }) => id === muscle);
  const type = trainingTypes.find(({ id }) => id === trainingType);
  const scoped = Boolean(group || type);
  const search = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const filters = useCatalogStore((state) => state.filters);
  const setBrowse = useCatalogStore((state) => state.setBrowse);
  const clearFilters = useCatalogStore((state) => state.clearFilters);
  const resultsPage = useCatalogStore((state) => state.resultsPage);
  const setResultsPage = useCatalogStore((state) => state.setResultsPage);

  useLayoutEffect(() => { setBrowse({ muscle, trainingType }); }, [muscle, trainingType, setBrowse]);

  const fullIndex = useMemo(() => indexExercises(exercises), [exercises]);

  const { index, options, scopeCounts } = useMemo(() => {
    const index = scoped ? fullIndex.filter(({ item }) => {
      if (group && !group.muscles.includes(item.muscle)) return false;
      if (type) return item.movement_type === type.name;
      return !trainingTypeFor(item.movement_type);
    }) : fullIndex;
    const availableMuscles = index.flatMap(({ muscles }) => muscles);
    const subgroups = group ? availableMuscles.filter((name) => group.muscles.includes(name)) : availableMuscles;
    return {
      index,
      options: {
        muscle: filterOptions(subgroups),
        equipment: filterOptions(index.map(({ item }) => item.equipment)),
        source: filterOptions(index.flatMap((entry) => entry.sources), true),
      },
      scopeCounts: {
        all: index.length,
        artwork: index.filter(({ item }) => item.artwork).length,
        animation: index.filter(({ item }) => item.animation).length,
      },
    };
  }, [fullIndex, group, scoped, type]);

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
    <section className="pt-[25px] pb-[39px] tablet:pt-11 tablet:pb-[65px]" id="catalog" aria-labelledby="catalog-results">
      <div className="mb-[17px] tablet:mb-[22px]">
        <Button asChild variant="surface" size="catalog" className="mb-[13px]">
          <a data-route href={pageURL("muscles").href}>
            <ArrowLeft aria-hidden="true" />{scoped ? "返回训练分类" : "浏览训练分类"}
          </a>
        </Button>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 ref={heading} className="scroll-mt-5 text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.15] font-black tracking-[-0.06em]"
            id="catalog-results" tabIndex={-1}>{scoped ? `${group?.name ?? ""}${type?.name ?? ""}动作` : "全部动作"}</h1>
          <div className="flex flex-wrap items-baseline gap-3 text-sm text-muted-foreground">
            <p id="result-count" role="status">{countText}</p>
            {scoped && <a data-route className={catalogLink} href={catalogURL().href}>查看全部</a>}
          </div>
        </div>
      </div>
      <CatalogCategoryPicker browse={browse} />
      {catalog.status === "ready" && (
        <>
          <CatalogFilterBar searchRef={search} filters={filters} options={options} scopeCounts={scopeCounts} />
          <ExerciseGallery exercises={entries} browse={browse} />
          {pageCount > 1 && (
            <nav className="mt-6 flex items-center justify-center gap-3 text-sm text-muted-foreground" aria-label="动作图鉴翻页">
              <Button variant="surface" size="catalog" type="button" disabled={page === 1} onClick={() => changePage(page - 1)}><ArrowLeft aria-hidden="true" />上一页</Button>
              <span role="status">第 {page} / {pageCount} 页</span>
              <Button variant="surface" size="catalog" type="button" disabled={page === pageCount} onClick={() => changePage(page + 1)}>下一页<ArrowRight aria-hidden="true" /></Button>
            </nav>
          )}
          {!matching.length && (
            <div className={catalogMessage}>
              <p>没有找到符合条件的动作。</p>
              <Button variant="surface" size="catalog" type="button" onClick={resetFilters}>清除筛选</Button>
            </div>
          )}
        </>
      )}
      {catalog.status === "error" && (
        <div className={catalogMessage}>
          <p>动作目录暂时无法加载。</p>
          <Button variant="surface" size="catalog" type="button" onClick={onRetry}>重新加载</Button>
        </div>
      )}
    </section>
  );
}
