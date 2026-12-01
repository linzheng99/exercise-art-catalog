import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { catalogURL, routeForURL } from "@/lib/site-navigation";
import type { SiteRoute } from "@/lib/site-navigation";

interface NavigationEntry {
  scroll?: number;
  action?: string;
  opensExercise?: boolean;
}

const currentRoute = (): SiteRoute => routeForURL(new URL(location.href)) ?? { page: "home", muscle: "", trainingType: "", exercise: "" };

function focusCatalogAction(action?: string) {
  const card = action && document.querySelector<HTMLElement>(`.exercise-card[data-id="${CSS.escape(action)}"]`);
  (card || document.getElementById("catalog-results") || document.getElementById("main"))?.focus({ preventScroll: true });
}

export function useSiteNavigation() {
  const [route, setRoute] = useState(currentRoute);
  const nextFocus = useRef<NavigationEntry | undefined>(undefined);

  useEffect(() => {
    const initial = currentRoute();
    if (initial.page === "catalog") {
      const canonical = catalogURL(initial);
      if (location.pathname !== canonical.pathname || location.hash === "#catalog") {
        history.replaceState(history.state, "", canonical);
      }
    }

    function followLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-route]") : null;
      if (!link || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
      const next = routeForURL(url);
      if (!next) return;

      event.preventDefault();
      const current = currentRoute();
      const opensExercise = current.page === "catalog" && !current.exercise
        && next.page === "catalog" && Boolean(next.exercise) && current.muscle === next.muscle && current.trainingType === next.trainingType;
      if (url.href !== location.href) {
        history.replaceState({ ...history.state, scroll: window.scrollY, action: link.dataset.id }, "", location.href);
        history.pushState({ opensExercise }, "", url);
      }
      nextFocus.current = next.exercise ? undefined : {};
      setRoute(next);
    }

    function syncPage() {
      const next = currentRoute();
      nextFocus.current = next.exercise ? undefined : history.state ?? {};
      setRoute(next);
    }

    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    document.addEventListener("click", followLink);
    window.addEventListener("popstate", syncPage);
    return () => {
      history.scrollRestoration = restoration;
      document.removeEventListener("click", followLink);
      window.removeEventListener("popstate", syncPage);
    };
  }, []);

  useLayoutEffect(() => {
    const target = nextFocus.current;
    if (!target) return;
    nextFocus.current = undefined;
    if (route.page === "catalog") focusCatalogAction(target.action);
    else document.getElementById("main")?.focus({ preventScroll: true });
    window.scrollTo(0, target.scroll ?? 0);
  }, [route]);

  function closeExercise() {
    // 从列表打开时返回原历史项，直达分享链接时就地移除动作参数。
    if (history.state?.opensExercise) {
      history.back();
      return;
    }
    const listing = { ...route, exercise: "" };
    history.replaceState(history.state, "", catalogURL(listing));
    setRoute(listing);
  }

  function restoreExerciseFocus(event: Event) {
    event.preventDefault();
    const current = currentRoute();
    if (current.page === "catalog" && !current.exercise) focusCatalogAction(history.state?.action);
  }

  return { route, closeExercise, restoreExerciseFocus };
}
