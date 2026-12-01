import { ArrowUpRight, Mountain, Music2, Snowflake, Volleyball, Waves } from "lucide-react";
import { activityCategories } from "@/lib/activities";
import { activitiesURL } from "@/lib/site-navigation";

const icons = { water: Waves, outdoor: Mountain, ball: Volleyball, winter: Snowflake, "mind-body": Music2 };

export function ActivityCategoryCards({ counts }: { counts?: ReadonlyMap<string, number> }) {
  return (
    <ul className="grid grid-cols-2 gap-2 tablet:grid-cols-3 tablet:gap-3 wide:grid-cols-5" aria-label="运动分类">
      {activityCategories.map(({ id, category, name, examples }) => {
        const Icon = icons[id];
        return (
          <li key={id}>
            <a data-route className="grid h-full min-w-0 gap-2.5 rounded-tile border border-border bg-surface p-3 transition-colors hover:border-highlight tablet:p-4"
              href={activitiesURL(id).href}>
              <span className="flex items-start justify-between">
                <span className="grid size-8 place-items-center rounded-lg bg-selection text-selection-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <ArrowUpRight className="size-4 text-highlight" aria-hidden="true" />
              </span>
              <span className="grid gap-1">
                <strong className="text-sm tablet:text-base">{name}</strong>
                <span className="text-xs text-muted-foreground">{examples}</span>
                {counts && <small className="text-xs text-muted-foreground">{counts.get(category) ?? 0} 个项目</small>}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
