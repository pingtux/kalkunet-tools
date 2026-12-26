import { describe, expect, it } from "vitest";
import { optimizeCutList } from "./logic";

describe("cut-list-2d-optimizer", () => {
  it("packs multiple panels onto 1 standard 2440x1220 plywood sheet", () => {
    const plan = optimizeCutList(2440, 1220, [
      { label: "A", w: 600, h: 600, qty: 4 },
      { label: "B", w: 1200, h: 600, qty: 2 },
    ]);
    expect(plan.sheetsUsed).toBe(1);
    expect(plan.unfitted).toBe(0);
    expect(plan.utilizationPct).toBeGreaterThan(90);
  });

  it("accounts for saw-blade kerf between adjacent parts", () => {
    const parts = [{ label: "A", w: 500, h: 500, qty: 2 }];
    expect(optimizeCutList(1000, 500, parts, 0).sheetsUsed).toBe(1);
    expect(optimizeCutList(1000, 500, parts, 3).sheetsUsed).toBe(2);
    expect(optimizeCutList(1003, 500, parts, 3).sheetsUsed).toBe(1);
  });

  it("defaults kerf to 3mm", () => {
    const parts = [{ label: "A", w: 500, h: 500, qty: 2 }];
    expect(optimizeCutList(1000, 500, parts).sheetsUsed).toBe(2);
  });
});
