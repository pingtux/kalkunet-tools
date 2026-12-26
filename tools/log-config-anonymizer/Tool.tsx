import { useMemo, useState } from "preact/hooks";
import type { Lang } from "../types";
import { restoreSensitiveText, scrubSensitiveText } from "./logic";

const SAMPLE = `2026-12-26 ERROR auth failed for admin@acme.example from 203.0.113.42
OPENAI_API_KEY=sk-proj-1234567890abcdef12345678
Contact: +6281234567890`;

export function Tool({ lang }: { lang: Lang }) {
  const isId = lang === "id";
  const [raw, setRaw] = useState(SAMPLE);
  const [aiReply, setAiReply] = useState("");
  const { scrubbed, vault, count } = useMemo(() => scrubSensitiveText(raw), [raw]);
  const restored = useMemo(() => restoreSensitiveText(aiReply, vault), [aiReply, vault]);

  return (
    <div class="space-y-4 text-xs">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label class="block font-semibold">
          {isId ? "1. Teks / Log Asli (Sensitif)" : "1. Original Sensitive Text / Logs"}
          <textarea rows={6} value={raw} onInput={(e) => setRaw((e.target as HTMLTextAreaElement).value)} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono" />
        </label>
        <label class="block font-semibold">
          {isId ? `2. Aman Ditempel ke AI (${count} data disensor)` : `2. Safe to Paste into AI (${count} items masked)`}
          <textarea rows={6} readOnly value={scrubbed} class="mt-1 w-full rounded-xl border border-teal-300 dark:border-teal-800 bg-teal-50/40 dark:bg-teal-950/20 p-3 font-mono" />
        </label>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label class="block font-semibold">
          {isId ? "3. Tempel Balasan AI (berisi placeholder)" : "3. Paste AI Reply (with placeholders)"}
          <textarea rows={4} value={aiReply} placeholder={isId ? "Contoh: Cek firewall untuk [IPV4_1] dan hubungi [EMAIL_1]" : "e.g. Check firewall rules for [IPV4_1] and notify [EMAIL_1]"} onInput={(e) => setAiReply((e.target as HTMLTextAreaElement).value)} class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono" />
        </label>
        <label class="block font-semibold">
          {isId ? "4. Hasil Auto-Restore (Data Asli Kembali)" : "4. Auto-Restored Output"}
          <textarea rows={4} readOnly value={restored} class="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 font-mono" />
        </label>
      </div>
    </div>
  );
}
