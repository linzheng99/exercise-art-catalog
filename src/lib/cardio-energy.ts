export type CardioEnergyModel = "treadmill-walk" | "treadmill-run" | "cycle-power" | "row-power";
export type TreadmillGait = "walk" | "run";

export const treadmillGaits = {
  walk: { label: "走路", minSpeed: 3, maxSpeed: 6, horizontal: 0.1, vertical: 1.8 },
  run: { label: "跑步", minSpeed: 8.1, maxSpeed: 20, horizontal: 0.2, vertical: 0.9 },
} as const;
export const treadmillMaxGrade = 15;
export const treadmillSource = "https://pmc.ncbi.nlm.nih.gov/articles/PMC7896743/";
export const treadmillRestingOxygen = 3.5;

export function treadmillFormula(gait: TreadmillGait) {
  const { horizontal, vertical } = treadmillGaits[gait];
  return `VO₂ = ${treadmillRestingOxygen} + ${horizontal} × S + ${vertical} × S × G`;
}

export function treadmillMet(gait: TreadmillGait, speed: number, grade: number) {
  const { minSpeed, maxSpeed, horizontal, vertical } = treadmillGaits[gait];
  if (!Number.isFinite(speed) || speed < minSpeed || speed > maxSpeed) return undefined;
  if (!Number.isFinite(grade) || grade < 0 || grade > treadmillMaxGrade) return undefined;

  const metersPerMinute = speed * 1000 / 60;
  const oxygen = treadmillRestingOxygen + horizontal * metersPerMinute + vertical * metersPerMinute * (grade / 100);
  return oxygen / treadmillRestingOxygen;
}

interface PowerBand {
  min: number;
  max?: number;
  label: string;
  met: number;
  code: string;
}

export const powerReferences = {
  "cycle-power": {
    name: "固定式单车",
    source: "https://pacompendium.com/bicycling/",
    bands: [
      { min: 25, max: 30, label: "25–30", met: 3.5, code: "01210" },
      { min: 50, max: 50, label: "50", met: 4, code: "01214" },
      { min: 60, max: 60, label: "60", met: 5, code: "01216" },
      { min: 70, max: 80, label: "70–80", met: 5.8, code: "01218" },
      { min: 90, max: 100, label: "90–100", met: 6, code: "01220" },
      { min: 101, max: 125, label: "101–125", met: 6.8, code: "01224" },
      { min: 126, max: 150, label: "126–150", met: 8, code: "01228" },
      { min: 151, max: 199, label: "151–199", met: 10.3, code: "01232" },
      { min: 200, max: 229, label: "200–229", met: 10.8, code: "01236" },
      { min: 230, max: 250, label: "230–250", met: 12.5, code: "01240" },
      { min: 270, max: 305, label: "270–305", met: 13.8, code: "01244" },
      { min: 326, label: "高于 325", met: 16.3, code: "01248" },
    ],
  },
  "row-power": {
    name: "划船机",
    source: "https://pacompendium.com/conditioning-exercise/",
    bands: [
      { min: 0, max: 99, label: "低于 100", met: 5, code: "02071" },
      { min: 100, max: 149, label: "100–149", met: 7.5, code: "02072" },
      { min: 150, max: 199, label: "150–199", met: 11, code: "02073" },
      { min: 200, label: "200 及以上", met: 14, code: "02074" },
    ],
  },
} satisfies Record<string, { name: string; source: string; bands: PowerBand[] }>;

export type PowerEnergyModel = keyof typeof powerReferences;

export function isPowerEnergyModel(model: CardioEnergyModel): model is PowerEnergyModel {
  return model === "cycle-power" || model === "row-power";
}

export function matchPowerBand(model: PowerEnergyModel, watts: number) {
  const bands: readonly PowerBand[] = powerReferences[model].bands;
  if (!Number.isFinite(watts) || watts <= 0 || watts < bands[0].min) return undefined;

  // 文献按整数瓦数分档。缺失的区间采用最近的档，等距时采用较低档。
  const rounded = Math.round(watts);
  const distance = (band: PowerBand) => Math.max(band.min - rounded, rounded - (band.max ?? Infinity), 0);
  const band = bands.reduce((closest, candidate) => distance(candidate) < distance(closest) ? candidate : closest);
  return { band, approximate: distance(band) > 0 };
}
