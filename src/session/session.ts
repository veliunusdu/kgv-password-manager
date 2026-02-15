import type { VaultEnvelope } from "../vault/format";
import type { PlainVault } from "../vault/model";
import { unlockVaultEnvelope } from "../vault/cryptoVault";
import { VaultStore } from "../vault/store";

export type SessionState =
  | { status: "locked" }
  | { status: "unlocked"; envelope: VaultEnvelope; store: VaultStore };

export class Session {
  private state: SessionState = { status: "locked" };
  private timer: NodeJS.Timeout | null = null;
  private lastActivity = Date.now();

  constructor(private autoLockMs: number) {}

  isUnlocked(): boolean {
    return this.state.status === "unlocked";
  }

  getStore(): VaultStore {
    if (this.state.status !== "unlocked") throw new Error("Vault is locked");
    return this.state.store;
  }

  touch(): void {
    this.lastActivity = Date.now();
    this.resetTimer();
  }

  private resetTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const idle = Date.now() - this.lastActivity;
      if (idle >= this.autoLockMs) this.lock();
      else this.resetTimer();
    }, this.autoLockMs);
  }

  async unlock(password: string, envelope: VaultEnvelope): Promise<void> {
    const plain: PlainVault = await unlockVaultEnvelope({ password, envelope });
    const store = new VaultStore(plain);

    this.state = { status: "unlocked", envelope, store };
    this.lastActivity = Date.now();
    this.resetTimer();
  }

  lock(): void {
    // Best effort: drop references so GC can clean up
    this.state = { status: "locked" };

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  exportPlainVault(): PlainVault {
    if (this.state.status !== "unlocked") throw new Error("Vault is locked");
    return this.state.store.export();
  }

  getEnvelope(): VaultEnvelope {
    if (this.state.status !== "unlocked") throw new Error("Vault is locked");
    return this.state.envelope;
  }

  setEnvelope(env: VaultEnvelope): void {
    if (this.state.status !== "unlocked") throw new Error("Vault is locked");
    this.state = { ...this.state, envelope: env };
  }
}
