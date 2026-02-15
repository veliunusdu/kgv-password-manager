import { describe, it, expect } from "vitest";
import { deriveMasterKeyArgon2id } from "../src/crypto/kdf";

describe("Day 9: KDF stability", () => {
  it("same password+salt+params => same key", async () => {
    const salt = new Uint8Array(16).fill(7);
    const params = { time: 2, memKiB: 32768, parallelism: 1 };

    const k1 = await deriveMasterKeyArgon2id("pw", salt, params);
    const k2 = await deriveMasterKeyArgon2id("pw", salt, params);

    expect(Buffer.from(k1).toString("hex")).toBe(Buffer.from(k2).toString("hex"));
  });

  it("different params => different key", async () => {
    const salt = new Uint8Array(16).fill(7);

    const k1 = await deriveMasterKeyArgon2id("pw", salt, { time: 2, memKiB: 32768, parallelism: 1 });
    const k2 = await deriveMasterKeyArgon2id("pw", salt, { time: 3, memKiB: 32768, parallelism: 1 });

    expect(Buffer.from(k1).toString("hex")).not.toBe(Buffer.from(k2).toString("hex"));
  });
});
