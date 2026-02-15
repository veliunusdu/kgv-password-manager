import { describe, it, expect } from "vitest";
import { createVaultEnvelope, unlockVaultEnvelope } from "../src/vault/cryptoVault";

describe("Day 2: vault crypto", () => {
  it("creates and unlocks with correct password", async () => {
    const env = await createVaultEnvelope({
      password: "super strong master password",
      initialPlaintextVault: { schemaVersion: 1, entries: [{ id: "1", name: "GitHub" }] }
    });

    const pt = await unlockVaultEnvelope({
      password: "super strong master password",
      envelope: env
    });

    expect(pt.entries[0].name).toBe("GitHub");
  });

  it("fails with wrong password", async () => {
    const env = await createVaultEnvelope({
      password: "correct horse battery staple"
    });

    await expect(
      unlockVaultEnvelope({ password: "WRONG PASSWORD", envelope: env })
    ).rejects.toThrow();
  });

  it("detects ciphertext tampering", async () => {
    const env = await createVaultEnvelope({ password: "pw" });

    // flip 1 byte in ciphertext (base64 -> bytes -> flip -> base64)
    const raw = Buffer.from(env.ciphertext, "base64");
    raw[0] = raw[0] ^ 0xff;
    env.ciphertext = raw.toString("base64");

    await expect(
      unlockVaultEnvelope({ password: "pw", envelope: env })
    ).rejects.toThrow();
  });

  it("detects header tampering (AAD binding)", async () => {
    const env = await createVaultEnvelope({ password: "pw" });

    // attacker changes KDF params in header
    env.kdf.params.memKiB = env.kdf.params.memKiB + 1;

    await expect(
      unlockVaultEnvelope({ password: "pw", envelope: env })
    ).rejects.toThrow();
  });
});
