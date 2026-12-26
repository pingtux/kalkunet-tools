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

  const base = {
    annualExpenses: 40000,
    currentPortfolio: 100000,
    annualSavings: 30000,
    expectedReturnPct: 7,
    swrPct: 4,
    yearsToTraditionalRetirement: 25,
  };

  it("keeps the real FIRE number equal to the nominal one without inflation", () => {
    expect(computeFire(base).realFireNumber).toBeCloseTo(1000000, 6);
    expect(computeFire({ ...base, inflationPct: 0 }).realFireNumber).toBeCloseTo(1000000, 6);
  });

  it("deflates the FIRE number over the years to FIRE", () => {
    const r = computeFire({ ...base, inflationPct: 3 });
    expect(r.fireNumber).toBeCloseTo(1000000, 6);
    expect(r.realFireNumber).toBeCloseTo(1000000 / Math.pow(1.03, r.yearsToFire), 6);
    expect(r.realFireNumber).toBeLessThan(r.fireNumber);
  });

  it("does not deflate when the portfolio already reaches the FIRE number", () => {
    const r = computeFire({ ...base, currentPortfolio: 2000000, inflationPct: 3 });
    expect(r.yearsToFire).toBe(0);
    expect(r.realFireNumber).toBeCloseTo(r.fireNumber, 6);
  });

  it("treats negative inflation as zero", () => {
    expect(computeFire({ ...base, inflationPct: -5 }).realFireNumber).toBeCloseTo(1000000, 6);
  });
});
