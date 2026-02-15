import { describe, it, expect } from "vitest";
import { createVaultEnvelope, unlockVaultEnvelope, reencryptVaultEnvelope } from "../src/vault/cryptoVault";
import { VaultStore } from "../src/vault/store";

describe("Day 3: VaultStore CRUD + persistence", () => {
  it("adds entry and persists after re-encrypt", async () => {
    const password = "masterpass";

    // create empty vault
    let env = await createVaultEnvelope({ password });

    // unlock
    const plain = await unlockVaultEnvelope({ password, envelope: env });

    const store = new VaultStore(plain);

    const entry = store.add({
      name: "GitHub",
      username: "veli",
      password: "123",
      tags: ["dev"]
    });

    // re-encrypt
    env = await reencryptVaultEnvelope({
      password,
      envelope: env,
      newPlaintextVault: store.export()
    });

    // unlock again
    const after = await unlockVaultEnvelope({ password, envelope: env });

    expect(after.entries.length).toBe(1);
    expect(after.entries[0].name).toBe("GitHub");
  });

  it("updates and deletes entries", async () => {
    const password = "pw";
    let env = await createVaultEnvelope({ password });
    const plain = await unlockVaultEnvelope({ password, envelope: env });

    const store = new VaultStore(plain);

    const entry = store.add({ name: "Test" });

    store.update(entry.id, { name: "Updated" });
    expect(store.getById(entry.id)?.name).toBe("Updated");

    store.delete(entry.id);
    expect(store.getAll().length).toBe(0);
  });
});
