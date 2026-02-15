import clipboard from "clipboardy";

export class ClipboardManager {
  private lastCopied: string | null = null;
  private timer: NodeJS.Timeout | null = null;

  async copySecret(secret: string, clearAfterMs: number): Promise<void> {
    this.lastCopied = secret;
    await clipboard.write(secret);

    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      try {
        const current = await clipboard.read();
        // Only clear if it still matches what we wrote
        if (this.lastCopied && current === this.lastCopied) {
          await clipboard.write("");
        }
      } finally {
        this.lastCopied = null;
        this.timer = null;
      }
    }, clearAfterMs);
  }
}
