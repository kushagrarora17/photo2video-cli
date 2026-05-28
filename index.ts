import { createConcatList } from "./list-builder";
import { runFFmpeg } from "./ffmpeg";
import { removeDir } from "./utils";

export type Options = {
  folder: string;
  duration: number;
  output: string;
  crf?: string | number;
  preset?: string;
  ffmpegPath?: string;
};

export async function main(opts: Options) {
  const tmp = await createConcatList(opts.folder, opts.duration);
  try {
    await runFFmpeg(
      tmp.listPath,
      opts.output,
      String(opts.crf ?? "18"),
      opts.preset ?? "slow",
      opts.ffmpegPath,
    );
    console.log(`Video created: ${opts.output}`);
  } finally {
    await removeDir(tmp.tmpDir);
  }
}
