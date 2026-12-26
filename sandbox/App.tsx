import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { CATEGORY_LABELS, TOOLS } from "../tools";
import type { Lang } from "../tools/types";

export function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [activeSlug, setActiveSlug] = useState(TOOLS[0]?.meta.slug ?? "");

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter(
      (t) =>
        t.meta.slug.includes(q) ||
        t.meta.title.en.toLowerCase().includes(q) ||
        t.meta.title.id.toLowerCase().includes(q) ||
        t.meta.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [query]);

  const current = TOOLS.find((t) => t.meta.slug === activeSlug) ?? TOOLS[0];
  const ActiveComp = current?.Component;

  return (
    <div class="min-h-screen flex flex-col">
      <header class="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
        <div class="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between gap-4">
          <div class="flex items-center gap-2.5">
            <span class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 font-mono text-sm font-black text-white">K</span>
            <span class="font-extrabold tracking-tight text-slate-900 dark:text-white">
              KalkuNet <span class="text-teal-700 dark:text-teal-400 font-semibold text-sm">Dev Sandbox</span>
            </span>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <span class="hidden sm:inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
              100% Client-Side
            </span>
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "id" : "en")}
              class="rounded-lg px-2.5 py-1.5 font-mono font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang.toUpperCase()} / {lang === "en" ? "ID" : "EN"}
            </button>
            <button
              type="button"
              onClick={toggleDark}
              class="rounded-lg px-2.5 py-1.5 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {dark ? "☀ Light" : "☾ Dark"}
            </button>
          </div>
        </div>
      </header>

      <div class="mx-auto w-full max-w-7xl flex-1 grid grid-cols-1 md:grid-cols-[270px_1fr] gap-6 px-4 py-6">
        <aside class="space-y-3">
          <input
            ref={searchRef}
            type="search"
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            placeholder={lang === "id" ? "Filter tools..." : "Filter tools..."}
            class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <nav class="space-y-1">
            {filtered.map((t) => {
              const active = t.meta.slug === current?.meta.slug;
              return (
                <button
                  key={t.meta.slug}
                  type="button"
                  onClick={() => setActiveSlug(t.meta.slug)}
                  class={`w-full text-left rounded-xl px-3 py-2.5 text-xs transition cursor-pointer ${
                    active
                      ? "bg-teal-700 text-white font-bold shadow-sm"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                  }`}
                >
                  <div class="truncate">{t.meta.title[lang]}</div>
                  <div class={`text-[10.5px] mt-0.5 ${active ? "text-teal-100" : "text-slate-400"}`}>
                    {CATEGORY_LABELS[t.meta.category][lang]}
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        <main class="min-w-0">
          {current && ActiveComp && (
            <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
              <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div class="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    {CATEGORY_LABELS[current.meta.category][lang]} · tools/{current.meta.slug}
                  </div>
                  <h1 class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {current.meta.title[lang]}
                  </h1>
                  <p class="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {current.meta.description[lang]}
                  </p>
                </div>
                {current.meta.contributor && (
                  <span class="rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                    {current.meta.contributor}
                  </span>
                )}
              </div>
              <ActiveComp lang={lang} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
