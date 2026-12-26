export interface FeeResult {
  gross: number;
  feeTotal: number;
  netReceived: number;
  effectiveFeePct: number;
  chargeToReceiveGross: number;
}

export function computePaymentFee(amount: number, pctFee: number, fixedFee: number): FeeResult {
  const gross = Math.max(0, amount);
  const pct = Math.max(0, Math.min(99, pctFee)) / 100;
  const fixed = Math.max(0, fixedFee);
  const feeTotal = gross * pct + (gross > 0 ? fixed : 0);
  const netReceived = Math.max(0, gross - feeTotal);
  const effectiveFeePct = gross > 0 ? (feeTotal / gross) * 100 : 0;
  const chargeToReceiveGross = gross > 0 ? (gross + fixed) / (1 - pct) : 0;
  return { gross, feeTotal, netReceived, effectiveFeePct, chargeToReceiveGross };
}
