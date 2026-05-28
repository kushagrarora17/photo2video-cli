import fs from "fs/promises";
import path from "path";
import os from "os";

const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".bmp"];

export function naturalSort(arr: string[]) {
  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base",
  });
  return arr.sort((a, b) => collator.compare(a, b));
}

export async function scanImages(folder: string) {
  const entries = await fs.readdir(folder, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile())
    .map((e) => e.name)
    .filter((n) => IMAGE_EXTS.includes(path.extname(n).toLowerCase()));
  return naturalSort(files).map((f) => path.resolve(folder, f));
}

export async function createConcatList(
  folder: string,
  durationSeconds: number,
) {
  const images = await scanImages(folder);
  if (images.length === 0) throw new Error("No images found in folder");

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "photo2video-"));
  const listPath = path.join(tmpDir, "list.txt");

  const lines: string[] = [];
  // Header required by ffmpeg concat demuxer
  lines.push('ffconcat version 1.0');
  for (const img of images) {
    // Convert Windows backslashes to forward slashes for ffmpeg concat compatibility
    const ffpath = img.replace(/\\/g, '/');
    const safe = ffpath.replace(/'/g, "'\\''");
    lines.push(`file '${safe}'`);
    lines.push(`duration ${durationSeconds}`);
  }
  // Repeat last file per FFmpeg concat demuxer recommendation to honor last duration
  const last = images[images.length - 1].replace(/\\/g, '/').replace(/'/g, "'\\''");
  lines.push(`file '${last}'`);

  await fs.writeFile(listPath, lines.join('\n') + '\n');
  return { tmpDir, listPath };
}
