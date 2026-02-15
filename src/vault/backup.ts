import { promises as fs } from "node:fs";

async function exists(p: string): Promise<boolean> {
  try {
    await fs.stat(p);
    return true;
  } catch {
    return false;
  }
}

export async function rotateBackups(filePath: string, keep: number = 3): Promise<void> {
  // If there is no main file yet, nothing to rotate
  if (!(await exists(filePath))) return;

  // Shift: bak{keep} <- bak{keep-1} ... bak2 <- bak1
  for (let i = keep; i >= 2; i--) {
    const src = `${filePath}.bak${i - 1}`;
    const dst = `${filePath}.bak${i}`;
    if (await exists(src)) {
      await fs.copyFile(src, dst);
    }
  }

  // Create/refresh bak1 from current main file
  await fs.copyFile(filePath, `${filePath}.bak1`);
}
