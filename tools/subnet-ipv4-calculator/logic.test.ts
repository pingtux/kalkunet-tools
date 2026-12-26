import { describe, expect, it } from "vitest";
import { computeSubnet } from "./logic";

describe("subnet-ipv4-calculator", () => {
  it("computes standard /24 network accurately", () => {
    const r = computeSubnet("192.168.10.42", 24);
    expect("error" in r).toBe(false);
    if (!("error" in r)) {
      expect(r.network).toBe("192.168.10.0");
      expect(r.broadcast).toBe("192.168.10.255");
      expect(r.mask).toBe("255.255.255.0");
      expect(r.usableHosts).toBe(254);
    }
  });

  it("handles /31 point-to-point and /32 host routes", () => {
    const p31 = computeSubnet("10.0.0.1", 31);
    const p32 = computeSubnet("10.0.0.1", 32);
    expect("error" in p31 ? 0 : p31.usableHosts).toBe(2);
    expect("error" in p32 ? 0 : p32.usableHosts).toBe(1);
  });

  it("rejects malformed IPv4", () => {
    expect("error" in computeSubnet("999.1.1.1", 24)).toBe(true);
  });
});
