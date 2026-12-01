const paths = { home: "", muscles: "muscles/", catalog: "catalog/" } as const;
export type SitePage = keyof typeof paths;

export interface SiteRoute {
  page: SitePage;
  muscle: string;
  exercise: string;
}

// 入口页记录静态站点的相对根目录，客户端切换路径后，素材仍从同一个位置读取。
const siteRoot = typeof document === "undefined" ? undefined : new URL(
  document.documentElement.dataset.entry ? "../" : "./", window.location.href,
);

export function siteURL(path = "") {
  return new URL(path, siteRoot ?? new URL("./", window.location.href));
}

export function pageURL(page: SitePage) {
  return siteURL(paths[page]);
}

export function catalogURL(muscle = "", exercise = "") {
  const url = pageURL("catalog");
  if (muscle) url.searchParams.set("muscle", muscle);
  if (exercise) url.searchParams.set("exercise", exercise);
  return url;
}

export function routeForURL(url: URL): SiteRoute | undefined {
  if (url.origin !== siteURL().origin) return;
  const matches = (path: string) => [path, `${path}index.html`].includes(url.pathname);
  const muscle = url.searchParams.get("muscle") ?? "";
  const exercise = url.searchParams.get("exercise") ?? "";

  if (matches(pageURL("catalog").pathname) || matches(siteURL("exercise/").pathname)) {
    return { page: "catalog", muscle, exercise };
  }

  if (matches(pageURL("home").pathname) && (exercise || url.hash === "#catalog")) {
    return { page: "catalog", muscle, exercise };
  }

  const page = (Object.keys(paths) as SitePage[]).find((key) => matches(pageURL(key).pathname));
  if (page) return { page, muscle: "", exercise: "" };
}
