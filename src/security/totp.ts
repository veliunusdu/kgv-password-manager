import { createHmac } from "node:crypto";
import { base32Decode } from "./base32";

export type TotpOptions = {
  step?: number;      // seconds (default 30)
  digits?: number;    // default 6
  algo?: "sha1" | "sha256" | "sha512"; // default sha1
};

export function totpNow(secretBase32: string, opts: TotpOptions = {}) {
  const step = opts.step ?? 30;
  const digits = opts.digits ?? 6;
  const algo = opts.algo ?? "sha1";

  const now = Math.floor(Date.now() / 1000);
  const counter = Math.floor(now / step);
  const remaining = step - (now % step);

  const code = hotp(secretBase32, counter, { digits, algo });

  return { code, remaining, counter };
}

export function hotp(
  secretBase32: string,
  counter: number,
  opts: { digits?: number; algo?: "sha1" | "sha256" | "sha512" } = {}
): string {
  const digits = opts.digits ?? 6;
  const algo = opts.algo ?? "sha1";

  const key = base32Decode(secretBase32);

  // 8-byte big-endian counter
  const msg = Buffer.alloc(8);
  let x = BigInt(counter);
  for (let i = 7; i >= 0; i--) {
    msg[i] = Number(x & 0xffn);
    x >>= 8n;
  }

  const h = createHmac(algo, Buffer.from(key)).update(msg).digest();
  const offset = h[h.length - 1] & 0x0f;

  const bin =
    ((h[offset] & 0x7f) << 24) |
    ((h[offset + 1] & 0xff) << 16) |
    ((h[offset + 2] & 0xff) << 8) |
    (h[offset + 3] & 0xff);

  const mod = 10 ** digits;
  const otp = (bin % mod).toString().padStart(digits, "0");
  return otp;
}
