import type { VaultEntry } from "./model";

export type SortMode = "updatedDesc" | "nameAsc";

export function sortEntries(entries: VaultEntry[], mode: SortMode): VaultEntry[] {
  const copy = [...entries];

  if (mode === "nameAsc") {
    copy.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
  } else {
    copy.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  }

  return copy;
}

export function searchEntries(entries: VaultEntry[], q?: string, tag?: string): VaultEntry[] {
  const query = (q ?? "").trim().toLowerCase();
  const t = (tag ?? "").trim().toLowerCase();

  return entries.filter((e) => {
    const nameOk =
      query.length === 0 ? true : (e.name ?? "").toLowerCase().includes(query);

    const tagOk =
      t.length === 0
        ? true
        : (e.tags ?? []).some((x) => x.toLowerCase() === t);

    return nameOk && tagOk;
  });
}
