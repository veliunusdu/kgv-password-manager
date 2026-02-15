import { loadEnvelope, saveEnvelope } from "./repo";
import { unlockVaultEnvelope, createVaultEnvelope } from "./cryptoVault";

export async function rekeyExport(opts: {
  fromPath: string;
  oldPassword: string;
  toPath: string;
  newPassword: string;
}): Promise<void> {
  const env = await loadEnvelope(opts.fromPath);
  const plain = await unlockVaultEnvelope({ password: opts.oldPassword, envelope: env });

  const newEnv = await createVaultEnvelope({
    password: opts.newPassword,
    // keep same plaintext, but new salt/nonce => fresh encryption
    initialPlaintextVault: plain
  });

  await saveEnvelope(opts.toPath, newEnv, { backups: 0 });
}
