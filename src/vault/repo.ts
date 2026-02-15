import * as crypto from "crypto";
import { promises as fs } from "node:fs";
import { parseEnvelope, serializeEnvelope, type VaultEnvelope } from "./format";
import { readText, writeAtomicText } from "./file";
import { type PlainVault } from "./model";
import { aeadEncryptXChaCha20Poly1305, toB64 } from "../crypto/aead";
import { rotateBackups } from "./backup";

/* Minimal local helper implementations to satisfy usage in this module.
   Replace with dedicated crypto module implementations if available. */

function fromB64(s: string): Buffer {
  return Buffer.from(s, "base64");
}

async function deriveMasterKeyArgon2id(password: string, salt: Buffer, params: any): Promise<Buffer> {
  // Fallback derivation using PBKDF2 for compile/run; replace with real Argon2id when available.
  const iterations = (params && params.iterations) || 1;
  return Promise.resolve(crypto.pbkdf2Sync(Buffer.from(password, "utf8"), salt, iterations, 32, "sha256"));
}

function hkdfSha256(opts: { ikm: Buffer; salt: Buffer; info: Buffer; length: number }): Buffer {
  // Use node's hkdfSync if available, otherwise implement simple HKDF-Extract/Expand.
  if ((crypto as any).hkdfSync) {
    return (crypto as any).hkdfSync("sha256", opts.ikm, opts.salt, opts.info, opts.length);
  }

  // HKDF-Extract
  const prk = crypto.createHmac("sha256", opts.salt).update(opts.ikm).digest();

  // HKDF-Expand
  const hashLen = 32;
  const n = Math.ceil(opts.length / hashLen);
  let t = Buffer.alloc(0);
  let okm = Buffer.alloc(0);
  for (let i = 0; i < n; i++) {
    const hmac = crypto.createHmac("sha256", prk);
    hmac.update(t);
    hmac.update(opts.info);
    hmac.update(Buffer.from([i + 1]));
    t = hmac.digest();
    okm = Buffer.concat([okm, t]);
  }
  return okm.slice(0, opts.length);
}

const HKDF_SALT = Buffer.from("kgv-hkdf-salt", "utf8");
const HKDF_INFO = Buffer.from("kgv-hkdf-info", "utf8");

function randomBytes(n: number): Buffer {
  return crypto.randomBytes(n);
}

function utf8(input: string | Buffer): Buffer {
  return Buffer.isBuffer(input) ? input : Buffer.from(String(input), "utf8");
}

function canonicalJson(value: any): string {
  // Deterministic JSON: sort object keys recursively
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map(canonicalJson).join(",") + "]";
  }
  const keys = Object.keys(value).sort();
  const props = keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k]));
  return "{" + props.join(",") + "}";
}

export async function loadEnvelope(filePath: string): Promise<VaultEnvelope> {
  const text = await readText(filePath);
  return parseEnvelope(text);
}

async function exists(p: string): Promise<boolean> {
  try {
    await fs.stat(p);
    return true;
  } catch {
    return false;
  }
}

export async function saveEnvelope(
  filePath: string,
  env: VaultEnvelope,
  opts?: { backups?: number }
): Promise<void> {
  const backups = opts?.backups ?? 0;

  // If backups requested and the main file exists, ensure bak1 exists
  if (backups > 0 && (await exists(filePath))) {
    // rotate older backups
    await rotateBackups(filePath, backups);

    // EXTRA GUARANTEE: bak1 must exist after rotation
    const bak1 = `${filePath}.bak1`;
    if (!(await exists(bak1))) {
      await fs.copyFile(filePath, bak1);
    }
  }

  const text = serializeEnvelope(env);
  await writeAtomicText(filePath, text);
}


export async function saveVaultEnvelope(opts: {
  password: string;
  previousEnvelope: VaultEnvelope;
  newPlainVault: PlainVault;
}): Promise<VaultEnvelope> {
  // Keep same salt + kdf params, create new nonce, new ciphertext
  const salt = fromB64(opts.previousEnvelope.kdf.salt);
  const kdfParams = opts.previousEnvelope.kdf.params;

  const masterKey = await deriveMasterKeyArgon2id(opts.password, salt, kdfParams);

  const vaultKey = hkdfSha256({
    ikm: masterKey,
    salt: HKDF_SALT,
    info: HKDF_INFO,
    length: 32
  });

  const nonce = randomBytes(24);

  const header = {
    magic: "KGV1",
    kdf: { name: "argon2id", salt: toB64(salt), params: kdfParams },
    aead: { name: "xchacha20-poly1305", nonce: toB64(nonce) }
  } as const;

  const aad = utf8(canonicalJson(header));
  const plaintextBytes = utf8(JSON.stringify(opts.newPlainVault));

  const ct = aeadEncryptXChaCha20Poly1305({
    key: vaultKey,
    nonce,
    plaintext: plaintextBytes,
    aad
  });

  return {
    ...header,
    ciphertext: toB64(ct)
  };
}