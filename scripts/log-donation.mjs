#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const jsonPath = path.join(rootDir, "donations.json");
const ledgerPath = path.join(rootDir, "DONATIONS.md");
const readmePath = path.join(rootDir, "README.md");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const eq = token.indexOf("=");
    if (eq !== -1) {
      args[token.slice(2, eq)] = token.slice(eq + 1);
    } else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
      args[token.slice(2)] = argv[++i];
    } else {
      args[token.slice(2)] = true;
    }
  }
  return args;
}

function escapeMd(value) {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .trim();
}

function formatUsd(amount) {
  const num = Number(amount) || 0;
  return `$${num.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function makeProgressBar(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  const filled = Math.round(clamped / 5);
  return `[${"#".repeat(filled)}${"-".repeat(20 - filled)}] ${clamped.toFixed(1)}%`;
}

function generateLedgerMd(data) {
  const totalUsd = data.entries.reduce((sum, e) => sum + (Number(e.amountUsd) || 0), 0);
  const spentUsd = (data.expenses || []).reduce((sum, e) => sum + (Number(e.amountUsd) || 0), 0);
  const remainingUsd = Math.max(0, data.goalUsd - totalUsd);
  const pct = data.goalUsd > 0 ? (totalUsd / data.goalUsd) * 100 : 0;

  const entryRows =
    data.entries.length > 0
      ? data.entries
          .slice()
          .reverse()
          .map((e) => {
            const supporterCell = e.github
              ? `[${escapeMd(e.supporter || `@${e.github}`)}](https://github.com/${encodeURIComponent(e.github)})`
              : escapeMd(e.supporter || "Anonymous");
            return `| ${escapeMd(e.date)} | ${supporterCell} | ${escapeMd(e.platform)} | ${escapeMd(e.amountOriginal)} | ${formatUsd(e.amountUsd)} | ${escapeMd(e.note || "-")} |`;
          })
          .join("\n")
      : "| - | *No donations recorded yet* | - | - | $0 | Every donation received will be logged here transparently. |";

  const expenseRows =
    (data.expenses || []).length > 0
      ? data.expenses
          .slice()
          .reverse()
          .map(
            (x) =>
              `| ${escapeMd(x.date)} | ${escapeMd(x.item)} | ${formatUsd(x.amountUsd)} | ${escapeMd(x.note || "-")} |`
          )
          .join("\n")
      : "| - | *No funds spent yet* | $0 | Purchases will be logged here with hardware specs and receipts. |";

  return `# Public Donation & Transparency Ledger

Every tool on [kalkunet.com](https://kalkunet.com) is **100% free forever**. If you choose to support our server upgrade, **every single donation is recorded publicly in this ledger** so anyone can audit our funding progress.

## Transparency Policy

- **Every donation is logged:** All contributions from SociaBuzz, Saweria, and direct hardware sponsorships are recorded here with date, platform, and amount.
- **Privacy respected:** Supporters who include their name or \`@github-handle\` in the donation note are credited below and on the main [README](./README.md#infrastructure-supporters). Anyone who prefers not to share a name is listed as **Anonymous** so the total remains 100% accurate.
- **Public git history:** Every update to \`donations.json\` and \`DONATIONS.md\` is committed openly in this repository.

## Server Upgrade Fund Status

- **Target Hardware:** ${data.targetMachine}
- **Total Raised:** **${formatUsd(totalUsd)} / ${formatUsd(data.goalUsd)}** (\`${makeProgressBar(pct)}\`)
- **Total Supporters:** ${data.entries.length}
- **Remaining to Goal:** ${formatUsd(remainingUsd)}
- **Total Spent on Hardware:** ${formatUsd(spentUsd)}
- **Last Updated:** ${data.lastUpdated}

## Donations Log

| Date | Supporter | Platform | Amount | USD Equiv. | Note |
| :--- | :--- | :--- | :--- | ---: | :--- |
${entryRows}

## Hardware Expenses Log

| Date | Item | Cost (USD) | Notes |
| :--- | :--- | ---: | :--- |
${expenseRows}

---

### Ways to Support

- **International / Global (SociaBuzz):** https://sociabuzz.com/kalkunet/donate
- **Indonesia (Saweria: QRIS, GoPay, OVO, DANA, Bank):** https://saweria.co/kalkunet
- **Hardware / Direct Sponsorship:** Email [contact@kalkunet.com](mailto:contact@kalkunet.com) to coordinate direct unit/component sponsorship and Indonesian customs clearance.
`;
}

function replaceMarkerBlock(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing marker block: ${startMarker} ... ${endMarker}`);
  }
  const before = content.slice(0, startIdx + startMarker.length);
  const after = content.slice(endIdx);
  return `${before}\n${replacement}\n${after}`;
}

function syncReadme(data) {
  const totalUsd = data.entries.reduce((sum, e) => sum + (Number(e.amountUsd) || 0), 0);
  const pct = data.goalUsd > 0 ? (totalUsd / data.goalUsd) * 100 : 0;

  const progressBlock = `- **Target Machine:** ${data.targetMachine}
- **Progress:** **${formatUsd(totalUsd)} / ${formatUsd(data.goalUsd)}** (\`${makeProgressBar(pct)}\`) (all-in: $3,899 unit + Indonesian import taxes, VAT, and customs clearance + shipping/insurance, platform fees, and a UPS backup unit)
- **Transparency:** Every donation is logged publicly in [DONATIONS.md](./DONATIONS.md) (${data.entries.length} recorded so far).`;

  const githubHandles = [];
  const seen = new Set();
  for (const e of data.entries) {
    if (e.github && !seen.has(e.github.toLowerCase())) {
      seen.add(e.github.toLowerCase());
      githubHandles.push(e.github);
    }
  }

  let supportersBlock;
  if (data.entries.length === 0) {
    supportersBlock = `- *First spot is open. Every donation (named or Anonymous) is logged transparently in [DONATIONS.md](./DONATIONS.md).*`;
  } else {
    const avatarHtml =
      githubHandles.length > 0
        ? githubHandles
            .map(
              (u) =>
                `<a href="https://github.com/${encodeURIComponent(u)}" title="@${escapeMd(u)}"><img src="https://github.com/${encodeURIComponent(u)}.png?size=48" width="48" height="48" alt="@${escapeMd(u)}" /></a>`
            )
            .join(" ") + "\n\n"
        : "";

    const recentRows = data.entries
      .slice(-10)
      .reverse()
      .map((e) => {
        const who = e.github
          ? `[@${escapeMd(e.github)}](https://github.com/${encodeURIComponent(e.github)})`
          : escapeMd(e.supporter || "Anonymous");
        return `| ${escapeMd(e.date)} | ${who} | ${escapeMd(e.platform)} | ${escapeMd(e.amountOriginal)} (${formatUsd(e.amountUsd)}) |`;
      })
      .join("\n");

    supportersBlock = `${avatarHtml}| Date | Supporter | Platform | Amount |
| :--- | :--- | :--- | :--- |
${recentRows}

See the full public ledger in [DONATIONS.md](./DONATIONS.md).`;
  }

  let readme = fs.readFileSync(readmePath, "utf8");
  readme = replaceMarkerBlock(
    readme,
    "<!-- DONATION_PROGRESS:START -->",
    "<!-- DONATION_PROGRESS:END -->",
    progressBlock
  );
  readme = replaceMarkerBlock(
    readme,
    "<!-- SUPPORTERS_WALL:START -->",
    "<!-- SUPPORTERS_WALL:END -->",
    supportersBlock
  );
  fs.writeFileSync(readmePath, readme, "utf8");
}

const args = parseArgs(process.argv.slice(2));
const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

if (!args.sync) {
  if (!args.platform || !args.amount || args.usd === undefined) {
    console.error(
      'Usage:\n  npm run log-donation -- --platform="Saweria" --amount="Rp 100.000" --usd=6 [--supporter="Budi"] [--github="budi"] [--note="Keep it up"]\n  npm run log-donation -- --sync'
    );
    process.exit(1);
  }
  const usdNum = Number(args.usd);
  if (!Number.isFinite(usdNum) || usdNum < 0) {
    console.error("Invalid --usd value.");
    process.exit(1);
  }
  const today = args.date || new Date().toISOString().slice(0, 10);
  const githubClean = args.github ? String(args.github).replace(/^@/, "").trim() : undefined;
  const entry = {
    date: today,
    supporter: args.supporter ? String(args.supporter).trim() : githubClean ? `@${githubClean}` : "Anonymous",
    ...(githubClean ? { github: githubClean } : {}),
    platform: String(args.platform).trim(),
    amountOriginal: String(args.amount).trim(),
    amountUsd: usdNum,
    ...(args.note ? { note: String(args.note).trim() } : {}),
  };
  data.entries.push(entry);
  data.lastUpdated = today;
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`Logged donation: ${entry.supporter} (${entry.amountOriginal} / ${formatUsd(entry.amountUsd)}) via ${entry.platform}`);
}

fs.writeFileSync(ledgerPath, generateLedgerMd(data), "utf8");
syncReadme(data);
console.log("Updated DONATIONS.md and README.md.");
