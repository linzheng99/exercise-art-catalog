import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import { ActivityCategoryCards } from "@/components/activity-category-cards";
import { EnergyEstimate } from "@/components/energy-estimate";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { activityCategories } from "@/lib/activities";
import type { ActivityCategory } from "@/lib/activities";
import { fetchActivities } from "@/lib/catalog-client";
import type { Activity } from "@/lib/energy";
import { activitiesURL, pageURL } from "@/lib/site-navigation";

type ActivityState = { status: "loading" | "error" } | { status: "ready"; activities: Activity[] };

function ActivityCard({ activity }: { activity: Activity }) {
  const [name, condition] = activity.label.split(" · ", 2);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="grid h-full w-full grid-cols-[minmax(0,1fr)_auto] gap-2.5 rounded-tile border border-border bg-surface p-3 text-left transition-colors hover:border-highlight tablet:p-4">
          <span className="grid min-w-0 gap-1.5">
            <strong className="text-sm tablet:text-base">{name}</strong>
            <span className="text-xs leading-relaxed text-muted-foreground">{condition}</span>
            <span className="text-xs font-semibold text-highlight">{activity.met} MET</span>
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

export function Activities({ category }: { category?: ActivityCategory }) {
  const [data, setData] = useState<ActivityState>({ status: "loading" });
  const group = activityCategories.find(({ id }) => id === category);

  useEffect(() => {
    if (data.status !== "loading") return;
    const request = new AbortController();
    fetchActivities(request.signal).then(
      (activities) => { if (!request.signal.aborted) setData({ status: "ready", activities }); },
      () => { if (!request.signal.aborted) setData({ status: "error" }); },
    );
    return () => request.abort();
  }, [data.status]);

  const activities = data.status === "ready" ? data.activities : [];
  const counts = new Map<string, number>();
  for (const activity of activities) counts.set(activity.category, (counts.get(activity.category) ?? 0) + 1);
  const shown = group ? activities.filter((activity) => activity.category === group.category) : [];

  return (
    <section className="pt-[25px] pb-[39px] tablet:pt-11 tablet:pb-[65px]" aria-labelledby="activities-title">
      <a data-route className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-highlight hover:underline"
        href={(group ? activitiesURL() : pageURL("muscles")).href}>
        <ArrowLeft size={15} aria-hidden="true" />{group ? "返回全部运动项目" : "返回训练分类"}
      </a>
      <h1 className="text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.15] font-black tracking-[-0.06em]" id="activities-title" tabIndex={-1}>
        {group?.name ?? "运动项目"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {group ? "选择符合实际强度的项目，查看热量估算。" : "选择运动类别，浏览对应的项目和强度。"}
      </p>
      {data.status === "loading" && <p className="mt-6 text-muted-foreground" role="status">正在加载运动项目…</p>}
      {data.status === "error" && (
        <div className="mt-6 grid justify-items-start gap-2">
          <p role="status">运动项目暂时无法加载。</p>
          <Button type="button" variant="surface" onClick={() => setData({ status: "loading" })}>重新加载项目</Button>
        </div>
      )}
      {data.status === "ready" && (
        <div className="mt-5">
          {group ? (
            <>
              <p className="mb-2.5 text-sm text-muted-foreground">{shown.length} 个项目</p>
              <ul className="grid grid-cols-2 gap-2 tablet:grid-cols-3 tablet:gap-3 wide:grid-cols-4" aria-label={`${group.name}项目`}>
                {shown.map((activity) => <li key={activity.id}><ActivityCard activity={activity} /></li>)}
              </ul>
            </>
          ) : <ActivityCategoryCards counts={counts} />}
        </div>
      )}
    </section>
  );
}
