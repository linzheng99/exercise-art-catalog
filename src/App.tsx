import { useEffect } from "react";
import { Catalog } from "@/components/catalog";
import { ExerciseDetails } from "@/components/exercise-details";
import { Hero, SiteFooter, SiteHeader, SourceLinks } from "@/components/site-chrome";
import { useCatalog } from "@/hooks/use-catalog";
import { useExerciseNavigation } from "@/hooks/use-exercise-navigation";

export function App() {
  const { catalog, retry } = useCatalog();
  const { selectedId, openExercise, closeExercise, restoreTriggerFocus } = useExerciseNavigation();
  const selected = catalog.status === "ready" && catalog.exercises.find(({ id }) => id === selectedId);

  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
  }, []);

  return (
    <>
      <SiteHeader />
      <main className="shell" id="main" tabIndex={-1}>
        <Hero />
        <Catalog catalog={catalog} onOpen={openExercise} onRetry={retry} />
        <SourceLinks />
      </main>
      <SiteFooter />
      {selected && <ExerciseDetails key={selected.id} item={selected} onClose={closeExercise} restoreTriggerFocus={restoreTriggerFocus} />}
    </>
  );
}
