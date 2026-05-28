import { execa } from "execa";

export function buildFFmpegArgs(listPath: string, outputPath: string, crf = "18", preset = "slow", codec = "libx264") {
  const vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2";
  return [
    "-f", "concat",
    "-safe", "0",
    "-i", listPath,
    "-vsync", "vfr",
    "-c:v", codec,
    "-crf", String(crf),
    "-preset", preset,
    "-pix_fmt", "yuv420p",
    "-vf", vf,
    "-movflags", "+faststart",
    outputPath,
  ];
}

export async function runFFmpeg(listPath: string, outputPath: string, crf = "18", preset = "slow", ffmpegPath?: string) {
  const cmd = ffmpegPath || process.env.FFMPEG_PATH || 'ffmpeg';

  // Detect available encoder; fallback to mpeg4 if libx264 isn't present
  let codec = 'libx264';
  try {
    const enc = await execa(cmd, ['-encoders']);
    if (!enc.stdout.includes('libx264')) {
      codec = 'mpeg4';
      console.warn('libx264 encoder not available in ffmpeg; falling back to mpeg4');
    }
  } catch (err) {
    // ignore detection errors and try default codec
  }

  const args = buildFFmpegArgs(listPath, outputPath, crf, preset, codec);

  try {
    const proc = await execa(cmd, args);
    if (proc.stderr) console.error(proc.stderr);
    if (proc.stdout) console.log(proc.stdout);
  } catch (err: any) {
    const msgParts: string[] = [];
    if (err.stdout) msgParts.push('ffmpeg stdout:\n' + err.stdout);
    if (err.stderr) msgParts.push('ffmpeg stderr:\n' + err.stderr);
    const combined = msgParts.join('\n\n');
    throw new Error(`FFmpeg failed with code ${err.exitCode || err.code}: ${combined}`);
  }
}
