import { useState } from "react";
import { Pause, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Exercise } from "@/lib/catalog";
import { siteURL } from "@/lib/catalog-client";

function ExerciseMedia({ item, cover }: { item: Exercise; cover: string }) {
  const [playing, setPlaying] = useState(false);
  const animation = item.animation ? siteURL(item.animation).href : null;
  const webp = item.animation_formats?.webp;
  const playbackSource = playing ? animation : null;
  const Icon = playing ? Pause : Play;

  return (
    <div className="detail-media" id="detail-media">
      <figure className="detail-art">
        <picture>
          {playbackSource && webp && <source type="image/webp" srcSet={siteURL(webp.path).href} />}
          <img id="detail-image" data-id={item.id} src={playbackSource ?? cover}
            alt={`${item.name}${playbackSource ? "循环动作示范" : "动作插画"}`} />
        </picture>
      </figure>
      <div className="detail-actions">
        {animation && (
          <Button className="button button-primary" id="motion-toggle" type="button" aria-pressed={playing} onClick={() => setPlaying((current) => !current)}>
            <Icon className="play-icon" aria-hidden="true" />
            <span>{playing ? "停止动图" : "播放动图"}</span>
          </Button>
        )}
        <Button asChild variant="outline" className="button button-secondary"><a id="download-image" href={cover} download>下载插画</a></Button>
        {animation && <Button asChild variant="outline" className="button button-secondary"><a id="download-animation" href={animation} download>下载 GIF</a></Button>}
      </div>
    </div>
  );
}

function ExerciseInstructions({ item }: { item: Exercise }) {
  const [notice, setNotice] = useState("");
  const [language, setLanguage] = useState<"zh-CN" | "en">("zh-CN");
  const secondary = item.secondary_muscles ?? [];
  const sources = item.sources ?? [item.source];
  const originalLanguage = item.steps_language ?? "zh-CN";
  const stepsByLanguage: Record<string, string[] | undefined> = { [originalLanguage]: item.steps, ...item.steps_translations };
  const showLanguagePicker = Boolean(stepsByLanguage["zh-CN"]?.length && stepsByLanguage.en?.length);
  const stepsLanguage = [language, "zh-CN", "en"].find((code) => stepsByLanguage[code]?.length) ?? originalLanguage;
  const steps = stepsByLanguage[stepsLanguage] ?? [];

  async function copyLink() {
    const url = new URL(window.location.href);
    url.hash = "";
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice("已复制动作链接");
    } catch {
      setNotice("复制失败，请从浏览器地址栏复制链接。");
    }
  }

  return (
    <div className="detail-copy">
      {item.description && <DialogDescription>{item.description}</DialogDescription>}
      <dl className="detail-facts">
        <div><dt>主要肌群</dt><dd id="detail-muscle">{item.muscle}</dd></div>
        <div><dt>所需器械</dt><dd id="detail-equipment">{item.equipment}</dd></div>
        <div><dt>动作类型</dt><dd id="detail-type">{item.movement_type}</dd></div>
        {secondary.length > 0 && <div className="detail-secondary"><dt>辅助肌群</dt><dd id="detail-secondary">{secondary.join("、")}</dd></div>}
      </dl>
      <div className="detail-steps-header">
        <h3 id="detail-steps-title">动作步骤</h3>
        {showLanguagePicker && (
          <div className="detail-steps-languages" role="group" aria-label="动作步骤语言">
            <Button type="button" size="sm" variant={language === "zh-CN" ? "secondary" : "ghost"}
              aria-pressed={language === "zh-CN"} aria-controls="detail-steps" onClick={() => setLanguage("zh-CN")}>中文</Button>
            <Button type="button" size="sm" variant={language === "en" ? "secondary" : "ghost"}
              lang="en" aria-pressed={language === "en"} aria-controls="detail-steps" onClick={() => setLanguage("en")}>English</Button>
          </div>
        )}
      </div>
      {steps.length ? (
        <ol id="detail-steps" lang={stepsLanguage}>
          {steps.map((step, index) => <li key={index}>{step}</li>)}
        </ol>
      ) : <p className="detail-empty-steps">请在下方动作参考查看原站说明。</p>}
      {item.mistakes.length > 0 && (
        <>
          <h3>常见错误</h3>
          <ul id="detail-mistakes">{item.mistakes.map((mistake, index) => <li key={index}>{mistake}</li>)}</ul>
        </>
      )}
      <h3>动作参考</h3>
      <div className="detail-links" id="detail-sources">
        {sources.map(({ title, url }) => <a key={url} href={url} rel="noreferrer">{title}</a>)}
      </div>
      <div className="detail-links"><button className="text-button" id="copy-link" type="button" onClick={copyLink}>复制动作链接</button></div>
      <p className="detail-status" id="detail-status" role="status">{notice}</p>
    </div>
  );
}

interface ExerciseDetailsProps {
  item: Exercise;
  onClose: () => void;
  restoreTriggerFocus: (event: Event) => void;
}

export function ExerciseDetails({ item, onClose, restoreTriggerFocus }: ExerciseDetailsProps) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        id="detail"
        className={item.artwork ? undefined : "detail-reference"}
        onCloseAutoFocus={restoreTriggerFocus}
        {...(item.description ? {} : { "aria-describedby": undefined })}
      >
        <header className="detail-header">
          <div>
            <DialogTitle lang={item.name_language ?? "zh-CN"}>{item.name}</DialogTitle>
            {item.name !== item.english_name && <p className="detail-english" id="detail-english" lang="en">{item.english_name}</p>}
          </div>
          <DialogClose asChild>
            <Button variant="outline" className="close-button" id="detail-close" type="button" aria-label="关闭动作详情">
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </header>
        <div className="detail-body">
          {item.artwork && <ExerciseMedia item={item} cover={siteURL(item.artwork).href} />}
          <ExerciseInstructions item={item} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
