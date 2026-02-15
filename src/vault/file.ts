import { promises as fs } from "node:fs";
import path from "node:path";

export async function readText(filePath: string): Promise<string> {
  return await fs.readFile(filePath, "utf8");
}

export async function writeAtomicText(filePath: string, content: string): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });

  const tmp = `${filePath}.tmp`;

  // 1) write temp
  const fh = await fs.open(tmp, "w");
  try {
    await fh.writeFile(content, "utf8");
    await fh.sync(); // flush file contents
  } finally {
    await fh.close();
  }

  // 2) rename (atomic on same filesystem)
  await fs.rename(tmp, filePath);
}
