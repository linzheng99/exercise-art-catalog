import { ArrowUpRight, ImageOff } from "lucide-react";
import { DifficultyBadge } from "@/components/difficulty-badge";
import type { IndexedExercise } from "@/lib/catalog";
import { catalogURL, siteURL } from "@/lib/site-navigation";
import type { CatalogBrowse } from "@/lib/site-navigation";

export function ExerciseGallery({ exercises, browse }: { exercises: IndexedExercise[]; browse: CatalogBrowse }) {
  if (!exercises.length) return null;

  return (
    <ul className="grid auto-rows-fr grid-cols-2 gap-2 tablet:grid-cols-3 tablet:gap-3.5 wide:grid-cols-4" aria-label="动作列表">
      {exercises.map(({ item }) => (
        <li key={item.id}>
          <a data-route className="exercise-card flex h-full min-w-0 flex-col overflow-hidden rounded-tile border border-border bg-surface transition-[border-color,translate] duration-180 hover:-translate-y-0.5 hover:border-highlight"
            href={catalogURL({ ...browse, exercise: item.id }).href} data-id={item.id} aria-haspopup="dialog">
            <span className="relative grid aspect-[1.18] w-full shrink-0 place-items-center bg-visual text-muted-foreground tablet:aspect-[1.56]" aria-hidden="true">
              {item.artwork ? <img className="absolute inset-0 size-full object-contain px-4 py-[9px]" src={siteURL(item.artwork).href} alt="" decoding="async" loading="lazy" /> : <ImageOff size={22} />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-2 tablet:px-[13px] tablet:py-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-[5px]">
                <div>
                  <h3 className="line-clamp-2 text-sm leading-[1.3] font-extrabold wrap-anywhere tablet:text-base" lang={item.name_language ?? "zh-CN"} title={item.name}>{item.name}</h3>
                  {item.name !== item.english_name && <p className="mt-[3px] truncate text-[12px] leading-[1.37] text-muted-foreground" lang="en" title={item.english_name}>{item.english_name}</p>}
                </div>
                <ArrowUpRight className="w-[13px] text-highlight tablet:w-[17px]" size={17} aria-hidden="true" />
              </div>
              <dl className="grid gap-0.5 text-xs leading-4">
                <div>
                  <dt className="sr-only">目标肌群</dt>
                  <dd className="font-semibold text-highlight wrap-anywhere">{item.muscle}</dd>
                </div>
                {item.secondary_muscles?.length ? (
                  <div>
                    <dt className="sr-only">辅助肌群</dt>
                    <dd className="text-muted-foreground wrap-anywhere">{item.secondary_muscles.join("、")}</dd>
                  </div>
                ) : null}
              </dl>
              <div className="mt-auto flex min-w-0 items-center justify-between gap-2 text-xs text-muted-foreground">
                <DifficultyBadge level={item.difficulty} />
                <span className="min-w-0 max-w-2/3 truncate" title={item.equipment}>{item.equipment}</span>
              </div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
