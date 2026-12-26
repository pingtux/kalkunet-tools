import { describe, expect, it } from "vitest";
import { computePaymentFee } from "./logic";

describe("payment-fee-margin-calculator", () => {
  it("computes Stripe fee and reverse gross accurately", () => {
    const r = computePaymentFee(100, 2.9, 0.3);
    expect(r.feeTotal).toBeCloseTo(3.2, 2);
    expect(r.netReceived).toBeCloseTo(96.8, 2);
    const reverse = computePaymentFee(r.chargeToReceiveGross, 2.9, 0.3);
    expect(reverse.netReceived).toBeCloseTo(100, 2);
  });
});
