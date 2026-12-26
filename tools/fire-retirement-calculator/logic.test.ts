import { describe, expect, it } from "vitest";
import { computeFire } from "./logic";

describe("fire-retirement-calculator", () => {
  it("calculates 25x rule at 4% SWR and finite years to FIRE", () => {
    const r = computeFire({
      annualExpenses: 40000,
      currentPortfolio: 100000,
      annualSavings: 30000,
      expectedReturnPct: 7,
      swrPct: 4,
      yearsToTraditionalRetirement: 25,
    });
    expect(r.fireNumber).toBeCloseTo(1000000, 0);
    expect(r.yearsToFire).toBeGreaterThan(10);
    expect(r.yearsToFire).toBeLessThan(20);
  });
});
