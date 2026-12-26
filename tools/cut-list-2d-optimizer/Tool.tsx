import { useMemo, useState } from "preact/hooks";
import type { Lang } from "../types";
import { optimizeCutList, type PartSpec } from "./logic";

const COLORS = ["#0f766e", "#0284c7", "#4f46e5", "#d97706", "#db2777", "#16a34a"];

export function Tool({ lang }: { lang: Lang }) {
  const isId = lang === "id";
  const [sheetW, setSheetW] = useState(2440);
  const [sheetH, setSheetH] = useState(1220);
  const [kerf, setKerf] = useState(3);
  const [raw, setRaw] = useState("Door Panel,600,800,4\nShelf,800,350,4\nDrawer Front,400,200,6");

  const parts = useMemo<PartSpec[]>(() => {
    return raw.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
      const [label, w, h, qty] = line.split(",").map((s) => s.trim());
      return { label: label || "Part", w: Number(w) || 0, h: Number(h) || 0, qty: Number(qty) || 1 };
    });
  }, [raw]);

  const plan = useMemo(() => optimizeCutList(sheetW, sheetH, parts, kerf), [sheetW, sheetH, parts, kerf]);
  const firstSheet = plan.placed.filter((r) => r.sheet === 1);

  return (
    <div class="space-y-4 text-xs">
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <label class="block font-semibold">
          {isId ? "Lebar Lembaran (mm)" : "Sheet Width (mm)"}
          <input type="number" value={sheetW} onInput={(e) => setSheetW(Number((e.target as HTMLInputElement).value))} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
        </label>
        <label class="block font-semibold">
          {isId ? "Tinggi Lembaran (mm)" : "Sheet Height (mm)"}
          <input type="number" value={sheetH} onInput={(e) => setSheetH(Number((e.target as HTMLInputElement).value))} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
        </label>
        <label class="block font-semibold">
          {isId ? "Kerf Gergaji (mm)" : "Saw Kerf (mm)"}
          <input type="number" min={0} step="0.5" value={kerf} onInput={(e) => setKerf(Number((e.target as HTMLInputElement).value))} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
        </label>
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <div class="text-slate-500">{isId ? "Lembar Dipakai" : "Sheets Used"}</div>
            <div class="font-mono text-lg font-extrabold">{plan.sheetsUsed}</div>
          </div>
          <div class="text-right">
            <div class="text-slate-500">{isId ? "Efisiensi" : "Efficiency"}</div>
            <div class="font-mono text-lg font-extrabold text-teal-700 dark:text-teal-300">{plan.utilizationPct.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      <label class="block font-semibold">
        {isId ? "Daftar Potongan (Nama, Lebar, Tinggi, Jumlah)" : "Parts List (Label, Width, Height, Qty)"}
        <textarea rows={4} value={raw} onInput={(e) => setRaw((e.target as HTMLTextAreaElement).value)} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono" />
      </label>

      {plan.sheetsUsed > 0 && (
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-950">
          <div class="mb-2 font-bold text-slate-600 dark:text-slate-300">{isId ? "Pratinjau Lembar #1" : "Sheet #1 Layout Preview"}</div>
          <svg viewBox={`0 0 ${sheetW} ${sheetH}`} class="w-full max-h-72 border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 rounded">
            {firstSheet.map((r, i) => (
              <g key={i}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={COLORS[i % COLORS.length]} fill-opacity="0.82" stroke="#ffffff" stroke-width="6" />
                <text x={r.x + r.w / 2} y={r.y + r.h / 2} text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size={Math.max(36, Math.min(r.w, r.h) * 0.16)} font-family="monospace">
                  {r.label} ({r.w}×{r.h})
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
