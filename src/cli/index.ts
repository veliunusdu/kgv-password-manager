import path from "node:path";
import os from "node:os";
import "./cli/index"; 
import { runShell } from "./shell";
import { totpNow } from "../security/totp";
import { createVaultEnvelope, unlockVaultEnvelope, saveVaultEnvelope } from "../vault/cryptoVault";
import { saveEnvelope, loadEnvelope } from "../vault/repo";
import { VaultStore } from "../vault/store";
import { searchEntries, sortEntries, type SortMode } from "../vault/query";
import { printEntries } from "./print";

function defaultVaultPath(): string {
  return path.join(os.homedir(), ".kgv", "vault.kgv");
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  if (i === -1) return undefined;
  return process.argv[i + 1];
}

function has(name: string): boolean {
  return process.argv.includes(name);
}

async function main() {
  const cmd = process.argv[2];
  const vaultPath = arg("--vault") ?? defaultVaultPath();

  if (!cmd || ["init", "add", "list", "search"].includes(cmd) === false) {
    console.log(`Usage:
  init   --pass <pw> [--vault <path>]
  add    --pass <pw> --name <name> [--user <u>] [--pw <p>] [--url <url>] [--tag <tag>] [--vault <path>]
  list   --pass <pw> [--sort updated|name] [--vault <path>]
  search --pass <pw> --q <text> [--tag <tag>] [--sort updated|name] [--vault <path>]
`);
    process.exit(1);
  }

  const pass = arg("--pass");
  if (!pass) throw new Error("Missing --pass <masterPassword>");

  if (cmd === "init") {
    const env = await createVaultEnvelope({ password: pass });
    await saveEnvelope(vaultPath, env);
    console.log(`Vault created at: ${vaultPath}`);
    return;
  }

  if (cmd === "shell") {
  const autoLockMinutes = Number(arg("--autolock") ?? "2");
  const clipboardSeconds = Number(arg("--clip") ?? "20");
  await runShell({ vaultPath, password: pass, autoLockMinutes, clipboardSeconds });
  return;
}


  // load + unlock
  const env = await loadEnvelope(vaultPath);
  const plain = await unlockVaultEnvelope({ password: pass, envelope: env });
  const store = new VaultStore(plain);

  if (cmd === "add") {
    const name = arg("--name");
    if (!name) throw new Error("Missing --name");

    const entry = store.add({
      name,
      username: arg("--user"),
      password: arg("--pw"),
      url: arg("--url"),
      tags: arg("--tag") ? [arg("--tag")!] : []
    });

    const newEnv = await saveVaultEnvelope({
      password: pass,
      previousEnvelope: env,
      newPlainVault: store.export()
    });

    await saveEnvelope(vaultPath, newEnv);
    console.log("Added:", entry.id);
    return;
  }

  const sortRaw = arg("--sort") ?? "updated";
  const sortMode: SortMode = sortRaw === "name" ? "nameAsc" : "updatedDesc";

  if (cmd === "list") {
    const sorted = sortEntries(store.getAll(), sortMode);
    printEntries(sorted);
    return;
  }

  if (cmd === "search") {
    const q = arg("--q") ?? "";
    const tag = arg("--tag");
    const found = searchEntries(store.getAll(), q, tag);
    const sorted = sortEntries(found, sortMode);
    printEntries(sorted);
    return;
  }
}

main().catch((e) => {
  console.error("Error:", e?.message ?? e);
  process.exit(1);
});
