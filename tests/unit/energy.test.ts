import { expect, it } from "vitest";
import { matchPowerBand, treadmillMet } from "../../src/lib/cardio-energy";
import { estimateEnergy, estimateSegmentedEnergy, estimateSetEnergy } from "../../src/lib/energy";

it("estimates total and active energy from MET, body weight and minutes", () => {
  expect(estimateEnergy(5.8, 70, 30)).toEqual({ total: 203, active: 168 });
  expect(estimateEnergy(1, 70, 60)).toEqual({ total: 70, active: 0 });
});

it("keeps results empty until activity inputs are positive and finite", () => {
  expect(estimateEnergy(5.8, 0, 30)).toBeUndefined();
  expect(estimateEnergy(5.8, 70, -1)).toBeUndefined();
  expect(estimateEnergy(5.8, NaN, 30)).toBeUndefined();
  expect(estimateEnergy(5.8, 70, Infinity)).toBeUndefined();
});

it("counts rest only between sets and deducts resting energy across both segments", () => {
  expect(estimateSetEnergy(3.5, 75, 3, 48, 90)).toEqual({ total: 15, active: 9, workMinutes: 2.4, restMinutes: 3 });
  expect(estimateSetEnergy(3.5, 75, 1, 60, 90)).toEqual({ total: 4, active: 3, workMinutes: 1, restMinutes: 0 });
  expect(estimateSetEnergy(3.5, 75, 3, 60, 0)).toEqual({ total: 13, active: 9, workMinutes: 3, restMinutes: 0 });
});

it("rejects incomplete or invalid resistance training inputs", () => {
  expect(estimateSetEnergy(3.5, 75, 1.5, 48, 90)).toBeUndefined();
  expect(estimateSetEnergy(3.5, 75, 3, 0, 90)).toBeUndefined();
  expect(estimateSetEnergy(3.5, 75, 3, 48, -1)).toBeUndefined();
  expect(estimateSetEnergy(3.5, 75, 3, 48, NaN)).toBeUndefined();
});

it("uses speed, grade and gait for treadmill intervals and rounds their sum once", () => {
  const flat = treadmillMet("walk", 5, 0);
  const uphill = treadmillMet("walk", 5, 6);
  expect(estimateEnergy(flat!, 70, 30)).toEqual({ total: 118, active: 83 });
  expect(estimateEnergy(uphill!, 70, 30)).toEqual({ total: 208, active: 173 });
  expect(estimateEnergy(treadmillMet("walk", 5, 18)!, 70, 30)).toEqual({ total: 388, active: 353 });
  expect(estimateEnergy(treadmillMet("walk", 5, 18.5)!, 70, 30)).toEqual({ total: 396, active: 361 });
  const intervals = [{ met: uphill, minutes: 10 }, { met: treadmillMet("run", 9, 0), minutes: 10 }];
  expect(estimateSegmentedEnergy(70, intervals)).toEqual({ total: 181, active: 158 });
  expect(estimateSegmentedEnergy(70, [...intervals, { met: flat, minutes: NaN }])).toBeUndefined();
  expect(treadmillMet("walk", 5, NaN)).toBeUndefined();
  expect(treadmillMet("walk", 5, -1)).toBeUndefined();
  expect(treadmillMet("run", 7, 0)).toBeUndefined();
});

it("chooses power bands by device and reports gaps in the published references", () => {
  expect(matchPowerBand("cycle-power", 100)?.band.met).toBe(6);
  expect(matchPowerBand("row-power", 100)?.band.met).toBe(7.5);
  expect(matchPowerBand("row-power", 199.6)?.band.met).toBe(14);
  expect(matchPowerBand("cycle-power", 260)).toMatchObject({ band: { code: "01240" }, approximate: true });
  expect(matchPowerBand("cycle-power", 261)).toMatchObject({ band: { code: "01244" }, approximate: true });
  expect(matchPowerBand("cycle-power", 10)).toBeUndefined();
  expect(matchPowerBand("row-power", 0)).toBeUndefined();
});
