import { useEffect, useRef, useState } from "react";

const exerciseIdFromLocation = () => new URLSearchParams(window.location.search).get("exercise");

export function useExerciseNavigation() {
  const [selectedId, setSelectedId] = useState(exerciseIdFromLocation);
  const trigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const sync = () => setSelectedId(exerciseIdFromLocation());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function openExercise(id: string, button: HTMLButtonElement) {
    trigger.current = button;
    const url = new URL(window.location.href);
    url.searchParams.set("exercise", id);
    window.history.pushState({ ...window.history.state, exerciseDialog: true }, "", url);
    setSelectedId(id);
  }

  function closeExercise() {
    setSelectedId(null);
    if (window.history.state?.exerciseDialog) {
      window.history.back();
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.delete("exercise");
    window.history.replaceState(window.history.state, "", url);
  }

  function restoreTriggerFocus(event: Event) {
    event.preventDefault();
    const target = trigger.current?.isConnected ? trigger.current : document.getElementById("catalog-title");
    target?.focus({ preventScroll: true });
  }

  return { selectedId, openExercise, closeExercise, restoreTriggerFocus };
}
