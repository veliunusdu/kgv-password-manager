import sodium from "libsodium-wrappers";

export async function aeadReady(): Promise<void> {
  await sodium.ready;
}

export function randomBytes(n: number): Uint8Array {
  return sodium.randombytes_buf(n);
}

export function aeadEncryptXChaCha20Poly1305(opts: {
  key: Uint8Array;      // 32 bytes
  nonce: Uint8Array;    // 24 bytes
  plaintext: Uint8Array;
  aad: Uint8Array;
}): Uint8Array {
  const { key, nonce, plaintext, aad } = opts;
  if (key.length !== 32) throw new Error("AEAD key must be 32 bytes");
  if (nonce.length !== 24) throw new Error("XChaCha nonce must be 24 bytes");

  return sodium.crypto_aead_xchacha20poly1305_ietf_encrypt(
    plaintext,
    aad,
    null,
    nonce,
    key
  );
}

export function aeadDecryptXChaCha20Poly1305(opts: {
  key: Uint8Array;
  nonce: Uint8Array;
  ciphertext: Uint8Array;
  aad: Uint8Array;
}): Uint8Array {
  const { key, nonce, ciphertext, aad } = opts;

  const pt = sodium.crypto_aead_xchacha20poly1305_ietf_decrypt(
    null,
    ciphertext,
    aad,
    nonce,
    key
  );

  // libsodium throws if auth fails; if it returns, it’s valid.
  return pt;
}

export function toB64(u8: Uint8Array): string {
  return Buffer.from(u8).toString("base64");
}
export function fromB64(s: string): Uint8Array {
  return new Uint8Array(Buffer.from(s, "base64"));
}
export function utf8(s: string): Uint8Array {
  return new Uint8Array(Buffer.from(s, "utf8"));
}
export function fromUtf8(u8: Uint8Array): string {
  return Buffer.from(u8).toString("utf8");
}
