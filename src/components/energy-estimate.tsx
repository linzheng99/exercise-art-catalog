import { useState } from "react";
import { EnergyFormulas } from "@/components/energy-formulas";
import { Input } from "@/components/ui/input";
import { estimateEnergy } from "@/lib/energy";
import type { EnergyEstimationBasis, EnergyProfile } from "@/lib/energy";
import { isValidEnergyInput, minEnergyInput, useEnergyStore } from "@/stores/energy-store";
import type { EnergyInput } from "@/stores/energy-store";

const field = "grid gap-1.5 text-sm";
const inputs = [
  { name: "weight", label: "体重（kg）" },
  { name: "duration", label: "活动时长（分钟）" },
] as const;

export function EnergyEstimate({ profiles, basis = "activity_match" }: {
  profiles: readonly EnergyProfile[];
  basis?: EnergyEstimationBasis;
}) {
  const [code, setCode] = useState("");
  const [drafts, setDrafts] = useState<Partial<Record<EnergyInput, string>>>({});
  const preferences = useEnergyStore();
  const profile = profiles.find((entry) => entry.code === code) ?? profiles[0];
  if (!profile) return null;
  const energy = drafts.weight === undefined && drafts.duration === undefined
    ? estimateEnergy(profile.met, Number(preferences.weight), Number(preferences.duration))
    : undefined;

  function changeInput(name: EnergyInput, value: string) {
    const valid = isValidEnergyInput(value);
    setDrafts((current) => ({ ...current, [name]: valid ? undefined : value }));
    if (valid) preferences.setInput(name, value);
  }

  return (
    <section className="grid min-w-0 gap-3.5 rounded-tile border border-border bg-surface p-4 tablet:p-5" aria-label="热量估算">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-lg font-bold">热量估算</h3>
        <span className="text-xs text-muted-foreground">{basis === "category_proxy" ? "同类活动估算" : "匹配的 MET 参考"}</span>
      </div>
      {profiles.length > 1 ? (
        <label className={field}>
          活动强度
          <select className="min-h-10 min-w-0 rounded-lg border border-border bg-background px-2" value={profile.code}
            onChange={(event) => setCode(event.currentTarget.value)}>
            {profiles.map((entry) => <option key={entry.code} value={entry.code}>{entry.label}</option>)}
          </select>
        </label>
      ) : <p className="text-sm text-muted-foreground">{profile.label}</p>}
      <div className="grid grid-cols-2 gap-2.5">
        {inputs.map(({ name, label }) => (
          <label key={name} className={field}>{label}
            <Input type="number" min={minEnergyInput} step="any" inputMode="decimal" value={drafts[name] ?? preferences[name]}
              onChange={(event) => changeInput(name, event.currentTarget.value)}
              onBlur={() => setDrafts((current) => ({ ...current, [name]: undefined }))} />
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5 rounded-lg bg-muted p-3" role="status">
        <div><p className="text-xs text-muted-foreground">总消耗</p><p className="text-lg font-bold text-highlight">{energy ? `约 ${energy.total} kcal` : "—"}</p></div>
        <div><p className="text-xs text-muted-foreground">活动消耗</p><p className="text-lg font-bold">{energy ? `约 ${energy.active} kcal` : "—"}</p></div>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        采用 19–59 岁成人的标准 MET，按实际活动分钟计算。修改体重或时长会更新此浏览器中所有动作和项目的默认值。
        {" "}<a href={profile.source} rel="noreferrer" className="text-highlight underline">{profile.met} MET · 来源 {profile.code}</a>
      </p>
      <details className="border-t border-border pt-2 text-xs leading-relaxed text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground">计算公式</summary>
        <div className="mt-2"><EnergyFormulas /></div>
      </details>
    </section>
  );
}
