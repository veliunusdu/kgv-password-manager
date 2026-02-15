import { createHmac } from "node:crypto";

export function hkdfSha256(opts: {
  ikm: Uint8Array;
  salt: Uint8Array;
  info: Uint8Array;
  length: number;
}): Uint8Array {
  const { ikm, salt, info, length } = opts;

  // HKDF-Extract
  const prk = hmacSha256(salt, ikm);

  // HKDF-Expand
  const n = Math.ceil(length / 32);
  if (n > 255) throw new Error("HKDF length too large");

  let t = new Uint8Array(0);
  const okm = new Uint8Array(n * 32);

  for (let i = 1; i <= n; i++) {
    const input = concatBytes(t, info, new Uint8Array([i]));
    t = hmacSha256(prk, input);
    okm.set(t, (i - 1) * 32);
  }

  return okm.slice(0, length);
}

function hmacSha256(key: Uint8Array, data: Uint8Array): Uint8Array {
  const h = createHmac("sha256", Buffer.from(key));
  h.update(Buffer.from(data));
  return new Uint8Array(h.digest());
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}
