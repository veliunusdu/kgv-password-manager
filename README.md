# KGV Password Manager (Local-First Zero-Knowledge Vault)

A local-first password manager where the vault file stores **ciphertext only**.
Everything is encrypted locally using a master password. Designed to be sync-ready with **zero-knowledge** storage.

## Features (MVP)
- Encrypted vault file: `vault.kgv`
- Argon2id master password KDF
- HKDF key separation
- AEAD encryption (XChaCha20-Poly1305)
- Entry CRUD (add/edit/delete)
- Search by name/tag + sorting
- Auto-lock timer (interactive shell mode)
- Clipboard copy with auto-clear (best effort)
- Encrypted import/export (ciphertext-only)
- Rotating backups on save
- TOTP (2FA) codes
- Password generator + strength meter

## Threat Model
See: `THREAT_MODEL.md`

## Install
```bash
pnpm install
# kgv-password-manager
