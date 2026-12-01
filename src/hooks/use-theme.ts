import { useLayoutEffect, useState, useSyncExternalStore } from "react";

type Theme = "dark" | "light";
const storageKey = "exercise-art.theme";
const systemScheme = "(prefers-color-scheme: dark)";

function readTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function subscribeToSystemTheme(notify: () => void) {
  const query = window.matchMedia(systemScheme);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const isSystemDark = () => window.matchMedia(systemScheme).matches;

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);
  const systemDark = useSyncExternalStore(subscribeToSystemTheme, isSystemDark);
  const dark = theme === null ? systemDark : theme === "dark";

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function toggleTheme() {
    const nextTheme = dark ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem(storageKey, nextTheme);
    } catch {
      // 禁用本地存储时，当前访问仍可切换主题。
    }
  }

  return { dark, toggleTheme };
}
