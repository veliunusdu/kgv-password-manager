import { describe, it, expect } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { writeAtomicText, readText } from "../src/vault/file";

describe("atomic write", () => {
  it("writes and reads back", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "kgv-"));
    const p = path.join(dir, "vault.kgv");

    await writeAtomicText(p, "hello");
    const got = await readText(p);

    expect(got).toBe("hello");
  });
});
