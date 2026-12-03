import { expect, it } from "vitest";
import { estimateEnergy, estimateSetEnergy } from "../../src/lib/energy";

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
