import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CatalogState } from "@/hooks/use-catalog";
import { muscleGroupFor, muscleGroups } from "@/lib/muscle-groups";
import type { MuscleGroup } from "@/lib/muscle-groups";
import { catalogURL, siteURL } from "@/lib/site-navigation";

export function MuscleIllustration({ group, lazy = true, className }: { group: MuscleGroup; lazy?: boolean; className?: string }) {
  return <img className={className} src={siteURL(`illustrations/${group.id}.webp`).href} alt="" width={232} height={232}
    loading={lazy ? "lazy" : "eager"} decoding="async" />;
}

export function MuscleAtlas({ catalog }: { catalog: CatalogState }) {
  const counts = useMemo(() => {
    if (catalog.status !== "ready") return;
    const countByGroup = new Map<string, number>();
    for (const item of catalog.exercises) {
      const group = muscleGroupFor(item.muscle);
      if (group) countByGroup.set(group.id, (countByGroup.get(group.id) ?? 0) + 1);
    }
    return countByGroup;
  }, [catalog]);

  return (
    <section className="catalog-padding" aria-labelledby="muscle-atlas-title">
      <div className="mb-[17px] flex items-baseline justify-between gap-3 tablet:mb-[22px]">
        <div>
          <h1 className="catalog-heading" id="muscle-atlas-title">肌群图鉴</h1>
          <p className="mt-[9px] text-muted-foreground">选择想训练的部位，查看对应动作。</p>
        </div>
        <a data-route className="inline-link max-tablet:shrink-0 max-tablet:text-[13px]" href={catalogURL().href}>查看全部动作 <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
      <ul className="grid grid-cols-3 gap-[7px] tablet:grid-cols-6 tablet:gap-3" aria-label="训练肌群">
        {muscleGroups.map((group) => (
          <li key={group.id}>
            <a data-route className="relative grid h-full grid-rows-[auto_1fr] overflow-hidden rounded-[9px] border border-border bg-surface transition-[border-color,translate,background-color] duration-180 hover:-translate-y-0.5 hover:border-highlight tablet:rounded-tile"
              href={catalogURL(group.id).href}>
              <MuscleIllustration className="aspect-[1.28] h-auto w-full bg-[#eeebe6] object-contain" group={group} />
              <span className="grid min-h-[46px] content-center gap-0.5 py-1.5 pr-[15px] pl-1.5 tablet:min-h-[55px] tablet:py-[9px] tablet:pr-[23px] tablet:pl-3">
                <strong className="text-[12px] leading-[1.3] font-[750] tablet:text-[15px]">{group.name}</strong>
                {counts && <small className="text-[11px] text-muted-foreground tablet:text-[12px]">{counts.get(group.id) ?? 0} 个动作</small>}
              </span>
              <ArrowUpRight className="absolute right-[3px] bottom-[7px] w-3 text-highlight tablet:right-2 tablet:bottom-[13px] tablet:w-[15px]" size={15} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
