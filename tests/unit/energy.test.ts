import { expect, it } from "vitest";
import { estimateEnergy } from "../../src/lib/energy";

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
