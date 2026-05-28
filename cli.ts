#!/usr/bin/env node
import { Command } from "commander";
import { main } from "./index";

const program = new Command();

program
  .name("photo2video")
  .description("Create a FHD MP4 from a folder of photos")
  .requiredOption("-p, --path <folder>", "Folder containing photos")
  .requiredOption(
    "-d, --duration <seconds>",
    "Duration for each frame in seconds",
  )
  .option("-o, --output <file>", "Output mp4 file", "./out.mp4")
  .option("--crf <crf>", "CRF for x264 (lower is higher quality)", "18")
  .option(
    "--preset <preset>",
    "x264 preset (tradeoff speed vs quality)",
    "slow",
  )
  .action(async (opts) => {
    const duration = Number(opts.duration);
    if (Number.isNaN(duration) || duration <= 0) {
      console.error("Invalid --duration; must be a positive number");
      process.exit(2);
    }

    try {
      await main({
        folder: opts.path,
        duration,
        output: opts.output,
        crf: opts.crf,
        preset: opts.preset,
      });
    } catch (err) {
      console.error("Error:", err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
  });

program.parseAsync();
