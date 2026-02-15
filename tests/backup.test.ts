import { describe, it, expect } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { saveEnvelope, loadEnvelope } from "../src/vault/repo";
import { createVaultEnvelope } from "../src/vault/cryptoVault";

describe("Day 6: backups", () => {
  it("rotates backups on save", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "kgv-"));
    const p = path.join(dir, "vault.kgv");

    const env1 = await createVaultEnvelope({ password: "pw" });
    await saveEnvelope(p, env1, { backups: 3 });

    const env2 = await createVaultEnvelope({ password: "pw" });
    await saveEnvelope(p, env2, { backups: 3 });

    const bak1 = await fs.readFile(p + ".bak1", "utf8");
    expect(bak1.length).toBeGreaterThan(10);

    // bak1 should parse as a valid envelope
    const parsed = await loadEnvelope(p + ".bak1");
    expect(parsed.magic).toBe("KGV1");
  });
});
