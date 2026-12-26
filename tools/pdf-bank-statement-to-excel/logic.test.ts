import { describe, expect, it } from "vitest";
import { parseAmount, parseBankStatementText } from "./logic";

describe("pdf-bank-statement-to-excel", () => {
  it("parses both Indonesian and US currency formats", () => {
    expect(parseAmount("1.250.000,50")).toBeCloseTo(1250000.5, 2);
    expect(parseAmount("$3,250.75")).toBeCloseTo(3250.75, 2);
    expect(parseAmount("-184.50")).toBeCloseTo(-184.5, 2);
  });

  it("extracts debit, credit, and balance rows", () => {
    const rows = parseBankStatementText("02/12/2026 TRF MASUK CLIENT 8.500.000,00 CR 23.900.000,00\n04/12/2026 BAYAR PLN 1.200.000,00 DB 22.700.000,00");
    expect(rows).toHaveLength(2);
    expect(rows[0].credit).toBe(8500000);
    expect(rows[1].debit).toBe(1200000);
    expect(rows[1].balance).toBe(22700000);
  });
});
