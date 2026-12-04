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

// 以安静站立作组间休息的基准，实际运动后恢复的消耗可能更高。
export const betweenSetRestMet = 1.3;
export const heavyResistanceLoadRatio = 0.8;

export function resistanceLoadRatio(load: number, oneRepMax: number) {
  if (![load, oneRepMax].every(Number.isFinite) || load <= 0 || oneRepMax < load) return undefined;
  return load / oneRepMax;
}

export function estimateEnergy(met: number, weight: number, minutes: number) {
  if (![met, weight, minutes].every((value) => Number.isFinite(value) && value > 0)) return undefined;
  return energyFromMetMinutes(met * minutes, weight, minutes);
}

export function estimateSegmentedEnergy(weight: number, segments: readonly { met?: number; minutes: number }[]) {
  if (!Number.isFinite(weight) || weight <= 0 || !segments.length) return undefined;
  let metMinutes = 0;
  let durationMinutes = 0;
  for (const { met, minutes } of segments) {
    if (met === undefined || !Number.isFinite(met) || met <= 0 || !Number.isFinite(minutes) || minutes <= 0) return undefined;
    metMinutes += met * minutes;
    durationMinutes += minutes;
  }
  return energyFromMetMinutes(metMinutes, weight, durationMinutes);
}

export function estimateSetEnergy(met: number, weight: number, sets: number, workSecondsPerSet: number, restSecondsPerSet: number) {
  if (![met, weight, workSecondsPerSet].every((value) => Number.isFinite(value) && value > 0)) return undefined;
  if (!Number.isSafeInteger(sets) || sets < 1 || !Number.isFinite(restSecondsPerSet) || restSecondsPerSet < 0) return undefined;

  const workMinutes = sets * workSecondsPerSet / 60;
  const restMinutes = (sets - 1) * restSecondsPerSet / 60;
  const energy = energyFromMetMinutes(met * workMinutes + betweenSetRestMet * restMinutes, weight, workMinutes + restMinutes);
  return energy && { ...energy, workMinutes, restMinutes };
}

function energyFromMetMinutes(metMinutes: number, weight: number, durationMinutes: number) {
  const resting = weight * (durationMinutes / 60);
  const total = weight * (metMinutes / 60);
  if (!Number.isFinite(total)) return undefined;
  return { total: Math.round(total), active: Math.round(Math.max(0, total - resting)) };
}
