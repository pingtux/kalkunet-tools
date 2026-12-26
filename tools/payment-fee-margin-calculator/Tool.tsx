import { useMemo, useState } from "preact/hooks";
import type { Lang } from "../types";
import { computePaymentFee } from "./logic";

const PRESETS = [
  { name: "Stripe US", pct: 2.9, fixed: 0.3 },
  { name: "PayPal Intl", pct: 4.4, fixed: 0.3 },
  { name: "Upwork", pct: 10.0, fixed: 0 },
  { name: "Shopee / Tokopedia", pct: 6.5, fixed: 0 },
];

export function Tool({ lang }: { lang: Lang }) {
  const isId = lang === "id";
  const [amount, setAmount] = useState(1000);
  const [pct, setPct] = useState(2.9);
  const [fixed, setFixed] = useState(0.3);
  const res = useMemo(() => computePaymentFee(amount, pct, fixed), [amount, pct, fixed]);

  return (
    <div class="space-y-4 text-xs">
      <div class="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button key={p.name} type="button" onClick={() => { setPct(p.pct); setFixed(p.fixed); }} class="rounded-full border border-slate-300 dark:border-slate-700 px-3 py-1 font-semibold hover:border-teal-500 cursor-pointer">
            {p.name} ({p.pct}%{p.fixed ? ` + ${p.fixed}` : ""})
          </button>
        ))}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label class="block font-semibold">
          {isId ? "Nominal Tagihan" : "Invoice Amount"}
          <input type="number" min="0" value={amount} onInput={(e) => setAmount(Number((e.target as HTMLInputElement).value))} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
        </label>
        <label class="block font-semibold">
          {isId ? "Potongan (%)" : "Percentage Fee (%)"}
          <input type="number" step="0.1" min="0" max="99" value={pct} onInput={(e) => setPct(Number((e.target as HTMLInputElement).value))} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
        </label>
        <label class="block font-semibold">
          {isId ? "Biaya Tetap" : "Fixed Fee"}
          <input type="number" step="0.05" min="0" value={fixed} onInput={(e) => setFixed(Number((e.target as HTMLInputElement).value))} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-900">
          <div class="text-slate-500">{isId ? "Total Potongan" : "Total Fee"}</div>
          <div class="mt-1 font-mono text-lg font-extrabold text-rose-600">{res.feeTotal.toFixed(2)} ({res.effectiveFeePct.toFixed(2)}%)</div>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-900">
          <div class="text-slate-500">{isId ? "Terima Bersih" : "Net Received"}</div>
          <div class="mt-1 font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-400">{res.netReceived.toFixed(2)}</div>
        </div>
        <div class="rounded-xl border border-teal-200 dark:border-teal-800 p-3.5 bg-teal-50/50 dark:bg-teal-950/30">
          <div class="text-teal-800 dark:text-teal-300">{isId ? "Tagih Segini Agar Terima Utuh" : "Charge This to Keep Full Amount"}</div>
          <div class="mt-1 font-mono text-lg font-extrabold text-teal-800 dark:text-teal-200">{res.chargeToReceiveGross.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
}
