# Threat Model — KGV Password Manager (Local-First Zero-Knowledge Vault)

## Summary
KGV is a local-first password manager. The vault file (`vault.kgv`) stores only ciphertext.
Decryption happens locally after the user unlocks with a master password. The design is zero-knowledge by default.

## Assets to Protect
- Vault secrets: passwords, usernames, notes, URLs, tags, TOTP secrets
- Master password (never stored)
- Derived keys (masterKey, vaultKey) while vault is unlocked
- Vault integrity (detect tampering)

## Trust Assumptions
- The device OS is trusted while the vault is locked.
- The local filesystem can be read/modified by attackers (e.g., stolen laptop, malware with file access).
- When the vault is unlocked, secrets exist in memory and can be stolen by a sufficiently privileged attacker.

## Threat Actors
- Offline attacker who obtains `vault.kgv`
- Attacker who can modify `vault.kgv` (tampering)
- Malware/attacker on the same device while vault is unlocked
- (Future sync) attacker who compromises server storage containing ciphertext

## Security Goals
✅ Confidentiality: Vault contents remain secret if the vault file is stolen.  
✅ Integrity: Any modification to vault header or ciphertext is detected.  
✅ Zero-knowledge sync readiness: Server stores ciphertext only; compromise reveals no plaintext.  
✅ Usability safety: Default CLI output never prints passwords unless explicitly requested.

## Non-Goals / Known Limits
❌ Weak master password: brute-force becomes feasible.  
❌ Compromised device while unlocked: attacker can read memory/clipboard/screens.  
❌ Side-channel attacks and advanced forensic memory extraction are not fully preventable in a JS runtime.

## Cryptographic Design
- KDF: Argon2id (memory-hard) with stored salt + parameters
- Key separation: HKDF-SHA256 derives a vault encryption key from the Argon2 output
- Encryption: AEAD (XChaCha20-Poly1305)
- Integrity: AEAD authentication tag; also binds header via AAD

### Vault Envelope (stored)
- magic/version
- KDF salt + params
- AEAD nonce
- ciphertext

### AAD Binding
The vault header is serialized deterministically and used as AAD during encryption/decryption.
Any change to header fields (salt/params/nonce/version) invalidates authentication.

## Attack Analysis
### 1) Vault file stolen (offline)
- Attacker must brute-force master password through Argon2id.
- Defense: Argon2id parameters tuned to be expensive.

### 2) Vault tampering
- AEAD authentication fails.
- AAD ensures header changes are detected too.

### 3) Server compromise (future sync)
- Server stores ciphertext only.
- Without master password-derived key, ciphertext remains confidential.

### 4) Unlocked device compromise
- Attacker can read secrets in memory and clipboard.
- Mitigations:
  - auto-lock on inactivity
  - clipboard auto-clear (best effort)
  - minimize password display

## Operational Security Notes
- Backups: rotating backups protect against corruption and accidental overwrites.
- Atomic writes: reduce risk of partial writes damaging the vault.
- Passwords are never logged, and CLI avoids printing secrets by default.

## Recommended User Practices
- Use a strong master password (long passphrase)
- Enable short auto-lock timer
- Avoid unlocking vault on untrusted machines

## Future Improvements
- Secure memory handling in native modules where possible
- Hardware-backed keys (TPM/Keychain) as optional helper (not replacing master password)
- Multi-vault support + key rotation tool
- Optional breach check using k-anonymity (never sending passwords)
