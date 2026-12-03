import { useMemo } from "react";
import { ArrowUpRight, ChevronDown, Dumbbell, Footprints, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CatalogState } from "@/hooks/use-catalog";
import { catalogURL, planURL, siteURL } from "@/lib/site-navigation";
import { planGoals, planLevels, planSplits } from "@/lib/training-plan-selection";
import type { PlanSelection } from "@/lib/training-plan-selection";
import { buildWeek, progressionStages, weekdays } from "@/lib/training-plans";
import type { PlanDay } from "@/lib/training-plans";
import { cn } from "@/lib/utils";

const dayIcon = { strength: Dumbbell, cardio: Footprints, rest: Moon };

function PlanSelect<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      <span className="relative">
        <select value={value} className="min-h-11 w-full appearance-none rounded-lg border border-border bg-background py-2 pr-8 pl-3 text-sm font-semibold"
          onChange={(event) => {
            const selected = options.find(({ id }) => id === event.currentTarget.value);
            if (selected) onChange(selected.id);
          }}>
          {options.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      </span>
    </label>
  );
}

function WeeklySchedule({ week, selection, catalog, onRetry, onSelectDay }: {
  week: PlanDay[];
  selection: PlanSelection;
  catalog: CatalogState;
  onRetry: () => void;
  onSelectDay: (day: number) => void;
}) {
  const selectedDay = selection.day ?? 0;
  const day = week[selectedDay];
  const entries = useMemo(() => new Map(catalog.status === "ready" ? catalog.exercises.map((entry) => [entry.id, entry]) : []), [catalog]);
  const targetMuscles = day.kind === "strength"
    ? [...new Set(day.exercises.map(({ id }) => entries.get(id)?.muscle).filter((muscle) => muscle && muscle !== "未标注"))]
    : [];
  const strengthDays = week.filter(({ kind }) => kind === "strength").length;
  const cardioDays = week.filter((entry) => entry.kind !== "rest" && entry.cardioMinutes).length;
  const restDays = week.filter(({ kind }) => kind === "rest").length;

  return (
    <section className="mt-8 tablet:mt-10" aria-labelledby="weekly-plan-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="weekly-plan-title" className="text-xl font-extrabold tablet:text-2xl">一周课表</h2>
        <p className="text-sm text-muted-foreground">{strengthDays} 天力量训练{cardioDays > 0 && ` · ${cardioDays} 次有氧`} · {restDays} 天恢复</p>
      </div>
      <div role="group" aria-label="选择训练日" className="mt-3 grid grid-cols-7 gap-1 tablet:gap-2">
        {week.map(({ kind, title }, index) => {
          const Icon = dayIcon[kind];
          return (
            <button key={weekdays[index]} type="button" aria-pressed={selectedDay === index} aria-controls="selected-training-day"
              aria-label={`${weekdays[index]} ${title}`} onClick={() => onSelectDay(index)}
              className={cn("grid min-w-0 justify-items-center gap-1 rounded-lg border border-border bg-surface px-0.5 py-2 text-xs font-semibold transition-colors hover:border-highlight tablet:min-h-[92px] tablet:content-start tablet:justify-items-start tablet:gap-1.5 tablet:px-3 tablet:py-3",
                "aria-pressed:border-selection-border aria-pressed:bg-selection aria-pressed:text-selection-foreground",
                kind === "rest" && "text-muted-foreground")}>
              <span className="flex items-center gap-1.5 tablet:text-sm"><Icon className="hidden size-4 tablet:block" aria-hidden="true" />{weekdays[index]}</span>
              <span className="text-[11px] tablet:hidden" aria-hidden="true">
                {kind === "strength" ? title.split(" · ", 1)[0] : kind === "cardio" ? "有氧" : "恢复"}
              </span>
              <span className="hidden text-left leading-tight tablet:block">{title}</span>
            </button>
          );
        })}
      </div>

      <section id="selected-training-day" className="mt-3 overflow-hidden rounded-tile border border-border bg-surface" aria-labelledby="selected-day-title">
        <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-border px-4 py-3.5 tablet:px-5">
          <h3 id="selected-day-title" className="text-lg font-extrabold tablet:text-xl">{weekdays[selectedDay]} · {day.title}</h3>
          {day.kind === "strength" && <p className="text-sm text-muted-foreground">{day.exercises.length} 个动作</p>}
          {targetMuscles.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-2 basis-full text-xs">
              <span className="font-medium text-muted-foreground">主要肌群</span>
              <ul aria-label="当日主要肌群" className="flex flex-wrap gap-1.5">
                {targetMuscles.map((muscle) => <li key={muscle} className="rounded-full bg-muted px-2 py-0.5 font-medium">{muscle}</li>)}
              </ul>
            </div>
          )}
        </header>
        {day.kind === "strength" && (
          <>
            {catalog.status === "loading" && <p className="px-4 py-6 text-sm text-muted-foreground" role="status">正在加载动作…</p>}
            {catalog.status === "error" && (
              <div className="flex flex-wrap items-center gap-3 px-4 py-5">
                <p role="status" className="text-sm text-muted-foreground">动作图鉴暂时无法加载。</p>
                <Button type="button" variant="surface" onClick={onRetry}>重新加载动作</Button>
              </div>
            )}
            {catalog.status === "ready" && (
              <ol aria-label="当天动作" className="divide-y divide-border">
                {day.exercises.map(({ id, sets, amount, restSeconds }) => {
                  const entry = entries.get(id);
                  return (
                    <li key={id}>
                      {entry ? (
                        <a data-route data-id={id} href={planURL(selection, id).href} aria-haspopup="dialog"
                          className="group grid min-w-0 grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 hover:bg-muted tablet:grid-cols-[3.5rem_minmax(0,1fr)_auto_auto] tablet:gap-4 tablet:px-5">
                          <span className="relative size-12 overflow-hidden rounded-lg bg-visual tablet:size-14" aria-hidden="true">
                            {entry.artwork && <img src={siteURL(entry.artwork).href} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-contain p-0.5" />}
                          </span>
                          <span className="grid min-w-0 gap-0.5">
                            <strong className="text-sm leading-snug tablet:text-base">{entry.name}</strong>
                            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                              <span>{entry.equipment}</span>
                              {entry.muscle && entry.muscle !== "未标注" && <span className="text-highlight">主练 {entry.muscle}</span>}
                            </span>
                            <span className="text-xs text-muted-foreground tablet:hidden">{sets} 组 × {amount} · 休 {restSeconds} 秒</span>
                          </span>
                          <span className="hidden text-right text-sm font-semibold tablet:block">
                            {sets} 组 × {amount}
                            <span className="block text-xs font-normal text-muted-foreground">组间休息 {restSeconds} 秒</span>
                          </span>
                          <ArrowUpRight className="size-4 text-highlight" aria-hidden="true" />
                        </a>
                      ) : <p className="px-4 py-4 text-sm text-muted-foreground">此动作暂时无法打开 · {sets} 组 × {amount}</p>}
                    </li>
                  );
                })}
              </ol>
            )}
          </>
        )}
        {day.kind !== "rest" && day.cardioMinutes && (
          <div className={cn("flex flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm tablet:px-5", day.kind === "strength" && "border-t border-border")}>
            <p><strong>{day.kind === "strength" ? "力量训练后" : "今天"}做 {day.cardioMinutes} 分钟有氧。</strong> 可选快走或骑车，保持能说完整句子的强度。</p>
            <a data-route className="shrink-0 font-semibold text-highlight hover:underline" href={catalogURL({ trainingType: "cardio" }).href}>查看有氧动作</a>
          </div>
        )}
        {day.kind === "rest" && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm tablet:px-5">
            <p className="text-muted-foreground">今天留给恢复。想活动时，可以轻松散步或做舒缓拉伸。</p>
            <a data-route className="shrink-0 font-semibold text-highlight hover:underline" href={catalogURL({ trainingType: "stretching" }).href}>查看拉伸动作</a>
          </div>
        )}
      </section>
    </section>
  );
}

export default function TrainingPlans({ selection, catalog, onSelect, onRetry }: {
  selection: PlanSelection;
  catalog: CatalogState;
  onSelect: (selection: PlanSelection) => void;
  onRetry: () => void;
}) {
  const goal = planGoals.find(({ id }) => id === selection.goal)!;
  const split = planSplits.find(({ id }) => id === selection.split)!;
  const week = buildWeek(selection);
  const exerciseLevel = selection.exerciseLevel ?? selection.level;

  return (
    <>
      <section aria-label="设置训练计划" className="mt-4 rounded-tile border border-border bg-surface p-4 tablet:mt-6 tablet:p-5">
        <div className="grid grid-cols-2 gap-3 tablet:grid-cols-3">
          <div className="col-span-2 tablet:col-span-1">
            <PlanSelect label="训练目标" options={planGoals} value={selection.goal} onChange={(goal) => onSelect({ ...selection, goal, exerciseLevel: undefined })} />
          </div>
          <PlanSelect label="训练水平" options={planLevels} value={selection.level} onChange={(level) => onSelect({ ...selection, level, exerciseLevel: undefined })} />
          <PlanSelect label="训练分化" options={planSplits} value={selection.split}
            onChange={(split) => onSelect({ ...selection, split, day: undefined, exerciseLevel: undefined })} />
        </div>
        <div className="mt-3 space-y-1 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
          <p>{goal.description} {split.description}</p>
          {selection.exerciseLevel && (
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span>沿用{planLevels.find(({ id }) => id === exerciseLevel)?.label}阶段的动作。</span>
              <a data-route className="font-semibold text-highlight underline" href={planURL({ ...selection, exerciseLevel: undefined }).href}>
                使用当前水平的动作
              </a>
            </p>
          )}
          {selection.level === "beginner" && ["five", "six"].includes(selection.split) && (
            <p className="text-selection-foreground">入门可先选三日全身，从容易恢复的重量和组数开始。</p>
          )}
        </div>
      </section>

      <WeeklySchedule week={week} selection={selection} catalog={catalog} onRetry={onRetry} onSelectDay={(day) => onSelect({ ...selection, day })} />

      <section className="mt-9 tablet:mt-12" id="training-progression" aria-labelledby="training-progression-title">
        <h2 id="training-progression-title" className="text-xl font-extrabold tablet:text-2xl">从入门到高手</h2>
        <p className="mt-1 text-sm text-muted-foreground">可以沿用同一分化、训练日和动作，通过逐步提高次数或重量实现渐进超负荷。</p>
        <div className="mt-3 grid gap-1.5 rounded-tile border border-border bg-surface p-4 text-sm leading-relaxed tablet:p-5">
          <h3 className="font-bold text-highlight">加重示例 · 同一动作做 3 组，每组 8–12 次</h3>
          <p>用 40 kg 从每组 8 次开始。连续两次都能做满每组 12 次且仍有余力，再加到 42.5 kg，从每组 8 次左右重来。</p>
          <p className="text-muted-foreground">自重动作可以先增加次数或保持时长，稳定达到上限后再选稍难的变式。</p>
        </div>
        <ol className="mt-3 divide-y divide-border overflow-hidden rounded-tile border border-border bg-surface">
          {progressionStages.map(({ level, title, window, action, ready }, index) => {
            const { label } = planLevels[index];
            return (
              <li key={level} className="grid gap-x-4 gap-y-2 p-4 tablet:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)_auto] tablet:items-start tablet:p-5">
                <div>
                  <h3 className="font-extrabold"><span className="text-highlight">{label}</span> · {title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{window}</p>
                </div>
                <div className="space-y-1 text-sm leading-relaxed text-muted-foreground">
                  <p>{action}</p>
                  <p><strong className="font-semibold text-foreground">检查点</strong> {ready}</p>
                </div>
                <Button asChild variant="surface" size="catalog" className="justify-self-start">
                  <a data-route href={planURL({ ...selection, level, exerciseLevel: exerciseLevel === level ? undefined : exerciseLevel }).href}>
                    查看{label}方案 <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
