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
});
