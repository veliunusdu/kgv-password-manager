import { describe, it, expect } from "vitest";
import { generatePassword } from "../src/security/password";
import { estimateStrength } from "../src/security/strength";

describe("Day 7: password generator", () => {
  it("generates correct length", () => {
    const pw = generatePassword({ length: 20 });
    expect(pw.length).toBe(20);
  });

  it("respects charset selection", () => {
    const pw = generatePassword({
      length: 12,
      lowercase: true,
      uppercase: false,
      numbers: false,
      symbols: false
    });
    expect(/[A-Z]/.test(pw)).toBe(false);
  });
});

describe("Day 7: strength estimator", () => {
  it("detects weak password", () => {
    const r = estimateStrength("1234");
    expect(r.score).toBe(0);
  });

  it("detects strong password", () => {
    const r = estimateStrength("A9$kLm!2xZqP");
    expect(r.score).toBeGreaterThan(2);
  });
});
