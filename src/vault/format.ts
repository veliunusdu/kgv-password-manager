import { z } from "zod";

export const VaultEnvelopeSchema = z.object({
  magic: z.literal("KGV1"),
  kdf: z.object({
    name: z.literal("argon2id"),
    salt: z.string(), // base64
    params: z.object({
      time: z.number().int().positive(),
      memKiB: z.number().int().positive(),
      parallelism: z.number().int().positive()
    })
  }),
  aead: z.object({
    name: z.string(), // day2: "xchacha20-poly1305" (or aes-256-gcm)
    nonce: z.string() // base64
  }),
  ciphertext: z.string() // base64
});

export type VaultEnvelope = z.infer<typeof VaultEnvelopeSchema>;

export function parseEnvelope(jsonText: string): VaultEnvelope {
  const obj = JSON.parse(jsonText);
  return VaultEnvelopeSchema.parse(obj);
}

export function serializeEnvelope(env: VaultEnvelope): string {
  // stable-ish formatting helps diffs and tests
  return JSON.stringify(env, null, 2);
}
