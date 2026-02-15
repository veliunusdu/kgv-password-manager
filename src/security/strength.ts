export type StrengthResult = {
  entropyBits: number;
  score: 0 | 1 | 2 | 3 | 4; // weak -> very strong
  label: string;
};

function charsetSize(password: string): number {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/[0-9]/.test(password)) size += 10;
  if (/[^a-zA-Z0-9]/.test(password)) size += 32;
  return size;
}

export function estimateStrength(password: string): StrengthResult {
  const size = charsetSize(password);
  const entropy = password.length * Math.log2(size || 1);

  let score: StrengthResult["score"];
  let label: string;

  if (entropy < 28) {
    score = 0;
    label = "Very Weak";
  } else if (entropy < 36) {
    score = 1;
    label = "Weak";
  } else if (entropy < 60) {
    score = 2;
    label = "Medium";
  } else if (entropy < 80) {
    score = 3;
    label = "Strong";
  } else {
    score = 4;
    label = "Very Strong";
  }

  return { entropyBits: entropy, score, label };
}
