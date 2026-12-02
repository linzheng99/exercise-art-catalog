import { lazy, Suspense } from "react";
import { ArrowRight } from "lucide-react";
import type { CatalogState } from "@/hooks/use-catalog";
import type { PlanSelection } from "@/lib/training-plan-selection";

const TrainingPlans = lazy(() => import("@/components/training-plans"));

export function TrainingPlanPage({ selection, catalog, onSelect, onRetry }: {
  selection: PlanSelection;
  catalog: CatalogState;
  onSelect: (selection: PlanSelection) => void;
  onRetry: () => void;
}) {
  return (
    <div className="mx-auto max-w-[1080px] pt-[25px] pb-12 tablet:pt-11 tablet:pb-16">
      <header className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2 border-b border-border pb-4 tablet:pb-6">
        <div>
          <h1 id="training-plans-title" tabIndex={-1}
            className="text-[clamp(2.1rem,5.3vw,4.25rem)] leading-[1.1] font-black tracking-[-0.06em]">训练计划</h1>
          <p className="mt-2 text-sm text-muted-foreground tablet:text-base">按目标和训练水平，安排一周的训练与恢复。</p>
        </div>
        <a className="font-semibold text-highlight hover:underline" href="#training-progression">查看进阶路线 <ArrowRight className="inline size-4" aria-hidden="true" /></a>
      </header>
      <Suspense fallback={<p className="mt-4 text-sm text-muted-foreground" role="status">正在加载训练计划…</p>}>
        <TrainingPlans selection={selection} catalog={catalog} onSelect={onSelect} onRetry={onRetry} />
      </Suspense>
    </div>
  );
}
