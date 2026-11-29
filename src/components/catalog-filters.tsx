import type { Ref } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { scopes } from "@/lib/catalog";
import type { CatalogFilters, CatalogScope, FilterOption } from "@/lib/catalog";
import { useCatalogStore } from "@/stores/catalog-store";

const scopeLabels: Record<CatalogScope, string> = { all: "全部动作", artwork: "有插画", animation: "有动图" };
const filterLabels = {
  muscle: { label: "筛选肌群", empty: "全部肌群" },
  equipment: { label: "筛选器械", empty: "全部器械" },
  source: { label: "筛选来源", empty: "全部来源" },
} as const;

type FilterField = keyof typeof filterLabels;
const filterFields: FilterField[] = ["muscle", "equipment", "source"];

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
      <div className="catalog-scope" id="catalog-scope" role="group" aria-label="浏览范围">
        {scopes.map((scope) => (
          <Button key={scope} variant="ghost" className="scope-button" id={`scope-${scope}`} type="button"
            aria-pressed={filters.scope === scope} onClick={() => updateFilters({ scope })}>
            {scopeLabels[scope]} {scopeCounts[scope]}
          </Button>
        ))}
      </div>
      <div className="toolbar" id="toolbar">
        <label className="search-field">
          <Search className="search-icon" aria-hidden="true" />
          <span className="sr-only">搜索动作</span>
          <Input ref={searchRef} id="search" type="search" placeholder="搜索动作名称、别名或拼音" autoComplete="off"
            value={filters.query} onChange={(event) => updateFilters({ query: event.currentTarget.value })} />
        </label>
        <div className="selects">
          {filterFields.map((field) => (
            <label key={field} className="select-field">
              <span className="sr-only">{filterLabels[field].label}</span>
              <select id={field} value={filters[field]} onChange={(event) => updateFilters({ [field]: event.currentTarget.value })}>
                <option value="">{filterLabels[field].empty}</option>
                {options[field].map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
              <ChevronDown className="select-icon" aria-hidden="true" />
            </label>
          ))}
        </div>
      </div>
    </>
  );
}
