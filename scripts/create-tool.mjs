#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Usage: npm run new-tool <kebab-case-slug> [--category=developer] [--contributor=@handle]");
  process.exit(1);
}

const getFlag = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const category = getFlag("category", "developer");
const contributor = getFlag("contributor", "@your-github-handle");
const title = slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const dir = path.resolve(process.cwd(), "tools", slug);

if (fs.existsSync(dir)) {
  console.error(`Error: tools/${slug} already exists.`);
  process.exit(1);
}

fs.mkdirSync(dir, { recursive: true });

fs.writeFileSync(
  path.join(dir, "meta.ts"),
  `import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "${slug}",
  category: "${category}",
  title: {
    en: "${title}",
    id: "${title}",
  },
  description: {
    en: "Describe what ${title} does 100% locally in the browser.",
    id: "Jelaskan fungsi ${title} yang berjalan 100% lokal di browser.",
  },
  tags: ["${slug.split("-")[0]}"],
  contributor: "${contributor}",
};
`
);

fs.writeFileSync(
  path.join(dir, "logic.ts"),
  `export function runTool(input: string): string {
  return input.trim();
}
`
);

fs.writeFileSync(
  path.join(dir, "Tool.tsx"),
  `import { useState } from "preact/hooks";
import type { Lang } from "../types";
import { runTool } from "./logic";

export function Tool({ lang }: { lang: Lang }) {
  const isId = lang === "id";
  const [input, setInput] = useState("");
  const output = runTool(input);

  return (
    <div class="space-y-3 text-xs">
      <label class="block font-semibold">
        {isId ? "Input" : "Input"}
        <textarea
          rows={4}
          value={input}
          onInput={(e) => setInput((e.target as HTMLTextAreaElement).value)}
          class="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono"
        />
      </label>
      <pre class="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono">
        {output || (isId ? "Hasil tampil di sini..." : "Output appears here...")}
      </pre>
    </div>
  );
}
`
);

fs.writeFileSync(
  path.join(dir, "logic.test.ts"),
  `import { describe, expect, it } from "vitest";
import { runTool } from "./logic";

describe("${slug}", () => {
  it("processes valid input cleanly", () => {
    expect(runTool("  hello  ")).toBe("hello");
  });
});
`
);

console.log(`Created tools/${slug}/{meta.ts,logic.ts,Tool.tsx,logic.test.ts}`);
console.log(`Next step: register it inside tools/index.ts and run: npm run dev`);
