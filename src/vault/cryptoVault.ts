import { aeadEncryptXChaCha20Poly1305, aeadDecryptXChaCha20Poly1305, randomBytes, toB64, fromB64, utf8, fromUtf8, aeadReady } from "../crypto/aead";
import { hkdfSha256 } from "../crypto/hkdf";
import { deriveMasterKeyArgon2id } from "../crypto/kdf";
import { canonicalJson } from "../utils/canonicalJson";
import { VaultEnvelope, Argon2Params, PlainVault } from "./model";

const HKDF_SALT = utf8("KGV-HKDF-SALT");
const HKDF_INFO = utf8("vault-v1");

export async function createVaultEnvelope(opts: {
  password: string;
  kdfParams?: Argon2Params;
  initialPlaintextVault?: unknown; // object -> JSON string inside
}): Promise<VaultEnvelope> {
  await aeadReady();

  const kdfParams: Argon2Params = opts.kdfParams ?? {
    time: 3,
    memKiB: 65536,
    parallelism: 1
  };

  const salt = randomBytes(16);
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

  const plaintextObj =
    opts.initialPlaintextVault ??
    { schemaVersion: 1, entries: [] };

  const plaintextBytes = utf8(JSON.stringify(plaintextObj));

  const ct = aeadEncryptXChaCha20Poly1305({
    key: vaultKey,
    nonce,
    plaintext: plaintextBytes,
    aad
  });

  const env: VaultEnvelope = {
    ...header,
    ciphertext: toB64(ct)
  };

  return env;
}


export async function reencryptVaultEnvelope(opts: {
  password: string;
  envelope: VaultEnvelope;
  newPlaintextVault: any;
}): Promise<VaultEnvelope> {
  return createVaultEnvelope({
    password: opts.password,
    kdfParams: opts.envelope.kdf.params,
    initialPlaintextVault: opts.newPlaintextVault
  });
}


export async function unlockVaultEnvelope(opts: {
  password: string;
  envelope: VaultEnvelope;
}): Promise<any> {
  await aeadReady();

  const salt = fromB64(opts.envelope.kdf.salt);
  const nonce = fromB64(opts.envelope.aead.nonce);
  const ct = fromB64(opts.envelope.ciphertext);

  const masterKey = await deriveMasterKeyArgon2id(
    opts.password,
    salt,
    opts.envelope.kdf.params
  );

  const vaultKey = hkdfSha256({
    ikm: masterKey,
    salt: HKDF_SALT,
    info: HKDF_INFO,
    length: 32
  });

  // AAD is header WITHOUT ciphertext
  const header = {
    magic: opts.envelope.magic,
    kdf: opts.envelope.kdf,
    aead: opts.envelope.aead
  };

  const aad = utf8(canonicalJson(header));

  let pt: Uint8Array;
  try {
    pt = aeadDecryptXChaCha20Poly1305({
      key: vaultKey,
      nonce,
      ciphertext: ct,
      aad
    });
  } catch {
    throw new Error("Invalid password or vault corrupted");
  }

  const jsonText = fromUtf8(pt);
  return JSON.parse(jsonText);
}


export async function saveVaultEnvelope(opts: {
  password: string;
  previousEnvelope: VaultEnvelope;
  newPlainVault: any;
}): Promise<VaultEnvelope> {
  await aeadReady();

  const salt = fromB64(opts.previousEnvelope.kdf.salt);
  const kdfParams = opts.previousEnvelope.kdf.params;

  const masterKey = await deriveMasterKeyArgon2id(opts.password, salt, kdfParams);

  const vaultKey = hkdfSha256({
    ikm: masterKey,
    salt: HKDF_SALT,
    info: HKDF_INFO,
    length: 32
  });

  // new nonce on every save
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
