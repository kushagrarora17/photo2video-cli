import { it, expect } from 'vitest';
import fs from 'fs/promises';
import path from 'path';
import { main } from './index';

it('e2e: generate tiny video from sample images (skips if ffmpeg missing)', async () => {
  let ffmpegAvailable = true;
  try {
    // Prefer bundled ffmpeg (if installed as dev dependency)
    const installer = await import('@ffmpeg-installer/ffmpeg').catch(() => null);
    if (installer && installer.path) {
      process.env.FFMPEG_PATH = installer.path;
      ffmpegAvailable = true;
    } else {
      const { execa } = await import('execa');
      await execa('ffmpeg', ['-version']);
      ffmpegAvailable = true;
    }
  } catch {
    ffmpegAvailable = false;
  }
  if (!ffmpegAvailable) {
    console.warn('Skipping e2e test: ffmpeg not available on PATH or @ffmpeg-installer/ffmpeg not installed');
    return;
  }

  const tmpDir = path.join(process.cwd(), 'tmp-e2e-photos');
  await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  await fs.mkdir(tmpDir, { recursive: true });

  const ffmpegCmd = process.env.FFMPEG_PATH || 'ffmpeg';

  // Create three valid PNGs using ffmpeg's color source to avoid decoding issues
  const img1 = path.join(tmpDir, 'img1.png');
  const img2 = path.join(tmpDir, 'img2.png');
  const img3 = path.join(tmpDir, 'img10.png');
  const { execa } = await import('execa');
  // 16x16 images are enough for test and cheap to encode
  await execa(ffmpegCmd, ['-f', 'lavfi', '-i', 'color=c=white:s=16x16', '-frames:v', '1', img1]);
  await execa(ffmpegCmd, ['-f', 'lavfi', '-i', 'color=c=black:s=16x16', '-frames:v', '1', img2]);
  await execa(ffmpegCmd, ['-f', 'lavfi', '-i', 'color=c=red:s=16x16', '-frames:v', '1', img3]);

  const out = path.join(tmpDir, 'out.mp4');
  await main({ folder: tmpDir, duration: 1, output: out, ffmpegPath: ffmpegCmd });
  const stat = await fs.stat(out);
  expect(stat.size).toBeGreaterThan(0);

  await fs.rm(tmpDir, { recursive: true, force: true });
});
