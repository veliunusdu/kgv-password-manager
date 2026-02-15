import { promises as fs } from "node:fs";
import path from "node:path";
import { loadEnvelope } from "./repo";

// Export = just copy the encrypted file as-is
export async function exportVault(opts: { fromPath: string; toPath: string }): Promise<void> {
  await fs.mkdir(path.dirname(opts.toPath), { recursive: true });
  await fs.copyFile(opts.fromPath, opts.toPath);
}

// Import = validate envelope, then copy into place
export async function importVault(opts: { fromPath: string; toPath: string }): Promise<void> {
  // Validate file structure by parsing it
  await loadEnvelope(opts.fromPath);

  await fs.mkdir(path.dirname(opts.toPath), { recursive: true });
  await fs.copyFile(opts.fromPath, opts.toPath);
}
