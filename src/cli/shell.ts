import readline from "node:readline";
import { loadEnvelope, saveEnvelope } from "../vault/repo";
import { saveVaultEnvelope } from "../vault/cryptoVault";
import { Session } from "../session/session";
import { ClipboardManager } from "../security/clipboard";
import { sortEntries, searchEntries } from "../vault/query";
import { printEntries } from "./print";

export async function runShell(opts: {
  vaultPath: string;
  password: string;
  autoLockMinutes: number;
  clipboardSeconds: number;
}) {
  const env = await loadEnvelope(opts.vaultPath);

  const session = new Session(opts.autoLockMinutes * 60_000);
  const clip = new ClipboardManager();

  await session.unlock(opts.password, env);
  console.log("Unlocked ✅ (type 'help')");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true
  });

  const ask = (q: string) => new Promise<string>((res) => rl.question(q, res));

  while (true) {
    if (!session.isUnlocked()) {
      console.log("Auto-locked 🔒");
      break;
    }

    const line = (await ask("> ")).trim();
    session.touch();

    if (!line) continue;
    const [cmd, ...args] = line.split(" ");

    if (cmd === "help") {
      console.log(`Commands:
  list [name|updated]
  search <text>
  search-tag <tag>
  add <name> <username> <password>
  del <id>
  copy <id>            (copies password, auto-clears)
  lock
  exit
`);
      continue;
    }

    if (cmd === "exit") break;
    if (cmd === "lock") { session.lock(); break; }

    const store = session.getStore();

    if (cmd === "list") {
      const sort = args[0] === "name" ? "nameAsc" : "updatedDesc";
      printEntries(sortEntries(store.getAll(), sort));
      continue;
    }

    if (cmd === "search") {
      const q = args.join(" ");
      printEntries(sortEntries(searchEntries(store.getAll(), q), "updatedDesc"));
      continue;
    }

    if (cmd === "search-tag") {
      const tag = args[0] ?? "";
      printEntries(sortEntries(searchEntries(store.getAll(), "", tag), "updatedDesc"));
      continue;
    }

    if (cmd === "add") {
      const [name, username, password] = args;
      if (!name) { console.log("Usage: add <name> <username> <password>"); continue; }
      store.add({ name, username, password, tags: [] });

      const newEnv = await saveVaultEnvelope({
        password: opts.password,
        previousEnvelope: session.getEnvelope(),
        newPlainVault: store.export()
      });

      session.setEnvelope(newEnv);
      await saveEnvelope(opts.vaultPath, newEnv);

      console.log("Added ✅");
      continue;
    }

    if (cmd === "del") {
      const id = args[0];
      if (!id) { console.log("Usage: del <id>"); continue; }
      store.delete(id);

      const newEnv = await saveVaultEnvelope({
        password: opts.password,
        previousEnvelope: session.getEnvelope(),
        newPlainVault: store.export()
      });

      session.setEnvelope(newEnv);
      await saveEnvelope(opts.vaultPath, newEnv);
      console.log("Deleted ✅");
      continue;
    }

    if (cmd === "copy") {
      const id = args[0];
      if (!id) { console.log("Usage: copy <id>"); continue; }
      const e = store.getById(id);
      if (!e?.password) { console.log("No password stored"); continue; }

      await clip.copySecret(e.password, opts.clipboardSeconds * 1000);
      console.log(`Copied. Will clear in ${opts.clipboardSeconds}s ✅`);
      continue;
    }

    console.log("Unknown command. Type 'help'.");
  }

  rl.close();
}
