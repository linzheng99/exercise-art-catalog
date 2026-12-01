import { useEffect } from "react";
import { Catalog } from "@/components/catalog";
import { ExerciseDetails } from "@/components/exercise-details";
import { MuscleAtlas } from "@/components/muscle-atlas";
import { Home, SiteFooter, SiteHeader, SourceLinks } from "@/components/site-chrome";
import { useCatalog } from "@/hooks/use-catalog";
import { useSiteNavigation } from "@/hooks/use-site-navigation";
import { useTheme } from "@/hooks/use-theme";

export function App() {
  const { route, closeExercise, restoreExerciseFocus } = useSiteNavigation();
  const { dark, toggleTheme } = useTheme();
  const { catalog, retry } = useCatalog(route.page !== "home");
  const openExercise = route.page === "catalog" && Boolean(route.exercise) && catalog.status === "ready";
  const selected = route.exercise && catalog.status === "ready"
    ? catalog.exercises.find(({ id }) => id === route.exercise)
    : undefined;
  const title = route.page === "home" ? "运动动作图鉴" : route.page === "muscles" ? "肌群图鉴" : selected?.name ?? "动作图鉴";

  useEffect(() => { document.title = `${title} · Exercise Art Catalog`; }, [title]);

  return (
    <div className="group/site flex min-h-dvh flex-col bg-background text-foreground dark:data-[page=home]:[--action:#b23e2b] dark:data-[page=home]:[--action-ink:#fff]" data-page={route.page}>
      <SiteHeader page={route.page} dark={dark} onToggleTheme={toggleTheme} />
      <main className="site-shell flex-1" id="main" tabIndex={-1}>
        {route.page === "home" && <Home />}
        {route.page === "muscles" && <MuscleAtlas catalog={catalog} />}
        {route.page === "catalog" && (
          <>
            <Catalog catalog={catalog} selectedMuscle={route.muscle} onRetry={retry} />
            <SourceLinks />
          </>
        )}
      </main>
      {route.page !== "home" && <SiteFooter />}
      {openExercise && <ExerciseDetails key={route.exercise} item={selected} muscle={route.muscle}
        onClose={closeExercise} onCloseAutoFocus={restoreExerciseFocus} />}
    </div>
  );
}
