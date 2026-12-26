import { useMemo, useState } from "preact/hooks";
import type { Lang } from "../types";
import { computeSubnet } from "./logic";

export function Tool({ lang }: { lang: Lang }) {
  const isId = lang === "id";
  const [ip, setIp] = useState("192.168.10.42");
  const [prefix, setPrefix] = useState(24);
  const res = useMemo(() => computeSubnet(ip, prefix), [ip, prefix]);

  return (
    <div class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label class="block text-xs font-semibold">
          {isId ? "Alamat IPv4" : "IPv4 Address"}
          <input
            type="text"
            value={ip}
            onInput={(e) => setIp((e.target as HTMLInputElement).value)}
            class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm"
          />
        </label>
        <label class="block text-xs font-semibold">
          {isId ? `Prefix CIDR (/${prefix})` : `CIDR Prefix (/${prefix})`}
          <div class="mt-1 flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="32"
              value={prefix}
              onInput={(e) => setPrefix(Number((e.target as HTMLInputElement).value))}
              class="flex-1 accent-teal-600"
            />
            <span class="w-12 text-center font-mono font-bold text-sm">/{prefix}</span>
          </div>
        </label>
      </div>

      {"error" in res ? (
        <div class="rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {res.error}
        </div>
      ) : (
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {[
            [isId ? "Notasi CIDR" : "CIDR Block", res.cidr],
            [isId ? "Alamat Network" : "Network Address", res.network],
            ["Broadcast", res.broadcast],
            ["Subnet Mask", res.mask],
            ["Wildcard Mask", res.wildcard],
            [isId ? "Host Pertama" : "First Usable Host", res.firstHost],
            [isId ? "Host Terakhir" : "Last Usable Host", res.lastHost],
            [isId ? "Host Dapat Dipakai" : "Usable Hosts", res.usableHosts.toLocaleString()],
          ].map(([k, v]) => (
            <div key={k} class="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-3.5 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">{k}</span>
              <span class="font-mono font-bold text-slate-900 dark:text-white">{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
