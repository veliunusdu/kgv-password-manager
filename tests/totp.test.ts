import { describe, it, expect } from "vitest";
import { hotp } from "../src/security/totp";

describe("Day 8: HOTP test vectors", () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

  it("matches known HOTP outputs (RFC 4226)", () => {
    // These are standard expected HOTP values for counters 0..9 (6 digits)
    const expected = [
      "755224",
      "287082",
      "359152",
      "969429",
      "338314",
      "254676",
      "287922",
      "162583",
      "399871",
      "520489"
    ];

    for (let c = 0; c < expected.length; c++) {
      expect(hotp(secret, c)).toBe(expected[c]);
    }
  });
});
