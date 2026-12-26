export interface FireInput {
  annualExpenses: number;
  currentPortfolio: number;
  annualSavings: number;
  expectedReturnPct: number;
  swrPct: number;
  yearsToTraditionalRetirement: number;
  /** Optional expected annual inflation in percent. Missing or below 0 counts as 0. */
  inflationPct?: number;
}

export interface FireResult {
  fireNumber: number;
  coastFireNumber: number;
  yearsToFire: number;
  alreadyCoastFire: boolean;
  /** The FIRE number's purchasing power in today's money once it is reached, after yearsToFire years of inflation. */
  realFireNumber: number;
}

export function computeFire(inp: FireInput): FireResult {
  const swr = Math.max(0.5, inp.swrPct) / 100;
  const r = Math.max(0, inp.expectedReturnPct) / 100;
  const fireNumber = Math.max(0, inp.annualExpenses) / swr;
  const coastFireNumber = fireNumber / Math.pow(1 + r, Math.max(0, inp.yearsToTraditionalRetirement));

  let bal = Math.max(0, inp.currentPortfolio);
  let years = 0;
  while (bal < fireNumber && years < 100) {
    bal = bal * (1 + r) + Math.max(0, inp.annualSavings);
    years++;
  }

  const inflation = Math.max(0, inp.inflationPct ?? 0) / 100;
  const realFireNumber = fireNumber / Math.pow(1 + inflation, years);

  return {
    fireNumber,
    coastFireNumber,
    yearsToFire: years,
    alreadyCoastFire: inp.currentPortfolio >= coastFireNumber,
    realFireNumber,
  };
}
