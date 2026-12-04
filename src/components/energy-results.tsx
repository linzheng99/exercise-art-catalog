import type { ReactNode } from "react";

type Estimate = { active: number; total: number };

function formatKcal(estimate?: number, upper?: number) {
  if (estimate === undefined) return "—";
  return upper !== undefined && upper !== estimate ? `约 ${estimate}–${upper} kcal` : `约 ${estimate} kcal`;
}

export function EnergyResults({ energy, upperEnergy, children }: {
  energy?: Estimate;
  upperEnergy?: Estimate;
  children?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 rounded-lg bg-muted p-3" role="status">
      <div><p className="text-xs text-muted-foreground">运动额外消耗</p><p className="text-lg font-bold text-highlight">{formatKcal(energy?.active, upperEnergy?.active)}</p></div>
      <div><p className="text-xs text-muted-foreground">总消耗（含静息）</p><p className="text-lg font-bold">{formatKcal(energy?.total, upperEnergy?.total)}</p></div>
      {children}
    </div>
  );
}
