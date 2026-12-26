# Contributing to KalkuNet Tools

Thanks for considering a contribution to KalkuNet! Whether you are fixing a calculation edge case, improving mobile layout, adding Indonesian/English labels, or building a brand-new client-side tool, your PR is welcome.

## Core Principles

1. **100% Client-Side & Private:** Tools must run entirely in the browser. Never send user files, text, or personal data to external servers.
2. **Zero Bloat:** Prefer native browser APIs (Canvas, WebCrypto, WebAudio, File API) and pure TypeScript before adding third-party packages.
3. **Bilingual (EN & ID):** Provide clear labels in both English (`en`) and Indonesian (`id`). If you only speak one language, write your best draft and we will polish the other during review.
4. **Pure Logic + Unit Tests:** Keep core math/parsing/transformations in `logic.ts` so they can be verified cleanly in `logic.test.ts`.

## Project Structure

```text
tools/
  <slug>/
    meta.ts         # Slug, category, EN/ID title & description, optional contributor handle
    logic.ts        # Pure TypeScript logic (zero DOM/network side effects)
    Tool.tsx        # Standalone Preact UI component (no site header/footer)
    logic.test.ts   # Vitest unit tests
  index.ts          # Central registry imported by the local sandbox
sandbox/            # Minimal local dev workbench (sidebar + EN/ID toggle)
scripts/            # CLI boilerplate generator (npm run new-tool)
```

## Step-by-Step Workflow

1. **Fork & Clone** the repository, then install dependencies:
   ```bash
   npm install
   npm run dev
   ```
2. **Scaffold a New Tool** (or edit an existing one in `tools/<slug>/`):
   ```bash
   npm run new-tool my-tool-slug -- --category=developer --contributor=@your-github-handle
   ```
3. **Register Your Tool** in `tools/index.ts`.
4. **Write Unit Tests** in `tools/<slug>/logic.test.ts` covering normal inputs and edge cases (empty input, zero values, malformed input).
5. **Verify Everything Locally:**
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```
6. **Open a Pull Request** using the PR template checklist.

## What Should NOT Be Submitted

- External analytics, tracking scripts, ads, or third-party CDN script tags.
- Secrets, `.env` files, API keys, or hardcoded server credentials.
- Tools that require a paid API key or backend upload to function.
