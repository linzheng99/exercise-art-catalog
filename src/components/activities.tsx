import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight, Mountain, Music2, Snowflake, Volleyball, Waves, X } from "lucide-react";
import { CategoryTile } from "@/components/category-tile";
import { EnergyEstimate } from "@/components/energy-estimate";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { ActivityCatalog } from "@/hooks/use-activity-catalog";
import { activityCategories, activitySectionId } from "@/lib/activities";
import type { ActivityCategory } from "@/lib/activities";
import type { Activity } from "@/lib/energy";
import { activitiesURL, pageURL } from "@/lib/site-navigation";

const icons = { water: Waves, outdoor: Mountain, ball: Volleyball, winter: Snowflake, "mind-body": Music2 };

export function ActivityCategoryCards({ catalog }: { catalog: ActivityCatalog }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 tablet:grid-cols-3 tablet:gap-3.5 wide:grid-cols-5" aria-label="运动分类"
      aria-busy={catalog.status === "loading"}>
      {activityCategories.map(({ id, category, name, examples }) => {
        const Icon = icons[id];
        const count = catalog.status === "ready"
          ? catalog.activities.filter((activity) => activity.category === category).length
          : undefined;
        return (
          <li key={id}>
            <CategoryTile href={activitiesURL(id).href} title={name} description={examples}
              count={count === undefined ? undefined : `${count} 个项目`}
              cover={<Icon className="size-5 text-highlight tablet:size-7" aria-hidden="true" />} />
          </li>
        );
      })}
    </ul>
  );
}

function ActivityCard({ activity }: { activity: Activity }) {
  const [name, condition] = activity.label.split(" · ", 2);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="grid h-full w-full grid-cols-[minmax(0,1fr)_auto] gap-2.5 rounded-tile border border-border bg-surface p-3 text-left transition-colors hover:border-highlight tablet:p-4">
          <span className="grid min-w-0 gap-1.5">
            <strong className="text-sm tablet:text-base">{name}</strong>
            <span className="text-xs leading-relaxed text-muted-foreground">{condition}</span>
          </span>
          <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="tablet:w-[min(100%-48px,600px)]">
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-2.5 tablet:px-5">
          <div className="min-w-0">
            <DialogTitle className="text-xl font-bold">{name}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">{condition}</DialogDescription>
          </div>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="关闭运动项目"><X aria-hidden="true" /></Button>
          </DialogClose>
        </div>
        <div className="min-w-0 overflow-y-auto overscroll-contain p-3 tablet:p-5">
          <EnergyEstimate profiles={[activity]} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ActivityDirectory({ category, catalog, onRetry }: {
  category?: ActivityCategory;
  catalog: ActivityCatalog;
  onRetry: () => void;
}) {
  const { status } = catalog;
  useEffect(() => {
    if (status !== "ready" || !category) return;
    // 分类链接只定位分组，完整项目列表仍在同一页。
    const heading = document.getElementById(activitySectionId(category));
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  }, [category, status]);

  return (
    <section className="pt-[25px] pb-[39px] tablet:pt-11 tablet:pb-[65px]" aria-labelledby="activities-title">
      <Button asChild variant="surface" size="catalog" className="mb-[13px]">
        <a data-route href={pageURL("muscles").href}><ArrowLeft aria-hidden="true" />返回训练分类</a>
      </Button>
      <h1 className="mb-6 text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.15] font-black tracking-[-0.06em] tablet:mb-8"
        id="activities-title" tabIndex={-1}>全部运动项目</h1>
      {status === "loading" && <p className="text-sm text-muted-foreground" role="status">正在加载运动项目…</p>}
      {status === "error" && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <p role="status">运动项目暂时无法加载。</p>
          <Button type="button" variant="surface" size="sm" onClick={onRetry}>重新加载项目</Button>
        </div>
      )}
      {status === "ready" && (
        <div className="space-y-5 tablet:space-y-6">
          {activityCategories.map(({ id, name, category }) => {
            const Icon = icons[id];
            const activities = catalog.activities.filter((activity) => activity.category === category);
            const headingId = activitySectionId(id);
            return (
              <section key={id} aria-labelledby={headingId}>
                <div className="mb-2.5 flex items-center gap-2.5">
                  <Icon className="size-4 shrink-0 text-highlight" aria-hidden="true" />
                  <h2 className="scroll-mt-4 text-sm font-bold tablet:text-base" id={headingId} tabIndex={-1}>{name}</h2>
                  <p className="text-xs text-muted-foreground">{activities.length} 个项目</p>
                </div>
                <ul className="grid grid-cols-2 gap-2 tablet:grid-cols-3 tablet:gap-3 wide:grid-cols-4" aria-label={`${name}项目`}>
                  {activities.map((activity) => <li key={activity.id}><ActivityCard activity={activity} /></li>)}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
