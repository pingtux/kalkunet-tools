import { describe, expect, it } from "vitest";
import { restoreSensitiveText, scrubSensitiveText } from "./logic";

describe("log-config-anonymizer", () => {
  it("masks emails, IPv4, API keys, and restores them cleanly", () => {
    const input = "User dev@example.com on 198.51.100.5 used sk-abcdefghijklmnop1234";
    const { scrubbed, vault, count } = scrubSensitiveText(input);
    expect(count).toBe(3);
    expect(scrubbed).not.toContain("dev@example.com");
    expect(scrubbed).not.toContain("198.51.100.5");
    expect(restoreSensitiveText(scrubbed, vault)).toBe(input);
  });
});
