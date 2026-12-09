import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { ActivityCategoryCards } from "@/components/activities";
import { CategoryTile } from "@/components/category-tile";
import { Button } from "@/components/ui/button";
import type { ActivityCatalog } from "@/hooks/use-activity-catalog";
import type { CatalogState } from "@/hooks/use-catalog";
import { trainingTypeFor, trainingTypes } from "@/lib/catalog";
import type { TrainingType } from "@/lib/catalog";
import { muscleGroupFor, muscleGroups } from "@/lib/muscle-groups";
import type { MuscleGroup } from "@/lib/muscle-groups";
import { activitiesURL, catalogURL, siteURL } from "@/lib/site-navigation";

const trainingExamples = {
  stretching: "小腿、肩部与髋部拉伸",
  cardio: "跳绳、骑行与跑步机",
};

export function MuscleIllustration({ group, lazy = true, className }: { group: MuscleGroup; lazy?: boolean; className?: string }) {
  return <img className={className} src={siteURL(`illustrations/${group.id}.webp`).href} alt="" width={232} height={232}
    loading={lazy ? "lazy" : "eager"} decoding="async" />;
}

function CountsError({ label, onRetry }: { label: string; onRetry: () => void }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
      <p role="status">{label}</p>
      <Button variant="surface" size="sm" type="button" onClick={onRetry}>重新加载</Button>
    </div>
  );
}

export function TrainingCategories({ catalog, onRetry, activityCatalog, onRetryActivities }: {
  catalog: CatalogState;
  onRetry: () => void;
  activityCatalog: ActivityCatalog;
  onRetryActivities: () => void;
}) {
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 tablet:mb-8">
        <h1 className="text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.15] font-black tracking-[-0.06em]" id="training-categories-title">训练分类</h1>
        <Button asChild variant="surface" size="catalog">
          <a data-route href={catalogURL().href}>查看全部动作 <ArrowUpRight className="text-highlight" aria-hidden="true" /></a>
        </Button>
      </div>
      <section aria-labelledby="training-type-title">
        <h2 className="mb-3 text-base font-bold tablet:text-lg" id="training-type-title">按训练类型浏览</h2>
        <ul className="grid grid-cols-2 gap-2.5 tablet:gap-3.5" aria-label="训练类型" aria-busy={catalog.status === "loading"}>
          {trainingTypes.map(({ id, name }) => (
            <li key={id}>
              <CategoryTile featured href={catalogURL({ trainingType: id }).href} title={name} description={trainingExamples[id]}
                count={counts && `${counts.countByType.get(id) ?? 0} 个动作`}
                cover={<img src={siteURL(`illustrations/training-${id}.webp`).href} alt="" width={480} height={320}
                  className="h-[clamp(104px,22vw,192px)] w-full object-contain p-2 tablet:p-3" decoding="async" />} />
            </li>
          ))}
        </ul>
        {catalog.status === "error" && <CountsError label="动作数量暂时无法加载。" onRetry={onRetry} />}
      </section>
      <section className="mt-7 border-t border-border pt-6 tablet:mt-9 tablet:pt-7" aria-labelledby="muscle-groups-title">
        <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-base font-bold tablet:text-lg" id="muscle-groups-title">按主要肌群浏览</h2>
          {counts && <p className="text-xs text-muted-foreground tablet:text-sm">{muscleGroups.length} 个肌群 · {counts.muscleTotal} 个动作</p>}
        </div>
        <ul className="grid grid-cols-2 gap-2.5 tablet:grid-cols-3 tablet:gap-3.5 wide:grid-cols-4" aria-label="训练肌群"
          aria-busy={catalog.status === "loading"}>
          {muscleGroups.map((group) => (
            <li key={group.id}>
              <CategoryTile href={catalogURL({ muscle: group.id }).href} title={group.name}
                count={counts && `${counts.countByGroup.get(group.id) ?? 0} 个动作`}
                cover={<MuscleIllustration group={group} className="block size-full bg-[#eeebe6] object-contain" />} />
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-7 border-t border-border pt-6 tablet:mt-9 tablet:pt-7" aria-labelledby="activity-category-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold tablet:text-lg" id="activity-category-title">按运动项目浏览</h2>
          <Button asChild variant="surface" size="catalog">
            <a data-route data-focus="activities-title" href={activitiesURL().href}>全部运动项目 <ArrowUpRight className="text-highlight" aria-hidden="true" /></a>
          </Button>
        </div>
        <ActivityCategoryCards catalog={activityCatalog} />
        {activityCatalog.status === "error" && <CountsError label="运动项目数量暂时无法加载。" onRetry={onRetryActivities} />}
      </section>
    </section>
  );
}
