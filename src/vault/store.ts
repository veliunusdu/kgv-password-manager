import { randomUUID } from "node:crypto";
import type { PlainVault, VaultEntry } from "./model";

export class VaultStore {
  private vault: PlainVault;

  constructor(vault: PlainVault) {
    this.vault = vault;
  }

  getAll(): VaultEntry[] {
    return [...this.vault.entries];
  }

  getById(id: string): VaultEntry | undefined {
    return this.vault.entries.find(e => e.id === id);
  }

  add(input: Omit<VaultEntry, "id" | "updatedAt">): VaultEntry {
    const entry: VaultEntry = {
      ...input,
      id: randomUUID(),
      updatedAt: Date.now()
    };
    this.vault.entries.push(entry);
    return entry;
  }

  update(id: string, patch: Partial<Omit<VaultEntry, "id">>): VaultEntry {
    const entry = this.getById(id);
    if (!entry) throw new Error("Entry not found");

    Object.assign(entry, patch);
    entry.updatedAt = Date.now();
    return entry;
  }

  delete(id: string): void {
    const idx = this.vault.entries.findIndex(e => e.id === id);
    if (idx === -1) throw new Error("Entry not found");
    this.vault.entries.splice(idx, 1);
  }

  export(): PlainVault {
    return this.vault;
  }
}
