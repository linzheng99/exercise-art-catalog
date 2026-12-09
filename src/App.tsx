import { useEffect } from "react";
import { ActivityDirectory } from "@/components/activities";
import { Catalog } from "@/components/catalog";
import { ExerciseDetails } from "@/components/exercise-details";
import { TrainingCategories } from "@/components/muscle-atlas";
import { Home, SiteFooter, SiteHeader, siteWidth } from "@/components/site-chrome";
import { TrainingPlanPage } from "@/components/training-plan-page";
import { useActivityCatalog } from "@/hooks/use-activity-catalog";
import { useCatalog } from "@/hooks/use-catalog";
import { useSiteNavigation } from "@/hooks/use-site-navigation";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export function App() {
  const { route, closeExercise, restoreExerciseFocus, selectPlan } = useSiteNavigation();
  const { dark, toggleTheme } = useTheme();
  const { catalog, retry } = useCatalog(route.page === "muscles" || route.page === "catalog" || route.page === "plans");
  const activityCatalog = useActivityCatalog(route.page === "muscles" || route.page === "activities");
  const openExercise = (route.page === "catalog" || route.page === "plans") && Boolean(route.exercise) && catalog.status === "ready";
  const selected = route.exercise && catalog.status === "ready"
    ? catalog.exercises.find(({ id }) => id === route.exercise)
    : undefined;
  const titles = { home: "运动动作图鉴", muscles: "训练分类", catalog: selected?.name ?? "动作图鉴", activities: "全部运动项目", plans: "训练计划" };
  const title = titles[route.page];

  useEffect(() => { document.title = `${title} · Exercise Art Catalog`; }, [title]);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground" data-page={route.page}>
      <SiteHeader page={route.page} dark={dark} onToggleTheme={toggleTheme} />
      <main className={cn(siteWidth, "flex-1")} id="main" tabIndex={-1}>
        {route.page === "home" && <Home />}
        {route.page === "muscles" && <TrainingCategories catalog={catalog} onRetry={retry} activityCatalog={activityCatalog.catalog}
          onRetryActivities={activityCatalog.retry} />}
        {route.page === "catalog" && <Catalog catalog={catalog} browse={route} onRetry={retry} />}
        {route.page === "activities" && <ActivityDirectory category={route.activityCategory} catalog={activityCatalog.catalog} onRetry={activityCatalog.retry} />}
        {route.page === "plans" && route.plan && <TrainingPlanPage selection={route.plan} catalog={catalog} onSelect={selectPlan} onRetry={retry} />}
      </main>
      <SiteFooter />
      {openExercise && <ExerciseDetails key={route.exercise} entry={selected} browse={route}
        onClose={closeExercise} onCloseAutoFocus={restoreExerciseFocus} />}
    </div>
  );
}
