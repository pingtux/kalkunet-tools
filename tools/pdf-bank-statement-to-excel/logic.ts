export interface TxRow {
  date: string;
  description: string;
  debit: number;
  credit: number;
  balance: number | null;
}

export function parseAmount(raw: string): number {
  const s = raw.replace(/\b(?:DB|CR|DR)\b/gi, "").replace(/[Rp$€£\s]/gi, "").trim();
  const neg = s.startsWith("-") || (s.startsWith("(") && s.endsWith(")"));
  const clean = s.replace(/[()+-]/g, "");
  let normalized = clean;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(clean)) {
    normalized = clean.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+,\d{2}$/.test(clean)) {
    normalized = clean.replace(",", ".");
  } else {
    normalized = clean.replace(/,/g, "");
  }
  const n = Number(normalized);
  if (!Number.isFinite(n)) return 0;
  return neg ? -n : n;
}

export function parseBankStatementText(raw: string): TxRow[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
  const dateRe = /^(\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|\d{4}-\d{2}-\d{2})\s+(.*)$/;
  const amtRe = /[+-]?(?:Rp\s?|[$€£])?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})(?:\s*(?:DB|CR|DR))?|[+-]?(?:Rp\s?|[$€£])?\d+(?:[.,]\d{2})?(?:\s*(?:DB|CR|DR))?/gi;
  const rows: TxRow[] = [];

  for (const line of lines) {
    const m = line.match(dateRe);
    if (!m) continue;
    const date = m[1];
    const rest = m[2];
    const matches = Array.from(rest.matchAll(amtRe))
      .map((x) => ({ raw: x[0].trim(), index: x.index ?? 0 }))
      .filter((x) => /\d/.test(x.raw) && x.raw.replace(/\D/g, "").length >= 2);
    if (!matches.length) continue;

    const desc = rest.slice(0, matches[0].index).replace(/\s+/g, " ").trim() || rest.replace(amtRe, "").trim();
    let debit = 0;
    let credit = 0;
    let balance: number | null = null;

    if (matches.length >= 3) {
      debit = Math.abs(parseAmount(matches[matches.length - 3].raw));
      credit = Math.abs(parseAmount(matches[matches.length - 2].raw));
      balance = parseAmount(matches[matches.length - 1].raw);
    } else if (matches.length === 2) {
      const tok = matches[0].raw;
      const val = parseAmount(tok);
      const isDb = /\b(?:DB|DR)\b/i.test(tok) || val < 0 || /\b(?:BAYAR|ADMIN|FEE|DEBIT|QRIS|BIAYA)\b/i.test(desc);
      const isCr = /\bCR\b/i.test(tok) || tok.startsWith("+") || /\b(?:MASUK|SETORAN|PAYOUT|CREDIT)\b/i.test(desc);
      if (isCr && !/\b(?:DB|DR)\b/i.test(tok) && val >= 0) credit = Math.abs(val);
      else if (isDb) debit = Math.abs(val);
      else credit = Math.abs(val);
      balance = parseAmount(matches[1].raw);
    } else {
      const tok = matches[0].raw;
      const val = parseAmount(tok);
      if (/\b(?:DB|DR)\b/i.test(tok) || val < 0) debit = Math.abs(val);
      else credit = Math.abs(val);
    }
    rows.push({ date, description: desc, debit, credit, balance });
  }
  return rows;
}
