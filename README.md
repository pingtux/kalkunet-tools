# KalkuNet Tools

[![CI](https://github.com/pingtux/kalkunet-tools/actions/workflows/ci.yml/badge.svg)](https://github.com/pingtux/kalkunet-tools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](./LICENSE)
[![Live Site](https://img.shields.io/badge/Live-kalkunet.com-0f766e.svg)](https://kalkunet.com)

**Fast. Free. Forever.**

This repository contains the open-source frontend tools and calculators that power [kalkunet.com](https://kalkunet.com). Every tool here runs **100% in your browser**, with no login, no paywalls, no watermarks, and no file uploads.

If you want to audit how a tool handles your files, fix an edge case, improve a formula, or ship a new tool to thousands of daily users, pull requests are welcome.

![KalkuNet Tools Preview](./assets/kalkunet-preview.png)

---

## Quick Start

```bash
git clone https://github.com/pingtux/kalkunet-tools.git
cd kalkunet-tools
npm install
npm run dev
```

Open the local sandbox URL printed by Vite to browse tools, switch between **EN / ID**, and test changes live.

Create a new tool scaffold in one command:

```bash
npm run new-tool my-new-tool -- --category=developer --contributor=@yourhandle
```

Run checks before opening a PR:

```bash
npm run typecheck
npm test
npm run build
```

---

## Architecture & Tech Stack

KalkuNet follows an **Open-Tools, Private-Ops** model:

- **Public (this repo):** Standalone UI components, pure client-side calculation/processing logic, unit tests, and a lightweight local dev sandbox. Anyone can inspect the code to verify that files never leave the browser.
- **Companion Core Engine:** Shared zero-dependency networking, math, and utility algorithms live in [pingtux/kalkunet-core](https://github.com/pingtux/kalkunet-core).
- **Private (ops repo):** Production site layout, SEO pages, edge routing, anti-abuse rules, and deployment scripts stay private to protect the site from scraping, mirroring, and abuse.

| Layer | Stack |
| :--- | :--- |
| **Frontend** | Preact, TypeScript, Vite, Tailwind CSS, Canvas/WebAudio, WebAssembly (ONNX / Tesseract) |
| **Testing & Tooling** | Vitest, TypeScript strict mode, GitHub Actions CI |
| **Backend & Infrastructure** | Ubuntu 24.04.4 LTS, Docker, Reverse Proxy / Edge CDN |

---

## Powered by a 10-Year-Old Mini PC

KalkuNet is built and hosted independently. Because nearly all computation happens inside the visitor's browser, a decade-old office Mini PC still carries our daily traffic without cloud bills.

![Dell OptiPlex 3050 Micro](./assets/optiplex-3050.jpg)

| Component | Spec |
| :--- | :--- |
| **Machine** | Dell OptiPlex 3050 Micro |
| **CPU** | Intel Core i5-6500T (4 cores, 35W TDP, ~34°C idle) |
| **Memory** | 16 GB (2× 8 GB Samsung DDR4 SODIMM @ 2133 MT/s, 2/2 slots full) |
| **Storage** | 256 GB SK Hynix BC501 NVMe SSD (PCIe x2, single drive, no RAID, ~61°C) |
| **OS & Runtime** | Ubuntu 24.04.4 LTS · Docker |

The setup works well for a lean static-first architecture, though it has real physical limits: both RAM slots are already full (2/2), the single 256 GB NVMe has no RAID redundancy and runs fairly warm (~61°C), disk room for self-hosted WebAssembly models is tight, and CPU headroom gets thin during heavy builds or sudden traffic spikes.

---

## Support the Next Server Upgrade

Every tool on KalkuNet is **100% free forever**, whether or not you ever donate.

If a tool here saved you time or helped you avoid a monthly subscription, voluntary support goes toward retiring the 10-year-old OptiPlex into a dedicated, long-term build and hosting node:

<!-- DONATION_PROGRESS:START -->
- **Target Machine:** Minisforum MS-02 Ultra (Intel Core Ultra 9 285HX, 192 GB DDR5 ECC RAM, 2 TB NVMe SSD)
- **Progress:** **$0 / $5,000** (`[--------------------] 0.0%`) (all-in: $3,899 unit + Indonesian import taxes, VAT, and customs clearance + shipping/insurance, platform fees, and a UPS backup unit)
- **Transparency:** Every donation is logged publicly in [DONATIONS.md](./DONATIONS.md) (0 recorded so far).
<!-- DONATION_PROGRESS:END -->

**Why this hardware?**
- **24/7 reliability:** ECC memory, 4-bay NVMe RAID redundancy, and Intel vPro remote management instead of a single warm NVMe drive.
- **Faster community CI & builds:** Self-hosted CI/CD runners for TypeScript, WebAssembly, and Rust builds on contributor pull requests.
- **Local open-source AI R&D:** Testing and quantizing lightweight open-source AI/WASM models locally so we can keep shipping new browser-side tools with zero cloud API bills.

### Ways to Support

- **International / Global (SociaBuzz):** https://sociabuzz.com/kalkunet/donate
- **Indonesia (Saweria: QRIS, GoPay, OVO, DANA, Bank):** https://saweria.co/kalkunet
- **Hardware / Direct Sponsorship:** If you are a developer, community, or brand interested in directly sponsoring the server unit or supporting components (such as NVMe drives or a UPS), please email [contact@kalkunet.com](mailto:contact@kalkunet.com) first so we can coordinate shipping and Indonesian customs clearance smoothly.

### Infrastructure Supporters

Every donation received (via SociaBuzz, Saweria, or hardware sponsorship) is logged publicly in [DONATIONS.md](./DONATIONS.md). Leave your name or `@github-handle` in your donation note to be credited below (or stay `Anonymous` if you prefer privacy; hardware sponsors may also include a logo and link):

<!-- SUPPORTERS_WALL:START -->
- *First spot is open. Every donation (named or Anonymous) is logged transparently in [DONATIONS.md](./DONATIONS.md).*
<!-- SUPPORTERS_WALL:END -->

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the folder layout, coding conventions, and PR checklist. All contributors are credited in each tool's `meta.ts` (`contributor: "@your-github-handle"`).

## Security & License

- To report a security issue privately, see [SECURITY.md](./SECURITY.md).
- Released under the [MIT License](./LICENSE).
