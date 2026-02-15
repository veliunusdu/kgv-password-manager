import { describe, it, expect } from "vitest";
import { Session } from "../src/session/session";
import { createVaultEnvelope } from "../src/vault/cryptoVault";

describe("Day 5: Session auto-lock", () => {
  it("auto-locks after inactivity", async () => {
    const env = await createVaultEnvelope({ password: "pw" });
    const s = new Session(50); // 50ms

    await s.unlock("pw", env);
    expect(s.isUnlocked()).toBe(true);

    await new Promise(r => setTimeout(r, 80));
    expect(s.isUnlocked()).toBe(false);
  });
});
