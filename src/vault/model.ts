export type VaultEntry = {
  id: string;
  name: string;
  username?: string;
  password?: string;
  url?: string;
  notes?: string;
  tags?: string[];
  totpSecret?: string; // base32 (e.g. JBSWY3DPEHPK3PXP)
  updatedAt: number;
};

export type PlainVault = {
  schemaVersion: 1;
  entries: VaultEntry[];
};

export function emptyVault(): PlainVault {
  return { schemaVersion: 1, entries: [] };
}
