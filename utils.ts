import fs from "fs/promises";

export async function removeDir(dirPath: string) {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch (err) {
    // best-effort
  }
}
