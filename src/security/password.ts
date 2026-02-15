import { randomBytes } from "node:crypto";

export type PasswordOptions = {
  length: number;
  lowercase?: boolean;
  uppercase?: boolean;
  numbers?: boolean;
  symbols?: boolean;
};

const CHARSETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}<>?"
};

export function generatePassword(opts: PasswordOptions): string {
  const {
    length,
    lowercase = true,
    uppercase = true,
    numbers = true,
    symbols = true
  } = opts;

  if (length < 4) throw new Error("Password length too short");

  let pool = "";
  if (lowercase) pool += CHARSETS.lowercase;
  if (uppercase) pool += CHARSETS.uppercase;
  if (numbers) pool += CHARSETS.numbers;
  if (symbols) pool += CHARSETS.symbols;

  if (!pool) throw new Error("No character sets selected");

  const bytes = randomBytes(length);
  let result = "";

  for (let i = 0; i < length; i++) {
    result += pool[bytes[i] % pool.length];
  }

  return result;
}
