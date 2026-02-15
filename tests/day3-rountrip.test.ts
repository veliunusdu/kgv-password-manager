import { describe, it, expect } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";

import { createVaultEnvelope, unlockVaultEnvelope, saveVaultEnvelope } from "../src/vault/cryptoVault";
import { VaultStore } from "../src/vault/store";
import { loadEnvelope, saveEnvelope } from "../src/vault/repo";

describe("Day 3: CRUD + re-encrypt + disk roundtrip", () => {
  it("adds entry, saves to disk, reloads, persists", async () => {
    const password = "master-pass-123";
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "kgv-"));
    const vaultPath = path.join(dir, "vault.kgv");

    // Create envelope and save to disk
    let env = await createVaultEnvelope({ password });
    await saveEnvelope(vaultPath, env);

    // Load from disk and unlock
    env = await loadEnvelope(vaultPath);
    const plain = await unlockVaultEnvelope({ password, envelope: env });

    // CRUD in memory
    const store = new VaultStore(plain);
    const e = store.add({
      name: "GitHub",
      username: "veli@github",
      password: "secret",
      tags: ["dev"],
      url: "https://github.com"
    });

    expect(store.getAll().length).toBe(1);
    expect(store.getById(e.id)?.name).toBe("GitHub");

    store.update(e.id, { name: "GitHub (main)" });
    expect(store.getById(e.id)?.name).toBe("GitHub (main)");

    // Re-encrypt and save updated vault
    env = await saveVaultEnvelope({
      password,
      previousEnvelope: env,
      newPlainVault: store.export()
    });

    await saveEnvelope(vaultPath, env);

    // Reload and verify persisted
    const env2 = await loadEnvelope(vaultPath);
    const plain2 = await unlockVaultEnvelope({ password, envelope: env2 });

    expect(plain2.entries.length).toBe(1);
    expect(plain2.entries[0].name).toBe("GitHub (main)");
  });

  it("delete persists after save", async () => {
    const password = "pw";
    let env = await createVaultEnvelope({ password });
    const plain = await unlockVaultEnvelope({ password, envelope: env });
    const store = new VaultStore(plain);

    const e = store.add({ name: "ToDelete" });
    store.delete(e.id);
    expect(store.getAll().length).toBe(0);

    env = await saveVaultEnvelope({ password, previousEnvelope: env, newPlainVault: store.export() });
    const after = await unlockVaultEnvelope({ password, envelope: env });

    expect(after.entries.length).toBe(0);
  });
});
