import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { ActivityCategoryCards } from "@/components/activity-category-cards";
import type { CatalogState } from "@/hooks/use-catalog";
import { trainingTypeFor, trainingTypes } from "@/lib/catalog";
import type { TrainingType } from "@/lib/catalog";
import { muscleGroupFor, muscleGroups } from "@/lib/muscle-groups";
import type { MuscleGroup } from "@/lib/muscle-groups";
import { catalogURL, pageURL, siteURL } from "@/lib/site-navigation";

const trainingExamples = {
  stretching: "小腿、肩部与髋部拉伸",
  cardio: "跳绳、骑行与跑步机",
};

export function MuscleIllustration({ group, lazy = true, className }: { group: MuscleGroup; lazy?: boolean; className?: string }) {
  return <img className={className} src={siteURL(`illustrations/${group.id}.webp`).href} alt="" width={232} height={232}
    loading={lazy ? "lazy" : "eager"} decoding="async" />;
}

export function TrainingCategories({ catalog }: { catalog: CatalogState }) {
  const counts = useMemo(() => {
    if (catalog.status !== "ready") return;
    const countByGroup = new Map<string, number>();
    const countByType = new Map<TrainingType, number>();
    for (const item of catalog.exercises) {
      const type = trainingTypeFor(item.movement_type);
      if (type) {
        countByType.set(type.id, (countByType.get(type.id) ?? 0) + 1);
        continue;
      }
      const group = muscleGroupFor(item.muscle);
      if (group) countByGroup.set(group.id, (countByGroup.get(group.id) ?? 0) + 1);
    }
    const muscleTotal = [...countByGroup.values()].reduce((total, count) => total + count, 0);
    return { countByGroup, countByType, muscleTotal };
  }, [catalog]);

  return (
    <section className="pt-[25px] pb-[39px] tablet:pt-11 tablet:pb-[65px]" aria-labelledby="training-categories-title">
      <div className="mb-[17px] flex items-baseline justify-between gap-3 tablet:mb-[22px]">
        <div>
          <h1 className="text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.15] font-black tracking-[-0.06em]" id="training-categories-title">训练分类</h1>
          <p className="mt-[9px] text-muted-foreground">按训练类型、运动项目或主要肌群浏览。</p>
        </div>
        <a data-route className="inline-flex items-center gap-[7px] text-sm font-bold text-highlight hover:underline max-tablet:shrink-0 max-tablet:text-[13px]"
          href={catalogURL().href}>查看全部动作 <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
      <section className="mb-6 tablet:mb-8" aria-labelledby="training-type-title">
        <h2 className="mb-2 text-base font-bold tablet:mb-3 tablet:text-lg" id="training-type-title">按训练类型浏览</h2>
        <ul className="grid grid-cols-2 gap-2 tablet:gap-3" aria-label="训练类型">
          {trainingTypes.map(({ id, name }) => (
            <li key={id}>
              <a data-route className="grid h-full min-w-0 overflow-hidden rounded-tile border border-border bg-surface transition-colors hover:border-highlight tablet:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)]"
                href={catalogURL({ trainingType: id }).href}>
                <span className="grid grid-cols-[minmax(0,1fr)_auto] content-center items-start gap-x-1 gap-y-0.5 p-2.5 tablet:gap-y-1 tablet:p-5">
                  <span className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold tablet:text-lg">
                    {name}
                    {counts && <small className="text-xs font-medium text-muted-foreground">{counts.countByType.get(id) ?? 0} 个动作</small>}
                  </span>
                  <ArrowUpRight size={17} className="mt-0.5 shrink-0 text-highlight" aria-hidden="true" />
                  <span className="col-span-full text-xs text-muted-foreground tablet:text-sm">{trainingExamples[id]}</span>
                </span>
                <span className="order-first grid place-items-center border-b border-border bg-visual tablet:order-none tablet:border-b-0 tablet:border-l">
                  <img src={siteURL(`illustrations/training-${id}.webp`).href} alt="" width={480} height={320}
                    className="h-24 w-full max-w-56 object-contain p-2 tablet:h-36 tablet:p-3" decoding="async" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="mb-6 tablet:mb-8" aria-labelledby="activity-category-title">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 tablet:mb-3">
          <h2 className="text-base font-bold tablet:text-lg" id="activity-category-title">按运动项目浏览</h2>
          <a data-route className="inline-flex items-center gap-1 text-sm font-bold text-highlight hover:underline"
            href={pageURL("activities").href}>全部运动项目 <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
        <ActivityCategoryCards />
      </section>
      <section aria-labelledby="muscle-groups-title">
        <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 tablet:mb-3">
          <h2 className="text-base font-bold tablet:text-lg" id="muscle-groups-title">按主要肌群浏览</h2>
          {counts && <p className="text-xs text-muted-foreground tablet:text-sm">{muscleGroups.length} 个肌群 · {counts.muscleTotal} 个动作</p>}
        </div>
        <ul className="grid grid-cols-3 gap-[7px] tablet:grid-cols-6 tablet:gap-3" aria-label="训练肌群">
          {muscleGroups.map((group) => (
            <li key={group.id}>
              <a data-route className="relative grid h-full grid-rows-[auto_1fr] overflow-hidden rounded-[9px] border border-border bg-surface transition-[border-color,translate,background-color] duration-180 hover:-translate-y-0.5 hover:border-highlight tablet:rounded-tile"
                href={catalogURL({ muscle: group.id }).href}>
                <MuscleIllustration className="aspect-[1.28] h-auto w-full bg-[#eeebe6] object-contain" group={group} />
                <span className="grid min-h-[46px] content-center gap-0.5 py-1.5 pr-[15px] pl-1.5 tablet:min-h-[55px] tablet:py-[9px] tablet:pr-[23px] tablet:pl-3">
                  <strong className="text-[12px] leading-[1.3] font-[750] tablet:text-[15px]">{group.name}</strong>
                  {counts && <small className="text-[11px] text-muted-foreground tablet:text-[12px]">{counts.countByGroup.get(group.id) ?? 0} 个动作</small>}
                </span>
                <ArrowUpRight className="absolute right-[3px] bottom-[7px] w-3 text-highlight tablet:right-2 tablet:bottom-[13px] tablet:w-[15px]" size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
