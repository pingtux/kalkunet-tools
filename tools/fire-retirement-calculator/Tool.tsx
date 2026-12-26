import { useMemo, useState } from "preact/hooks";
import type { Lang } from "../types";
import { computeFire } from "./logic";

export function Tool({ lang }: { lang: Lang }) {
  const isId = lang === "id";
  const [expenses, setExpenses] = useState(40000);
  const [portfolio, setPortfolio] = useState(80000);
  const [savings, setSavings] = useState(24000);
  const [ret, setRet] = useState(7);
  const [swr, setSwr] = useState(4);
  const [yearsTrad, setYearsTrad] = useState(25);
  const [inflation, setInflation] = useState(3);

  const res = useMemo(
    () => computeFire({ annualExpenses: expenses, currentPortfolio: portfolio, annualSavings: savings, expectedReturnPct: ret, swrPct: swr, yearsToTraditionalRetirement: yearsTrad, inflationPct: inflation }),
    [expenses, portfolio, savings, ret, swr, yearsTrad, inflation]
  );

  return (
    <div class="space-y-4 text-xs">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          [isId ? "Pengeluaran Tahunan" : "Annual Expenses", expenses, setExpenses],
          [isId ? "Portofolio Saat Ini" : "Current Portfolio", portfolio, setPortfolio],
          [isId ? "Tabungan / Tahun" : "Annual Savings", savings, setSavings],
          [isId ? "Imbal Hasil (%/thn)" : "Expected Return (%/yr)", ret, setRet],
          [isId ? "Safe Withdrawal (%)" : "Safe Withdrawal (%)", swr, setSwr],
          [isId ? "Sisa Tahun Pensiun" : "Years to Age 65", yearsTrad, setYearsTrad],
          [isId ? "Inflasi (%/thn)" : "Inflation (%/yr)", inflation, setInflation],
        ].map(([label, val, setter]) => (
          <label key={label as string} class="block font-semibold">
            {label as string}
            <input
              type="number"
              value={val as number}
              onInput={(e) => (setter as (n: number) => void)(Number((e.target as HTMLInputElement).value))}
              class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono"
            />
          </label>
        ))}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-900">
          <div class="text-slate-500">{isId ? "Target Dana FIRE" : "FIRE Number"}</div>
          <div class="mt-1 font-mono text-lg font-extrabold">{Math.round(res.fireNumber).toLocaleString()}</div>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-900">
          <div class="text-slate-500">{isId ? "Daya Beli Riil (Nilai Hari Ini)" : "In Today's Money"}</div>
          <div class="mt-1 font-mono text-lg font-extrabold">{Math.round(res.realFireNumber).toLocaleString()}</div>
          <div class="mt-1 text-[11px] text-slate-500">
            {isId ? `setelah ${res.yearsToFire} tahun inflasi` : `after ${res.yearsToFire} years of inflation`}
          </div>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-900">
          <div class="text-slate-500">Coast FIRE Target</div>
          <div class="mt-1 font-mono text-lg font-extrabold text-teal-700 dark:text-teal-300">{Math.round(res.coastFireNumber).toLocaleString()}</div>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-900">
          <div class="text-slate-500">{isId ? "Estimasi Waktu" : "Years to FIRE"}</div>
          <div class="mt-1 font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-400">{res.yearsToFire} {isId ? "tahun" : "years"}</div>
        </div>
      </div>
    </div>
  );
}
