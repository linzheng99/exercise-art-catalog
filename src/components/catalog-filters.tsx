import type { Ref } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { difficultyLabels, scopes } from "@/lib/catalog";
import type { CatalogFilters, CatalogScope, FilterOption, ExerciseDifficulty } from "@/lib/catalog";
import { useCatalogStore } from "@/stores/catalog-store";

const scopeLabels: Record<CatalogScope, string> = { all: "全部动作", artwork: "有插画", animation: "有动图" };
const filterLabels = {
  muscle: { label: "筛选肌群", empty: "细分肌群" },
  equipment: { label: "筛选器械", empty: "全部器械" },
  source: { label: "筛选来源", empty: "全部来源" },
} as const;

type FilterField = keyof typeof filterLabels;
const difficulties = Object.entries(difficultyLabels) as [ExerciseDifficulty, string][];
const filterFields: FilterField[] = ["muscle", "equipment", "source"];
const filterButton = "h-auto min-h-[34px] rounded-lg px-[11px] py-1.5 text-[13px] text-muted-foreground aria-pressed:border-selection-border aria-pressed:bg-selection aria-pressed:text-selection-foreground";
const fieldLabel = "relative flex min-w-0 items-center";
const fieldControl = "block h-auto min-h-11 w-full rounded-lg border border-border bg-surface py-2 text-[13px] text-foreground tablet:text-sm";
const fieldIcon = "pointer-events-none absolute size-4 text-muted-foreground";

interface CatalogFiltersProps {
  searchRef: Ref<HTMLInputElement>;
  filters: CatalogFilters;
  scopeCounts: Record<CatalogScope, number>;
  options: Record<FilterField, FilterOption[]>;
}

export function CatalogFilterBar({ searchRef, filters, scopeCounts, options }: CatalogFiltersProps) {
  const updateFilters = useCatalogStore((state) => state.updateFilters);

  return (
    <>
      <div className="mb-[13px] flex flex-wrap items-center gap-1.5" role="group" aria-label="筛选难度">
        <span className="mr-[7px] text-sm font-bold text-muted-foreground">难度</span>
        <Button variant="ghost" className={filterButton} type="button"
          aria-pressed={!filters.difficulty} onClick={() => updateFilters({ difficulty: "" })}>全部难度</Button>
        {difficulties.map(([value, label]) => (
          <Button key={value} variant="ghost" className={filterButton} type="button"
            aria-pressed={filters.difficulty === value} onClick={() => updateFilters({ difficulty: value })}>{label}</Button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-[7px] tablet:grid-cols-[minmax(180px,1fr)_minmax(0,1.25fr)] tablet:gap-2.5" id="toolbar">
        <label className={fieldLabel}>
          <Search className={`${fieldIcon} left-3`} aria-hidden="true" />
          <span className="sr-only">搜索动作</span>
          <Input className={`${fieldControl} pr-3 pl-[38px] dark:bg-surface`} ref={searchRef} id="search" type="search" placeholder="搜索动作名称、别名或拼音" autoComplete="off"
            value={filters.query} onChange={(event) => updateFilters({ query: event.currentTarget.value })} />
        </label>
        <div className="grid grid-cols-3 gap-[7px] tablet:gap-2.5">
          {filterFields.map((field) => (
            <label key={field} className={fieldLabel}>
              <span className="sr-only">{filterLabels[field].label}</span>
              <select className={`${fieldControl} appearance-none pr-[30px] pl-1.5 text-ellipsis tablet:pl-3`}
                id={field} value={filters[field]} onChange={(event) => updateFilters({ [field]: event.currentTarget.value })}>
                <option value="">{filterLabels[field].empty}</option>
                {options[field].map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
              <ChevronDown className={`${fieldIcon} right-2.5`} aria-hidden="true" />
            </label>
          ))}
        </div>
      </div>
      <div className="mt-[11px] mb-[15px] flex flex-wrap items-center gap-1.5" id="catalog-scope" role="group" aria-label="浏览范围">
        {scopes.map((scope) => (
          <Button key={scope} variant="ghost" className={filterButton} id={`scope-${scope}`} type="button"
            aria-pressed={filters.scope === scope} onClick={() => updateFilters({ scope })}>
            {scopeLabels[scope]} {scopeCounts[scope]}
          </Button>
        ))}
      </div>
    </>
  );
}
