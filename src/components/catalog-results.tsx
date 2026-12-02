import { ArrowUpRight, ImageOff } from "lucide-react";
import { DifficultyBadge } from "@/components/difficulty-badge";
import type { IndexedExercise } from "@/lib/catalog";
import { catalogURL, siteURL } from "@/lib/site-navigation";
import type { CatalogBrowse } from "@/lib/site-navigation";

export function ExerciseGallery({ exercises, browse }: { exercises: IndexedExercise[]; browse: CatalogBrowse }) {
  if (!exercises.length) return null;

  return (
    <ul className="grid grid-cols-2 gap-2 tablet:grid-cols-3 tablet:gap-3.5 wide:grid-cols-4" aria-label="动作列表">
      {exercises.map(({ item }) => (
        <li key={item.id}>
          <a data-route className="exercise-card block h-full overflow-hidden rounded-tile border border-border bg-surface transition-[border-color,translate] duration-180 hover:-translate-y-0.5 hover:border-highlight"
            href={catalogURL({ ...browse, exercise: item.id }).href} data-id={item.id} aria-haspopup="dialog">
            <span className="relative grid aspect-[1.18] w-full place-items-center bg-visual text-muted-foreground tablet:aspect-[1.56]" aria-hidden="true">
              {item.artwork ? <img className="absolute inset-0 size-full object-contain px-4 py-[9px]" src={siteURL(item.artwork).href} alt="" decoding="async" loading="lazy" /> : <ImageOff size={22} />}
            </span>
            <div className="grid grid-rows-[3.5rem_auto] gap-[9px] p-2 tablet:grid-rows-[3.875rem_auto] tablet:px-[13px] tablet:py-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-[5px]">
                <div>
                  <h3 className="line-clamp-2 text-sm leading-[1.3] font-extrabold wrap-anywhere tablet:text-base" lang={item.name_language ?? "zh-CN"} title={item.name}>{item.name}</h3>
                  {item.name !== item.english_name && <p className="mt-[3px] truncate text-[12px] leading-[1.37] text-muted-foreground" lang="en" title={item.english_name}>{item.english_name}</p>}
                </div>
                <ArrowUpRight className="w-[13px] text-highlight tablet:w-[17px]" size={17} aria-hidden="true" />
              </div>
              <div className="grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-[7px] gap-y-1 text-[11px] text-muted-foreground tablet:grid-cols-[max-content_repeat(2,minmax(0,1fr))] tablet:text-[12px]">
                <DifficultyBadge level={item.difficulty} />
                <span className="truncate" title={item.muscle}>{item.muscle}</span>
                <span className="max-w-full justify-self-end truncate max-tablet:col-span-full" title={item.equipment}>{item.equipment}</span>
              </div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
