import { useState } from "react";
import { BarChart3, Dumbbell, Link, Pause, Play, Repeat2, X } from "lucide-react";
import { DifficultyBadge } from "@/components/difficulty-badge";
import { EnergyEstimate } from "@/components/energy-estimate";
import { MuscleIllustration } from "@/components/muscle-atlas";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useExerciseDetail } from "@/hooks/use-exercise-detail";
import { trainingTypeFor } from "@/lib/catalog";
import type { Exercise, ExerciseListEntry } from "@/lib/catalog";
import { muscleGroupFor } from "@/lib/muscle-groups";
import { catalogURL, siteURL } from "@/lib/site-navigation";
import type { CatalogBrowse } from "@/lib/site-navigation";
import { cn } from "@/lib/utils";

const detailTop = "flex min-h-[53px] items-center justify-between gap-3 border-b border-border px-3 py-[5px] tablet:min-h-[57px] tablet:px-[22px] tablet:py-[7px]";
const detailTitle = "text-[clamp(1.75rem,3.3vw,3rem)] leading-[1.14] font-[850] tracking-[-0.052em] wrap-anywhere";
const detailSection = "border-t border-border py-[15px] [&>h3]:text-[17px] [&>h3]:font-[750]";
const detailList = "mt-[7px] space-y-[5px] ps-[22px] marker:text-highlight";
const mediaButton = "max-tablet:px-[9px] max-tablet:text-[13px]";
const flatBenchPressIDs = new Set(["fedb-barbell-bench-press-medium-grip", "fedb-smith-machine-bench-press"]);

function formatRange([min, max]: [number, number]) {
  return min === max ? String(min) : `${min}–${max}`;
}

function formatDuration(min: number, max = min) {
  if (min % 60 === 0 && max % 60 === 0) return `${formatRange([min / 60, max / 60])} 分钟`;
  return `${formatRange([min, max])} 秒`;
}

function TrainingVolume({ item }: { item: Exercise }) {
  const volume = item.training_volume;
  const byRounds = volume?.kind === "rounds";

  return (
    <div>
      <dt><Repeat2 aria-hidden="true" />训练参考</dt>
      <dd id="detail-training-volume">
        {volume ? (
          <>
            {!volume.continuous && <span className="block">{formatRange(volume.sets)} {byRounds ? "轮" : "组"}</span>}
            <span className="block">
              {volume.continuous ? "单次时长" : byRounds ? "每轮" : "每组"}{" "}
              {volume.kind === "reps" ? `${formatRange(volume.amount)} 次` : formatDuration(...volume.amount)}
              {volume.per_side && " / 侧"}
            </span>
            {volume.rest_seconds !== undefined && (
              <span className="block text-muted-foreground">{byRounds ? "轮间恢复" : "组间休息"} {formatDuration(volume.rest_seconds)}</span>
            )}
          </>
        ) : <span className="text-muted-foreground">{item.movement_type === "有氧" ? "按训练时长" : "按训练计划"}</span>}
      </dd>
    </div>
  );
}

function ExerciseMedia({ item, cover }: { item: Exercise; cover: string }) {
  const [playing, setPlaying] = useState(false);
  const animation = item.animation ? siteURL(item.animation).href : null;
  const webp = item.animation_formats?.webp;
  const playbackSource = playing ? animation : null;
  const Icon = playing ? Pause : Play;

  return (
    <div className="[grid-area:media] tablet:sticky tablet:top-5" id="detail-media">
      <figure className="relative aspect-[1.12] overflow-hidden rounded-[18px] border border-border bg-visual max-tablet:max-h-[375px] tablet:aspect-[1.11]">
        <picture className="absolute inset-0">
          {playbackSource && webp && <source type="image/webp" srcSet={siteURL(webp.path).href} />}
          <img className="size-full object-contain p-[13px]" id="detail-image" data-id={item.id} src={playbackSource ?? cover}
            alt={`${item.name}${playbackSource ? "循环动作示范" : "动作插画"}`} />
        </picture>
      </figure>
      <div className="mt-[11px] flex flex-wrap gap-[5px] tablet:gap-2">
        {animation && (
          <Button variant="action" size="catalog" className={mediaButton} id="motion-toggle" type="button" aria-pressed={playing} onClick={() => setPlaying((current) => !current)}>
            <Icon aria-hidden="true" />
            <span>{playing ? "停止动图" : "播放动图"}</span>
          </Button>
        )}
        <Button asChild variant="surface" size="catalog" className={mediaButton}><a id="download-image" href={cover} download>下载插画</a></Button>
        {animation && <Button asChild variant="surface" size="catalog" className={mediaButton}><a id="download-animation" href={animation} download>下载 GIF</a></Button>}
      </div>
    </div>
  );
}

function CloseDetails() {
  return (
    <DialogClose asChild>
      <Button type="button" variant="ghost" size="icon" className="size-[42px]" aria-label="关闭详情" title="关闭详情">
        <X aria-hidden="true" />
      </Button>
    </DialogClose>
  );
}

function ExerciseContent({ item, browse, steps, stepsLanguage }: {
  item: Exercise;
  browse: CatalogBrowse;
  steps: string[];
  stepsLanguage: string;
}) {
  const [notice, setNotice] = useState("");
  const group = muscleGroupFor(item.muscle);
  const type = trainingTypeFor(item.movement_type);
  const secondary = item.secondary_muscles ?? [];
  const sources = item.sources ?? [item.source];
  const introduction = item.description || steps[0]?.split(/(?<=[。！？])|(?<=[.!?])\s/u, 1)[0];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(catalogURL({ ...browse, exercise: item.id }).href);
      setNotice("已复制动作链接");
    } catch {
      setNotice("复制失败，请从浏览器地址栏复制链接。");
    }
  }

  return (
    <div className={cn(
      "grid grid-cols-1 items-start gap-[13px] overflow-y-auto overscroll-contain p-[13px] tablet:gap-x-[23px] tablet:gap-y-4 tablet:p-[22px] wide:gap-x-[30px] wide:gap-y-[17px]",
      item.artwork
        ? "[grid-template-areas:'heading'_'media'_'copy'] tablet:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] tablet:[grid-template-areas:'media_heading'_'media_copy']"
        : "[grid-template-areas:'heading'_'copy']",
    )}>
      <header className="[grid-area:heading]">
        <DialogTitle className={detailTitle} lang={item.name_language ?? "zh-CN"}>{item.name}</DialogTitle>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-[11px] gap-y-1.5 text-[15px] text-muted-foreground [&>span+span]:before:mr-[11px] [&>span+span]:before:text-highlight [&>span+span]:before:content-['·']">
          {item.name !== item.english_name && <span lang="en">{item.english_name}</span>}
          <span>{item.movement_type}</span>
        </p>
        {introduction && <p className="mt-[9px] text-[15px] leading-[1.65] text-muted-foreground tablet:mt-[15px] tablet:text-base" lang={item.description ? "zh-CN" : stepsLanguage}>{introduction}</p>}
      </header>
      {item.artwork && <ExerciseMedia item={item} cover={siteURL(item.artwork).href} />}
      <div className="min-w-0 text-[15px] leading-[1.65] [grid-area:copy]">
        <dl className="grid grid-cols-3 gap-2 [&>div]:grid [&>div]:content-start [&>div]:gap-[5px] [&>div]:rounded-[9px] [&>div]:border [&>div]:border-border [&>div]:bg-surface [&>div]:p-2.5 [&_dd]:text-sm [&_dd]:font-[670] [&_dd]:wrap-anywhere [&_dt]:flex [&_dt]:items-center [&_dt]:gap-[5px] [&_dt]:text-[12px] [&_dt]:text-muted-foreground [&_dt_svg]:size-3.5 [&_dt_svg]:shrink-0 [&_dt_svg]:text-highlight">
          <div><dt><BarChart3 aria-hidden="true" />难度</dt><dd><DifficultyBadge level={item.difficulty} /></dd></div>
          <div><dt><Dumbbell aria-hidden="true" />器械</dt><dd>{item.equipment}</dd></div>
          <TrainingVolume item={item} />
        </dl>
        <div className="mt-3 mb-[15px] flex items-center gap-[17px] rounded-xl border border-border bg-surface p-3 tablet:mt-4 tablet:mb-5">
          {group && <a data-route className="flex-[0_0_76px] overflow-hidden rounded-[9px] tablet:basis-[96px]"
            href={catalogURL({ muscle: group.id, trainingType: type?.id }).href} aria-label={`浏览${group.name}${type?.name ?? ""}动作`}>
            <MuscleIllustration className="h-auto w-full" group={group} lazy={false} />
          </a>}
          <dl className="space-y-1.5 [&_dd]:font-bold [&_dt]:text-[12px] [&_dt]:text-muted-foreground">
            <div><dt>目标肌群</dt><dd className="text-highlight" id="detail-muscle">{item.muscle}</dd></div>
            {secondary.length > 0 && <div><dt>辅助肌群</dt><dd id="detail-secondary">{secondary.join("、")}</dd></div>}
          </dl>
        </div>
        <section className={detailSection}>
          <h3 id="detail-steps-title">动作步骤</h3>
          {steps.length ? (
            <ol className={cn(detailList, "list-decimal")} id="detail-steps" lang={stepsLanguage}>
              {steps.map((step, index) => <li key={index}>{step}</li>)}
            </ol>
          ) : <p className="mt-1.5 text-muted-foreground">请在下方动作参考查看原站说明。</p>}
        </section>
        {item.mistakes.length > 0 && (
          <section className={detailSection}>
            <h3>常见错误</h3>
            <ul className={cn(detailList, "list-disc")} id="detail-mistakes">{item.mistakes.map((mistake, index) => <li key={index}>{mistake}</li>)}</ul>
          </section>
        )}
        {item.energy_profiles?.length ? (
          <div className="my-4">
            <EnergyEstimate key={item.id} profiles={item.energy_profiles} basis={item.energy_estimation_basis} model={item.energy_model}
              showBenchPressStudy={flatBenchPressIDs.has(item.id)}
              resistance={!type ? {
                timedSets: item.movement_type === "等长支撑" || item.training_volume?.kind === "hold" || item.training_volume?.kind === "rounds",
                volume: item.training_volume,
              } : undefined} />
          </div>
        ) : null}
        <section className={detailSection}>
          <h3>动作参考</h3>
          <div className="mt-[5px] flex flex-wrap items-center gap-x-3.5 gap-y-[5px] text-sm text-highlight">
            {sources.map(({ title, url }) => <a className="hover:underline" key={url} href={url} rel="noreferrer">{title}</a>)}
          </div>
          <button className="inline-flex items-center gap-[5px] pt-[7px] pb-0.5 text-sm text-highlight underline" type="button" onClick={copyLink}><Link size={15} aria-hidden="true" />复制动作链接</button>
          <p className="text-[13px] text-muted-foreground" role="status">{notice}</p>
        </section>
      </div>
    </div>
  );
}

export function ExerciseDetails({ entry, browse, onClose, onCloseAutoFocus }: {
  entry: ExerciseListEntry | undefined;
  browse: CatalogBrowse;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const { state, retry } = useExerciseDetail(entry);
  const [language, setLanguage] = useState<"zh-CN" | "en">("zh-CN");
  const item = state.status === "ready" ? state.item : undefined;
  const originalLanguage = item?.steps_language ?? "zh-CN";
  const stepsByLanguage: Record<string, string[] | undefined> = { [originalLanguage]: item?.steps, ...item?.steps_translations };
  const showLanguagePicker = Boolean(stepsByLanguage["zh-CN"]?.length && stepsByLanguage.en?.length);
  const stepsLanguage = [language, "zh-CN", "en"].find((code) => stepsByLanguage[code]?.length) ?? originalLanguage;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent id="detail" className={!(item ?? entry)?.artwork ? "tablet:w-[min(100%-48px,730px)]" : undefined}
        aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
        <div className={detailTop}>
          <CloseDetails />
          {showLanguagePicker && (
            <div className="inline-flex gap-0.5 rounded-[9px] border border-border bg-surface p-[3px]" role="group" aria-label="动作步骤语言">
              <Button type="button" size="sm" variant={language === "zh-CN" ? "secondary" : "ghost"}
                aria-pressed={language === "zh-CN"} aria-controls="detail-steps" onClick={() => setLanguage("zh-CN")}>中文</Button>
              <Button type="button" size="sm" variant={language === "en" ? "secondary" : "ghost"}
                lang="en" aria-pressed={language === "en"} aria-controls="detail-steps" onClick={() => setLanguage("en")}>English</Button>
            </div>
          )}
        </div>
        {item ? <ExerciseContent item={item} browse={browse} steps={stepsByLanguage[stepsLanguage] ?? []} stepsLanguage={stepsLanguage} /> : (
          <div className="grid justify-items-center gap-3 px-5 py-[54px] text-center">
            <DialogTitle className={detailTitle} lang={entry?.name_language ?? "zh-CN"}>{entry?.name ?? "没有找到这个动作"}</DialogTitle>
            {entry ? (
              <>
                <p className="text-muted-foreground" role="status">{state.status === "error" ? "动作详情暂时无法加载。" : "正在加载动作详情…"}</p>
                {state.status === "error" && <Button type="button" variant="surface" onClick={retry}>重新加载详情</Button>}
              </>
            ) : <p className="text-muted-foreground">关闭弹窗后可继续浏览动作。</p>}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
