import { useRef, useState } from "react";
import { EnergyResults } from "@/components/energy-results";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isPowerEnergyModel, matchPowerBand, powerReferences, treadmillGaits, treadmillMaxGrade, treadmillMet, treadmillSource } from "@/lib/cardio-energy";
import type { CardioEnergyModel, PowerEnergyModel, TreadmillGait } from "@/lib/cardio-energy";
import { estimateEnergy, estimateSegmentedEnergy } from "@/lib/energy";
import { minEnergyInput } from "@/stores/energy-store";

const field = "grid min-w-0 gap-1.5 text-sm";
const note = "text-xs leading-relaxed text-muted-foreground";
const sourceLink = "w-fit text-xs text-highlight underline";

interface TreadmillSegment {
  id: number;
  gait: TreadmillGait;
  speed: string;
  grade: string;
  minutes: string;
}

function TreadmillEstimate({ gait, weight, initialDuration }: { gait: TreadmillGait; weight: number; initialDuration: string }) {
  const [segments, setSegments] = useState<TreadmillSegment[]>([{ id: 0, gait, speed: "", grade: "", minutes: initialDuration }]);
  const nextID = useRef(1);
  const readings = segments.map((segment) => ({
    met: treadmillMet(segment.gait, Number.parseFloat(segment.speed), Number.parseFloat(segment.grade)),
    minutes: Number.parseFloat(segment.minutes),
  }));
  const energy = estimateSegmentedEnergy(weight, readings);

  function updateSegment(id: number, values: Partial<Omit<TreadmillSegment, "id">>) {
    setSegments((current) => current.map((segment) => segment.id === id ? { ...segment, ...values } : segment));
  }

  function addSegment() {
    const id = nextID.current++;
    setSegments((current) => [...current, { id, gait: current.at(-1)?.gait ?? gait, speed: "", grade: "", minutes: "" }]);
  }

  return (
    <>
      <div className="grid gap-3">
        {segments.map((segment, index) => {
          const limits = treadmillGaits[segment.gait];
          const invalidReading = Boolean(segment.speed && segment.grade && readings[index].met === undefined);
          return (
            <fieldset key={segment.id} className="grid min-w-0 gap-2.5 rounded-lg border border-border px-3 pb-3">
              <legend className="px-1 text-sm font-semibold">第 {index + 1} 段</legend>
              <div className="grid grid-cols-2 gap-2.5">
                <label className={field}>运动方式
                  <select className="min-h-8 min-w-0 rounded-lg border border-input bg-background px-2" value={segment.gait}
                    onChange={(event) => updateSegment(segment.id, { gait: event.currentTarget.value === "run" ? "run" : "walk" })}>
                    <option value="walk">走路</option>
                    <option value="run">跑步</option>
                  </select>
                </label>
                <label className={field}>这段时长（分钟）
                  <Input type="number" min={minEnergyInput} step="any" inputMode="decimal" value={segment.minutes}
                    onChange={(event) => updateSegment(segment.id, { minutes: event.currentTarget.value })} />
                </label>
                <label className={field}>速度（km/h）
                  <Input type="number" min={limits.minSpeed} max={limits.maxSpeed} step="any" inputMode="decimal" value={segment.speed}
                    onChange={(event) => updateSegment(segment.id, { speed: event.currentTarget.value })} />
                </label>
                <label className={field}>坡度（%）
                  <Input type="number" min={0} max={treadmillMaxGrade} step="any" inputMode="decimal" value={segment.grade}
                    onChange={(event) => updateSegment(segment.id, { grade: event.currentTarget.value })} />
                </label>
              </div>
              <p className={note}>
                {limits.label}支持 {limits.minSpeed}–{limits.maxSpeed} km/h，坡度 0–{treadmillMaxGrade}%。{invalidReading && "当前读数超出范围，可改用快速估算。"}
              </p>
              {segments.length > 1 && (
                <Button type="button" variant="ghost" size="sm" className="justify-self-end" aria-label={`移除第 ${index + 1} 段`}
                  onClick={() => setSegments((current) => current.filter(({ id }) => id !== segment.id))}>移除</Button>
              )}
            </fieldset>
          );
        })}
        <Button type="button" variant="surface" size="sm" className="justify-self-start" onClick={addSegment}>添加一段</Button>
      </div>
      <EnergyResults energy={energy}>
        {!energy && <p className={`col-span-2 ${note}`}>填入体重和各段的时长、速度、坡度后即可估算。平坡请填 0%。</p>}
      </EnergyResults>
      <p className={note}>适用于不借力握扶手、速度和坡度较稳定的阶段。分段时长只用于本次估算。</p>
      <a href={treadmillSource} rel="noreferrer" className={sourceLink}>跑步机估算依据</a>
    </>
  );
}

function PowerEstimate({ model, weight, duration }: { model: PowerEnergyModel; weight: number; duration: number }) {
  const [watts, setWatts] = useState("");
  const reference = powerReferences[model];
  const match = matchPowerBand(model, Number.parseFloat(watts));
  const energy = match && estimateEnergy(match.band.met, weight, duration);

  return (
    <>
      <label className={field}>平均功率（W）
        <Input type="number" min={model === "cycle-power" ? 25 : minEnergyInput} step="any" inputMode="decimal" value={watts}
          onChange={(event) => setWatts(event.currentTarget.value)} />
      </label>
      <EnergyResults energy={energy}>
        {match && <p className={`col-span-2 ${note}`}>{match.approximate ? "按最近的参考功率档" : "参考功率档"}：{match.band.label} W</p>}
        {!match && <p className={`col-span-2 ${note}`}>{model === "cycle-power" ? "请输入 25 W 或以上的平均功率。" : "请输入大于 0 W 的平均功率。"}</p>}
      </EnergyResults>
      <p className={note}>用设备显示的平均功率，时长填实际运动的分钟数。</p>
      <a href={reference.source} rel="noreferrer" className={sourceLink}>{reference.name}估算依据</a>
    </>
  );
}

export function CardioEnergyEstimate({ model, weight, duration, initialDuration }: {
  model: CardioEnergyModel;
  weight: number;
  duration: number;
  initialDuration: string;
}) {
  return isPowerEnergyModel(model)
    ? <PowerEstimate model={model} weight={weight} duration={duration} />
    : <TreadmillEstimate gait={model === "treadmill-walk" ? "walk" : "run"} weight={weight} initialDuration={initialDuration} />;
}
