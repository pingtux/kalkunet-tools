export interface SubnetResult {
  cidr: string;
  network: string;
  broadcast: string;
  mask: string;
  wildcard: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
}

export function ipToInt(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const oct = Number(p);
    if (oct < 0 || oct > 255) return null;
    n = (n * 256) + oct;
  }
  return n >>> 0;
}

export function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

export function computeSubnet(ipStr: string, prefix: number): SubnetResult | { error: string } {
  const ip = ipToInt(ipStr);
  if (ip === null) return { error: "Invalid IPv4 address" };
  const p = Math.round(prefix);
  if (!Number.isFinite(p) || p < 0 || p > 32) return { error: "Prefix must be between 0 and 32" };

  const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - p);
  const usableHosts = p === 32 ? 1 : p === 31 ? 2 : Math.max(0, totalAddresses - 2);
  const firstHost = p >= 31 ? network : (network + 1) >>> 0;
  const lastHost = p >= 31 ? broadcast : (broadcast - 1) >>> 0;

  return {
    cidr: `${intToIp(network)}/${p}`,
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    mask: intToIp(mask),
    wildcard: intToIp(wildcard),
    firstHost: intToIp(firstHost),
    lastHost: intToIp(lastHost),
    totalAddresses,
    usableHosts,
  };
}
