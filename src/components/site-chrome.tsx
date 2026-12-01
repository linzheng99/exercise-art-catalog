import { ArrowDownToLine, ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageURL, siteURL } from "@/lib/site-navigation";
import type { SitePage } from "@/lib/site-navigation";
import { cn } from "@/lib/utils";

const repository = "https://github.com/linzheng99/exercise-art-catalog";
const navLink = "relative flex items-center text-muted-foreground hover:text-highlight aria-[current=page]:font-[750] aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-action";
const homeButton = "rounded-full px-2.5 text-[13px] tablet:min-h-[45px] tablet:px-4 tablet:text-sm";

export function SiteHeader({ page, dark, onToggleTheme }: { page: SitePage; dark: boolean; onToggleTheme: () => void }) {
  const home = page === "home";
  const themeAction = dark ? "切换到浅色模式" : "切换到深色模式";
  const ThemeIcon = dark ? Sun : Moon;

  return (
    <>
      <a className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-5 focus:bg-surface focus:p-3" href="#main">跳到主要内容</a>
      <header className="border-b border-border">
        <div className={cn("site-shell grid items-center tablet:min-h-[74px] tablet:grid-cols-[1fr_auto_1fr]", home
          ? "grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 py-2.5 tablet:py-0"
          : "min-h-[60px] grid-cols-[minmax(0,1fr)_auto_auto] gap-2 tablet:gap-5")}>
          <a data-route className={cn("inline-flex items-center font-[850] tracking-[-0.055em] whitespace-nowrap", home
            ? "col-span-full row-start-1 min-h-8 justify-self-center text-[clamp(22px,2.1vw,28px)] leading-none text-highlight tablet:col-span-1 tablet:col-start-2"
            : "justify-self-start text-[19px] tablet:text-[22px]")}
            href={pageURL("home").href} aria-label="Exercise Art 首页">
            <span lang="en">Exercise Art</span>
          </a>
          <nav className={cn("flex whitespace-nowrap tablet:text-sm", home
            ? "col-start-1 row-start-2 items-center gap-[clamp(13px,2.2vw,30px)] text-[13px] font-[650] tablet:row-start-1"
            : "items-stretch gap-2.5 self-stretch text-[13px] tablet:gap-[clamp(18px,3vw,38px)]")} aria-label="主导航">
            <a data-route className={navLink} href={pageURL("muscles").href} aria-current={page === "muscles" ? "page" : undefined}>肌群图鉴</a>
            <a data-route className={navLink} href={pageURL("catalog").href} aria-current={page === "catalog" ? "page" : undefined}>动作图鉴</a>
          </nav>
          <div className={cn("flex items-center justify-self-end gap-3.5", home && "col-start-2 row-start-2 tablet:col-start-3 tablet:row-start-1")}>
            {!home && <a className="hidden items-center gap-1.5 text-sm font-[650] text-muted-foreground hover:text-highlight tablet:inline-flex"
              href={repository} lang="en">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>}
            <Button type="button" variant="ghost" size="icon-sm" className="size-9 rounded-lg hover:text-highlight" aria-label={themeAction} title={themeAction} onClick={onToggleTheme}>
              <ThemeIcon aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}

export function Home() {
  return (
    <section className="grid items-center gap-[26px] pt-[clamp(30px,7vh,52px)] pb-[30px] tablet:min-h-[calc(100svh-75px)] tablet:grid-cols-[minmax(0,0.83fr)_minmax(0,1.17fr)] tablet:gap-[clamp(22px,3.5vw,58px)] tablet:py-[clamp(35px,7vh,76px)]" aria-labelledby="home-title">
      <div>
        <h1 className="text-[clamp(2.6rem,10.5vw,3.75rem)] leading-[1.08] font-black tracking-[-0.058em] tablet:text-[clamp(3rem,6.05vw,6rem)]"
          id="home-title">运动动作<span className="block text-highlight">插画图鉴</span></h1>
        <p className="mt-[13px] max-w-[26em] text-[clamp(15px,1.35vw,17px)] leading-[1.8] text-muted-foreground tablet:mt-[19px]">从今天的第一个动作开始，一点一点变强。</p>
        <nav className="mt-[17px] flex flex-wrap gap-[7px] tablet:mt-[25px] tablet:gap-[11px]" aria-label="首页入口">
          <Button asChild variant="action" size="catalog" className={homeButton}>
            <a data-route href={pageURL("muscles").href}>浏览肌群图鉴 <ArrowRight aria-hidden="true" /></a>
          </Button>
          <Button asChild variant="surface" size="catalog" className={homeButton}>
            <a href={siteURL("manifest.json").href} download="exercise-art-catalog.json"><ArrowDownToLine aria-hidden="true" />下载目录 JSON</a>
          </Button>
        </nav>
      </div>
      <figure className="hero-glow relative isolate w-full max-w-[530px] justify-self-center tablet:max-w-none">
        <img className="h-auto w-full" src={siteURL("illustrations/kettlebell-hero.webp").href} width={1360} height={907}
          alt="复古运动海报风格的壶铃训练插画" fetchPriority="high" />
      </figure>
    </section>
  );
}

export function SourceLinks() {
  return (
    <section className="mb-8 flex flex-wrap items-baseline gap-x-5 gap-y-2.5 border-t border-border pt-5 text-[13px] text-muted-foreground" aria-labelledby="origins-title">
      <h2 className="font-[750] text-foreground" id="origins-title">原站动作库</h2>
      <a href="https://yuhonas.github.io/free-exercise-db/" lang="en">Free Exercise DB</a>
      <a href="https://musclewiki.com/exercises" lang="en">MuscleWiki</a>
      <a href="https://exercise-dataset.com/" lang="en">RepDB</a>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="site-shell flex min-h-[72px] flex-wrap items-center justify-between gap-x-[22px] gap-y-2.5 py-[13px] text-[13px] tablet:flex-nowrap">
        <p className="font-[750]">Exercise Art <span className="font-medium text-muted-foreground">· 运动动作图鉴</span></p>
        <div className="flex flex-wrap items-center gap-x-[18px] gap-y-2.5 text-muted-foreground [&>a:hover]:text-highlight">
          <a className="flex items-center gap-1" href={siteURL("manifest.json").href} download="exercise-art-catalog.json"><ArrowDownToLine size={15} aria-hidden="true" />下载目录 JSON</a>
          <a href={repository}>项目仓库</a>
        </div>
      </div>
    </footer>
  );
}
