import { describe, it, expect } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { createVaultEnvelope, unlockVaultEnvelope, saveVaultEnvelope } from "../src/vault/cryptoVault";
import { saveEnvelope, loadEnvelope } from "../src/vault/repo";
import { exportVault, importVault } from "../src/vault/transfer";
import { VaultStore } from "../src/vault/store";

describe("Day 6: import/export", () => {
  it("exports and imports encrypted vault (ciphertext only)", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "kgv-"));
    const a = path.join(dir, "a.kgv");
    const b = path.join(dir, "b.kgv");
    const c = path.join(dir, "c.kgv");

    const password = "pw";
    let env = await createVaultEnvelope({ password });
    await saveEnvelope(a, env);

    // add one entry and save
    const plain = await unlockVaultEnvelope({ password, envelope: env });
    const store = new VaultStore(plain);
    store.add({ name: "GitHub" });

    env = await saveVaultEnvelope({ password, previousEnvelope: env, newPlainVault: store.export() });
    await saveEnvelope(a, env);

    // export to b
    await exportVault({ fromPath: a, toPath: b });

    // import b into c
    await importVault({ fromPath: b, toPath: c });

    const envC = await loadEnvelope(c);
    const plainC = await unlockVaultEnvelope({ password, envelope: envC });
    expect(plainC.entries.length).toBe(1);
    expect(plainC.entries[0].name).toBe("GitHub");
  });
});
