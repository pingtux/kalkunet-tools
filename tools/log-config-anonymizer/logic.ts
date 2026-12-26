export interface ScrubResult {
  scrubbed: string;
  vault: Record<string, string>;
  count: number;
}

const RULES: Array<{ tag: string; re: RegExp }> = [
  { tag: "API_KEY", re: /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,})\b/g },
  { tag: "EMAIL", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { tag: "IPV4", re: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g },
  { tag: "PHONE", re: /\b(?:\+62|08)\d{8,12}\b/g },
];

export function scrubSensitiveText(input: string): ScrubResult {
  const vault: Record<string, string> = {};
  const reverse = new Map<string, string>();
  const counters: Record<string, number> = {};
  let out = input;

  for (const { tag, re } of RULES) {
    out = out.replace(re, (match) => {
      const existing = reverse.get(match);
      if (existing) return existing;
      counters[tag] = (counters[tag] || 0) + 1;
      const token = `[${tag}_${counters[tag]}]`;
      reverse.set(match, token);
      vault[token] = match;
      return token;
    });
  }
  return { scrubbed: out, vault, count: Object.keys(vault).length };
}

export function restoreSensitiveText(aiReply: string, vault: Record<string, string>): string {
  let out = aiReply;
  for (const [token, original] of Object.entries(vault)) {
    out = out.split(token).join(original);
  }
  return out;
}
