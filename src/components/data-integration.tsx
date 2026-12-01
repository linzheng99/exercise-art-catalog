import { useState } from "react";
import { Braces, Copy, Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { activitiesPath, liteManifestPath } from "@/lib/catalog-client";
import { siteURL } from "@/lib/site-navigation";

const downloads = [
  { path: liteManifestPath, filename: "exercise-art-catalog-lite.json", label: "下载轻量目录" },
  { path: "manifest.json", filename: "exercise-art-catalog.json", label: "下载完整目录" },
  { path: activitiesPath, filename: "exercise-art-activities.json", label: "下载运动项目与 MET" },
];

export function DataIntegration({ className }: { className: string }) {
  const [notice, setNotice] = useState("");
  const manifestURL = siteURL(liteManifestPath).href;
  const example = `const indexURL = new URL(${JSON.stringify(manifestURL)});

async function readJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const data = await response.json();
  if (data.schema_version !== 1) throw new Error('版本不支持');
  return data;
}

const { exercises } = await readJSON(indexURL);
const entry = exercises.find(({ id }) => id === 'glute-bridge');
const cover = entry?.artwork ? new URL(entry.artwork, indexURL) : null;

// 打开动作时调用，读取中英文步骤、训练参考及动图格式。
async function loadDetail(entry) {
  const data = await readJSON(new URL(entry.detail, indexURL));
  return data.exercise;
}

// 用户点击播放后调用，再把返回的地址设置到图片。
function getAnimationURL(exercise) {
  const path = exercise.animation_formats?.webp?.path ?? exercise.animation;
  return path ? new URL(path, indexURL) : null;
}`;

  async function copyURL() {
    try {
      await navigator.clipboard.writeText(manifestURL);
      setNotice("已复制轻量目录地址");
    } catch {
      setNotice("复制失败，可选中地址手动复制。");
    }
  }

  return (
    <Dialog onOpenChange={() => setNotice("")}>
      <DialogTrigger asChild>
        <button className={className} type="button">
          数据接入 <Braces size={14} className="shrink-0 text-highlight" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="tablet:w-[min(100%-48px,760px)]">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2 tablet:px-6">
          <DialogTitle className="text-xl font-bold">数据接入</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="关闭数据接入"><X aria-hidden="true" /></Button>
          </DialogClose>
        </div>
        <div className="min-w-0 space-y-5 overflow-y-auto overscroll-contain p-4 text-sm tablet:p-6">
          <DialogDescription className="leading-relaxed text-muted-foreground">
            公开 JSON 无需 API Key。先读取轻量目录，打开动作时加载对应详情，用户点击播放时再加载动图。
          </DialogDescription>
          <section className="space-y-2" aria-labelledby="data-manifest-title">
            <h3 className="font-bold" id="data-manifest-title">轻量目录地址</h3>
            <code className="block rounded-lg border border-border bg-surface px-3 py-2 text-highlight wrap-anywhere">{manifestURL}</code>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="surface" onClick={() => void copyURL()}>
                <Copy aria-hidden="true" /> 复制目录地址
              </Button>
              <span className="text-muted-foreground" role="status">{notice}</span>
            </div>
          </section>
          <section className="space-y-2" aria-labelledby="data-example-title">
            <h3 className="font-bold" id="data-example-title">JavaScript 接入示例</h3>
            <pre className="overflow-x-auto rounded-lg border border-border bg-surface p-3 text-[12px] leading-relaxed"
              tabIndex={0} aria-label="数据接入代码"><code>{example}</code></pre>
            <p className="text-muted-foreground">详情和素材路径以轻量目录地址为基准。浏览器跨域接入时，托管端需要允许调用方的来源。</p>
          </section>
          <div className="flex flex-wrap gap-2" role="group" aria-label="下载 JSON">
            {downloads.map(({ path, filename, label }) => (
              <Button key={path} asChild size="sm" variant="surface">
                <a href={siteURL(path).href} download={filename}><Download aria-hidden="true" /> {label}</a>
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
