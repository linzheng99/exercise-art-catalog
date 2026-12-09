import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { catalogURL, planURL, routeForURL } from "@/lib/site-navigation";
import type { SiteRoute } from "@/lib/site-navigation";
import type { PlanSelection } from "@/lib/training-plan-selection";
import { useCatalogStore } from "@/stores/catalog-store";

interface NavigationEntry {
  scroll?: number;
  action?: string;
  focus?: string;
  opensExercise?: boolean;
}

const currentRoute = (): SiteRoute => routeForURL(new URL(location.href)) ?? { page: "home", muscle: "", trainingType: "", exercise: "" };

function focusExerciseAction(page: SiteRoute["page"], action?: string) {
  const trigger = action && document.querySelector<HTMLElement>(`a[data-route][data-id="${CSS.escape(action)}"]`);
  const heading = page === "catalog" ? "catalog-results" : "training-plans-title";
  (trigger || document.getElementById(heading) || document.getElementById("main"))?.focus({ preventScroll: true });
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
      const sameCatalog = current.page === "catalog" && next.page === "catalog"
        && current.muscle === next.muscle && current.trainingType === next.trainingType;
      const samePlanner = current.page === "plans" && next.page === "plans";
      const opensExercise = (sameCatalog || samePlanner) && !current.exercise && Boolean(next.exercise);
      if (current.page === "muscles" && next.page === "catalog") useCatalogStore.getState().clearFilters();
      const focus = link.dataset.focus;
      if (url.href !== location.href) {
        history.replaceState({ ...history.state, scroll: window.scrollY, action: link.dataset.id }, "", location.href);
        history.pushState({ opensExercise, focus }, "", url);
      }
      nextFocus.current = next.exercise ? undefined : { focus };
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
    const control = target.focus && document.getElementById(target.focus);
    if (control && !target.action && control.getClientRects().length) control.focus({ preventScroll: true });
    else if (route.page === "catalog" || route.page === "plans") focusExerciseAction(route.page, target.action);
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
    history.replaceState(history.state, "", route.page === "plans" ? planURL(route.plan) : catalogURL(listing));
    setRoute(listing);
  }

  function restoreExerciseFocus(event: Event) {
    event.preventDefault();
    const current = currentRoute();
    if ((current.page === "catalog" || current.page === "plans") && !current.exercise) {
      focusExerciseAction(current.page, history.state?.action);
    }
  }

  function selectPlan(plan: PlanSelection) {
    history.replaceState(history.state, "", planURL(plan));
    setRoute((current) => ({ ...current, plan }));
  }

  return { route, closeExercise, restoreExerciseFocus, selectPlan };
}
