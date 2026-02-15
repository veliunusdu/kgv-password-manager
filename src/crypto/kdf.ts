import argon2 from "argon2";

export type Argon2Params = {
  time: number;
  memKiB: number;
  parallelism: number;
};

export async function deriveMasterKeyArgon2id(
  password: string,
  salt: Uint8Array,
  params: Argon2Params
): Promise<Uint8Array> {
  // Output 32 bytes (256-bit)
  const hash = await argon2.hash(password, {
    type: argon2.argon2id,
    salt: Buffer.from(salt),
    timeCost: params.time,
    memoryCost: params.memKiB,
    parallelism: params.parallelism,
    hashLength: 32,
    raw: true
  });

  return new Uint8Array(hash);
}
