import { describe, it, expect } from "vitest";
import { parseEnvelope, serializeEnvelope } from "../src/vault/format";

describe("vault envelope format", () => {
  it("serializes and parses a valid envelope", () => {
    const env = {
      magic: "KGV1",
      kdf: { name: "argon2id", salt: "AA==", params: { time: 3, memKiB: 65536, parallelism: 1 } },
      aead: { name: "xchacha20-poly1305", nonce: "AA==" },
      ciphertext: "AA=="
    } as const;

    const text = serializeEnvelope(env);
    const parsed = parseEnvelope(text);

    expect(parsed.magic).toBe("KGV1");
    expect(parsed.kdf.params.memKiB).toBe(65536);
  });

  it("rejects wrong magic", () => {
    const bad = JSON.stringify({
      magic: "NOPE",
      kdf: { name: "argon2id", salt: "AA==", params: { time: 3, memKiB: 65536, parallelism: 1 } },
      aead: { name: "xchacha20-poly1305", nonce: "AA==" },
      ciphertext: "AA=="
    });

    expect(() => parseEnvelope(bad)).toThrow();
  });
});
