import { describe, it, expect } from "vitest";
import { buildFFmpegArgs } from "./ffmpeg";

describe("buildFFmpegArgs", () => {
  it("constructs expected ffmpeg args", () => {
    const args = buildFFmpegArgs("C:/tmp/list.txt", "out.mp4", "18", "slow");
    expect(args).toContain("-i");
    expect(args).toContain("C:/tmp/list.txt");
    expect(args[args.length - 1]).toBe("out.mp4");
  });
});
