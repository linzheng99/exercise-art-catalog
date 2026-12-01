export interface EnergyProfile {
  label: string;
  met: number;
  code: string;
  source: string;
}

export type EnergyEstimationBasis = "activity_match" | "category_proxy";

export interface Activity extends EnergyProfile {
  id: string;
  category: string;
}

export function estimateEnergy(met: number, weight: number, minutes: number) {
  if (![met, weight, minutes].every((value) => Number.isFinite(value) && value > 0)) return undefined;
  const resting = weight * (minutes / 60);
  const total = met * resting;
  if (!Number.isFinite(total)) return undefined;
  return { total: Math.round(total), active: Math.round(Math.max(0, total - resting)) };
}
