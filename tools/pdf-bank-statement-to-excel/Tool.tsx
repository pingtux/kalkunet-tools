import { useMemo, useState } from "preact/hooks";
import type { Lang } from "../types";
import { parseBankStatementText } from "./logic";

const SAMPLE_EN = `2026-12-01 OPENING BALANCE 0.00 0.00 12,400.00
2026-12-02 STRIPE PAYOUT INV-88 +3,250.00 15,650.00
2026-12-04 CLOUD SERVER FEE -184.50 15,465.50
2026-12-12 CLIENT WIRE TRANSFER +4,800.00 20,265.50`;

export function Tool({ lang }: { lang: Lang }) {
  const isId = lang === "id";
  const [raw, setRaw] = useState(SAMPLE_EN);
  const rows = useMemo(() => parseBankStatementText(raw), [raw]);

  const downloadCsv = () => {
    const header = isId ? "Tanggal,Keterangan,Debit,Kredit,Saldo" : "Date,Description,Debit,Credit,Balance";
    const body = rows.map((r) => [r.date, `"${r.description.replace(/"/g, '""')}"`, r.debit, r.credit, r.balance ?? ""].join(","));
    const blob = new Blob(["\uFEFF" + [header, ...body].join("\n")], { type: "text/csv;charset=utf-8" });
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = "bank-statement.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <div class="space-y-4 text-xs">
      <div class="flex items-center justify-between gap-2">
        <span class="font-semibold text-slate-600 dark:text-slate-300">
          {rows.length} {isId ? "baris transaksi terdeteksi" : "transactions parsed"}
        </span>
        <button type="button" onClick={downloadCsv} disabled={!rows.length} class="rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2 font-bold text-white disabled:opacity-40 cursor-pointer">
          {isId ? "Unduh .CSV" : "Download .CSV"}
        </button>
      </div>
      <textarea rows={5} value={raw} onInput={(e) => setRaw((e.target as HTMLTextAreaElement).value)} class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono" />
      <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table class="w-full text-left">
          <thead class="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th class="px-3 py-2">{isId ? "Tanggal" : "Date"}</th>
              <th class="px-3 py-2">{isId ? "Keterangan" : "Description"}</th>
              <th class="px-3 py-2 text-right">Debit</th>
              <th class="px-3 py-2 text-right">{isId ? "Kredit" : "Credit"}</th>
              <th class="px-3 py-2 text-right">{isId ? "Saldo" : "Balance"}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
            {rows.map((r, i) => (
              <tr key={i}>
                <td class="px-3 py-2">{r.date}</td>
                <td class="px-3 py-2 font-sans">{r.description}</td>
                <td class="px-3 py-2 text-right text-rose-600">{r.debit ? r.debit.toFixed(2) : "-"}</td>
                <td class="px-3 py-2 text-right text-emerald-700">{r.credit ? r.credit.toFixed(2) : "-"}</td>
                <td class="px-3 py-2 text-right font-semibold">{r.balance !== null ? r.balance.toFixed(2) : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
