import { Button } from "@/components/ui/button";
import { siteURL } from "@/lib/catalog-client";

const repository = "https://github.com/linzheng99/exercise-art-catalog";

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#main">跳到主要内容</a>
      <header className="page-header">
        <div className="shell masthead">
          <a className="wordmark" href="#top" aria-label="运动动作图鉴首页">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
            <span lang="en">Exercise Art</span>
          </a>
          <nav aria-label="主导航">
            <a href="#catalog">动作图鉴</a>
            <a href={repository} lang="en">GitHub</a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">看清每个<br /><em>训练动作。</em></h1>
        <p>用 3D 插画看清动作姿势，<br className="hero-break" />跟着橙色高亮找到主要发力肌群。</p>
        <Button asChild className="button button-primary"><a href="#catalog">浏览动作</a></Button>
      </div>
      <figure className="hero-figure">
        <div className="art-grid" aria-hidden="true" />
        <img src={siteURL("assets/front-squat-cover.png").href} width={1254} height={1254} alt="杠铃架在肩前的深蹲姿势，橙色标出大腿前侧" fetchPriority="high" />
        <figcaption><span>杠铃前蹲</span><span lang="en">Front Squat</span></figcaption>
      </figure>
    </section>
  );
}

export function SourceLinks() {
  return (
    <section className="catalog-origins" aria-labelledby="origins-title">
      <h2 id="origins-title">原站动作库</h2>
      <a href="https://yuhonas.github.io/free-exercise-db/" lang="en">Free Exercise DB</a>
      <a href="https://musclewiki.com/exercises" lang="en">MuscleWiki</a>
      <a href="https://exercise-dataset.com/" lang="en">RepDB</a>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="page-footer">
      <div className="shell footer-content">
        <p>运动动作图鉴</p>
        <div>
          <a href={siteURL("manifest.json").href} download="exercise-art-catalog.json">下载目录 JSON</a>
          <a href={repository}>项目仓库</a>
        </div>
      </div>
    </footer>
  );
}
