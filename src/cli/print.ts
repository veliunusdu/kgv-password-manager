import type { VaultEntry } from "../vault/model";

export function printEntryRow(e: VaultEntry): string {
  const tags = (e.tags ?? []).join(",");
  const user = e.username ?? "";
  const url = e.url ?? "";
  return `${e.id} | ${e.name} | ${user} | ${url} | ${tags} | updated:${new Date(e.updatedAt).toISOString()}`;
}

export function printEntries(entries: VaultEntry[]): void {
  if (entries.length === 0) {
    console.log("(no entries)");
    return;
  }
  for (const e of entries) console.log(printEntryRow(e));
}
