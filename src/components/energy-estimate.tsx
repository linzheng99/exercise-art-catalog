import { useState } from "react";
import { CardioEnergyEstimate } from "@/components/cardio-energy-estimate";
import { EnergyResults } from "@/components/energy-results";
import { Input } from "@/components/ui/input";
import { isPowerEnergyModel } from "@/lib/cardio-energy";
import type { CardioEnergyModel } from "@/lib/cardio-energy";
import type { ExerciseTrainingVolume } from "@/lib/catalog";
import { estimateEnergy, estimateSetEnergy, heavyResistanceLoadRatio, resistanceLoadRatio } from "@/lib/energy";
import type { EnergyEstimationBasis, EnergyProfile } from "@/lib/energy";
import { isValidEnergyInput, minEnergyInput, useEnergyStore } from "@/stores/energy-store";
import type { EnergyInput } from "@/stores/energy-store";

const field = "grid gap-1.5 text-sm";
const select = "min-h-10 min-w-0 rounded-lg border border-border bg-background px-2";
const inputs = [
  { name: "weight", label: "体重（kg）" },
  { name: "duration", label: "活动时长（分钟）" },
] as const;

function initialSets(timedSets: boolean, volume?: ExerciseTrainingVolume) {
  const sides = volume?.per_side ? 2 : 1;
  return {
    sets: String(volume?.sets[0] ?? 3),
    reps: String((volume?.kind === "reps" ? volume.amount[0] : 10) * sides),
    seconds: timedSets ? String(volume && volume.kind !== "reps" ? volume.amount[0] * sides : 30) : "3",
    rest: String(volume?.rest_seconds ?? 60),
    load: "",
    oneRepMax: "",
  };
}

const timeFormat = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 1 });
const percentFormat = new Intl.NumberFormat("zh-CN", { style: "percent", maximumFractionDigits: 1 });

function BenchPressStudy() {
  return (
    <div className="grid gap-2 rounded-lg bg-muted p-3 text-sm">
      <p className="font-semibold">一组史密斯机平板卧推至力竭</p>
      <p className="text-lg font-bold text-highlight">约 8–12 kcal</p>
      <p className="text-muted-foreground">13 名有训练经验的男性，负重为单次最大重量的 70%、80% 或 90%。区间为各负重条件平均值的范围，包含有氧、无氧和组后恢复消耗。</p>
      <p className="text-muted-foreground">80% 单次最大重量时，平均做 8 次，约 11.3 kcal。这是研究条件下的组均值，个人消耗随训练条件而变。</p>
      <a href="https://pubmed.ncbi.nlm.nih.gov/20703175/" rel="noreferrer" className="w-fit text-highlight underline">Scott 等，2011 · 卧推实验</a>
    </div>
  );
}

export function EnergyEstimate({ profiles, basis = "activity_match", resistance, showBenchPressStudy = false, model }: {
  profiles: readonly EnergyProfile[];
  basis?: EnergyEstimationBasis;
  resistance?: { timedSets: boolean; volume?: ExerciseTrainingVolume };
  showBenchPressStudy?: boolean;
  model?: CardioEnergyModel;
}) {
  const [code, setCode] = useState("");
  const [drafts, setDrafts] = useState<Partial<Record<EnergyInput, string>>>({});
  const [mode, setMode] = useState(showBenchPressStudy ? "study" : resistance ? "sets" : "time");
  const [openedDevice, setOpenedDevice] = useState(false);
  const [setInputs, setSetInputs] = useState(() => initialSets(resistance?.timedSets ?? false, resistance?.volume));
  const preferences = useEnergyStore();
  const study = mode === "study";
  const bySets = mode === "sets";
  const byDevice = mode === "device" && model !== undefined;
  const byTreadmill = byDevice && !isPowerEnergyModel(model);
  const timedSets = resistance?.timedSets;
  const load = setInputs.load === "" ? NaN : Number(setInputs.load);
  const oneRepMax = setInputs.oneRepMax === "" ? NaN : Number(setInputs.oneRepMax);
  const loadRatio = resistanceLoadRatio(load, oneRepMax);
  const regularResistance = profiles.find(({ code }) => code === "02054" || code === "02052");
  const vigorousResistance = profiles.find(({ code }) => code === "02050");
  const allowLoadEstimate = bySets && !timedSets && Boolean(regularResistance && vigorousResistance);
  const automatic = allowLoadEstimate && !code;
  const highLoad = loadRatio !== undefined && loadRatio >= heavyResistanceLoadRatio;
  const profile = (automatic ? (highLoad ? vigorousResistance : regularResistance) : profiles.find((entry) => entry.code === code)) ?? profiles[0];
  if (!profile) return null;

  const weight = drafts.weight === undefined ? Number(preferences.weight) : NaN;
  const sets = Number(setInputs.sets);
  const reps = Number(setInputs.reps);
  const seconds = Number(setInputs.seconds);
  const validReps = Number.isSafeInteger(reps) && reps > 0;
  const workSecondsPerSet = timedSets ? seconds : reps * seconds;
  const rest = Number.parseFloat(setInputs.rest);
  const validSetTime = (timedSets || validReps) && seconds >= minEnergyInput;
  const setEnergy = bySets && validSetTime
    ? estimateSetEnergy(profile.met, weight, sets, workSecondsPerSet, rest)
    : undefined;
  const rangeProfile = automatic && loadRatio === undefined ? vigorousResistance : undefined;
  const upperEnergy = rangeProfile && setEnergy
    ? estimateSetEnergy(rangeProfile.met, weight, sets, workSecondsPerSet, rest)
    : undefined;
  const duration = drafts.duration === undefined ? Number(preferences.duration) : NaN;
  const energy = bySets ? setEnergy : estimateEnergy(profile.met, weight, duration);
  const loadVolume = sets * reps * load;
  const showLoadVolume = bySets && !timedSets && Number.isSafeInteger(sets) && sets > 0 && validReps && load >= 0 && Number.isFinite(loadVolume);
  const setFields = [
    { name: "sets", label: "组数", min: 1, whole: true },
    ...(!timedSets ? [{ name: "reps", label: resistance?.volume?.per_side ? "每组次数（两侧合计）" : "每组次数", min: 1, whole: true }] as const : []),
    { name: "seconds", label: timedSets ? "每组动作时长（秒）" : "每次动作时长（秒）", min: minEnergyInput, whole: false },
    { name: "rest", label: "组间休息（秒）", min: 0, whole: false },
    ...(!timedSets ? [{ name: "load", label: "额外负重（kg，可选）", min: 0, whole: false }] as const : []),
    ...(automatic ? [{ name: "oneRepMax", label: "同动作单次最大重量（kg，可选）", min: minEnergyInput, whole: false }] as const : []),
  ] as const;

  function changeInput(name: EnergyInput, value: string) {
    const valid = isValidEnergyInput(value);
    setDrafts((current) => ({ ...current, [name]: valid ? undefined : value }));
    if (valid) preferences.setInput(name, value);
  }

  return (
    <section className="grid min-w-0 gap-3.5 rounded-tile border border-border bg-surface p-4 tablet:p-5" aria-label="热量估算">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-lg font-bold">热量估算</h3>
        {study && <span className="text-xs text-muted-foreground">研究参考</span>}
        {!study && !byDevice && basis === "category_proxy" && <span className="text-xs text-muted-foreground">同类活动估算</span>}
      </div>
      <div className="grid grid-cols-2 items-end gap-2.5">
        {(resistance || model) && (
          <label className={study || byDevice || profiles.length === 1 ? `${field} col-span-2` : field}>
            估算方式
            <select className={select} value={mode} onChange={(event) => {
              const next = event.currentTarget.value;
              if (next === "device") setOpenedDevice(true);
              setMode(next);
            }}>
              {showBenchPressStudy && <option value="study">卧推研究参考</option>}
              {resistance && <option value="sets">按训练组粗估</option>}
              <option value="time">{model ? "快速估算" : "按动作时长估算"}</option>
              {model && <option value="device">按设备数据估算</option>}
            </select>
          </label>
        )}
        {!study && !byDevice && (profiles.length > 1 ? (
          <label className={resistance || model ? field : `${field} col-span-2`}>
            活动强度
            <select className={select} value={automatic ? "" : profile.code} onChange={(event) => setCode(event.currentTarget.value)}>
              {allowLoadEstimate && <option value="">根据负重估算</option>}
              {profiles.map((entry) => <option key={entry.code} value={entry.code}>{entry.label}</option>)}
            </select>
          </label>
        ) : <p className={resistance ? "pb-2 text-sm text-muted-foreground" : "col-span-2 text-sm text-muted-foreground"}>{profile.label}</p>)}
      </div>
      {study ? <BenchPressStudy /> : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            {(bySets || byTreadmill ? inputs.slice(0, 1) : inputs).map(({ name, label }) => (
              <label key={name} className={field}>{label}
                <Input type="number" min={minEnergyInput} step="any" inputMode="decimal" value={drafts[name] ?? preferences[name]}
                  onChange={(event) => changeInput(name, event.currentTarget.value)}
                  onBlur={() => setDrafts((current) => ({ ...current, [name]: undefined }))} />
              </label>
            ))}
            {bySets && setFields.map(({ name, label, min, whole }) => (
              <label key={name} className={name === "oneRepMax" ? `${field} col-span-2` : field}>{label}
                <Input type="number" min={min} step={whole ? 1 : "any"} inputMode={whole ? "numeric" : "decimal"} value={setInputs[name]}
                  aria-invalid={name === "oneRepMax" && oneRepMax < load ? true : undefined}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    setSetInputs((current) => ({ ...current, [name]: value }));
                  }} />
              </label>
            ))}
          </div>
          {openedDevice && model && (
            <div className={byDevice ? "contents" : "hidden"}>
              <CardioEnergyEstimate model={model} weight={weight} duration={duration} initialDuration={preferences.duration} />
            </div>
          )}
          {!byDevice && (
            <>
              <EnergyResults energy={energy} upperEnergy={upperEnergy}>
                {setEnergy && <p className="col-span-2 text-xs text-muted-foreground">动作 {timeFormat.format(setEnergy.workMinutes)} 分钟 · 组间休息 {timeFormat.format(setEnergy.restMinutes)} 分钟</p>}
                {automatic && (loadRatio === undefined
                  ? <p className="col-span-2 text-xs text-muted-foreground">{oneRepMax < load
                    ? "单次最大重量应至少等于本次负重。"
                    : "填写本次负重和已知的同动作单次最大重量，可按相对负重选档。"}</p>
                  : <p className="col-span-2 text-xs text-muted-foreground">相对负重约 {percentFormat.format(loadRatio)} · {profile.label}</p>)}
                {showLoadVolume && <p className="col-span-2 text-xs text-muted-foreground">累计负重 {timeFormat.format(loadVolume)} kg</p>}
                {resistance && <p className="col-span-2 text-xs text-muted-foreground">以上为所填时段的粗估。短组的估算可能偏低，最后一组做完后的恢复未计入。</p>}
              </EnergyResults>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {bySets ? "体重会同步到其他动作和项目。" : "修改体重或时长会更新此浏览器中所有动作和项目的默认值。"}
                {bySets && "组间按安静站立粗估。"}
                {automatic && "可根据每组实际用力程度手动选择强度。"}
                {!bySets && resistance && "请填实际做动作的时间。"}
                {" "}<a href={profile.source} rel="noreferrer" className="text-highlight underline">估算依据</a>
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
