Photo2Video

**A CLI tool that converts a folder of photos into a high-quality FHD (1920×1080) MP4 video.**

Each photo is displayed for a configurable duration, and FFmpeg handles all encoding and scaling with a "contain" fit (centered with letterboxing if needed).

## Features

- 📸 Batch convert photo sequences to video
- 🎬 Per-frame customizable duration
- 📺 FHD output (1920×1080) with "contain" fit (scale + pad)
- ⚡ Quality-first defaults (CRF 18, preset slow)
- 🔄 Natural filename sorting (img1, img2, img10 → correct order)
- 🧹 Automatic cleanup of temporary files
- ✅ Comprehensive test coverage (unit + e2e)

## Tech Stack

- **Runtime:** Node.js v24 + TypeScript
- **CLI:** Commander.js for argument parsing
- **Encoding:** FFmpeg via execa (no shell injection)
- **Images:** Auto-detection (jpg, jpeg, png, webp, bmp)
- **FFmpeg Binary:** @ffmpeg-installer/ffmpeg (bundled for cross-platform support)
- **Testing:** Vitest (unit + e2e)

## Installation & Build

```bash
npm install
npm run build
```

The built CLI is available at `dist/cli.js`.

## Usage

### Basic usage
```bash
node dist/cli.js --path <folder> --duration <seconds> --output <out.mp4>
```

### Examples

**Create a 3-second-per-frame video from photos:**
```bash
node dist/cli.js --path ./photos --duration 3 --output wedding.mp4
```

**High quality, slow encoding (default):**
```bash
node dist/cli.js \
  --path ./memories \
  --duration 2 \
  --output slideshow.mp4 \
  --crf 18 \
  --preset slow
```

**Faster encoding, slightly lower quality:**
```bash
node dist/cli.js \
  --path ./photos \
  --duration 1.5 \
  --output fast-video.mp4 \
  --crf 23 \
  --preset medium
```

**All CLI options:**
```
Options:
  -p, --path <folder>      Folder containing photos (required)
  -d, --duration <seconds> Duration per frame in seconds (required)
  -o, --output <file>      Output mp4 file (default: ./out.mp4)
  --crf <crf>              CRF for x264: 0-51, lower = higher quality (default: 18)
  --preset <preset>        x264 preset: ultrafast, superfast, veryfast, faster, fast,
                           medium, slow, slower, veryslow (default: slow)
```

## Technical Details

### Architecture

1. **CLI Entry (cli.ts):** Commander-based argument parsing and validation
2. **List Builder (list-builder.ts):** Scans folder, natural sorts images, generates FFmpeg concat demuxer list file
3. **FFmpeg Wrapper (ffmpeg.ts):** Constructs FFmpeg args, detects available encoder, invokes via execa
4. **Core (index.ts):** Orchestrates the workflow, manages temp files
5. **Utils (utils.ts):** Temp directory cleanup

### FFmpeg Command

The tool constructs an FFmpeg command like:

```bash
ffmpeg \
  -f concat -safe 0 -i list.txt \
  -vsync vfr \
  -c:v libx264 -crf 18 -preset slow \
  -pix_fmt yuv420p \
  -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2" \
  -movflags +faststart \
  output.mp4
```

Key flags:
- `-f concat`: FFmpeg concat demuxer (precise per-frame timing)
- `-c:v libx264`: H.264 codec (widely compatible)
- `-pix_fmt yuv420p`: Standard pixel format for compatibility
- `-vf scale+pad`: "Contain" fit to 1920×1080 (centers image, adds letterboxing if needed)
- `-movflags +faststart`: Web-friendly MP4 header placement

### Concat List Format

The tool generates a list file for FFmpeg (handled internally):

```
ffconcat version 1.0
file '/path/to/img1.jpg'
duration 3
file '/path/to/img2.jpg'
duration 3
file '/path/to/img3.jpg'
duration 3
file '/path/to/img3.jpg'
```

Note: The last image is repeated to ensure its duration is honored.

## Testing

```bash
npm run test
```

Tests include:
- **Unit tests:** Natural sorting, FFmpeg arg generation
- **E2E test:** Generates a small video from 3 test images (skips if FFmpeg unavailable)

## Requirements

- Node.js v24+
- FFmpeg binary on PATH, OR
- @ffmpeg-installer/ffmpeg installed (automatic via npm install as dev dependency)

## Troubleshooting

**"ffmpeg not found"**
- Install FFmpeg: https://ffmpeg.org/download.html
- Or: npm install will bundle @ffmpeg-installer/ffmpeg for most platforms

**Video output is 0 bytes**
- Check input images are valid and readable
- Verify --duration is positive
- Run with verbose output to see FFmpeg stderr

**Images in wrong order**
- Filenames must be sortable (e.g., img1.jpg, img2.jpg, img10.jpg)
- Tool uses natural sort (numeric-aware), so img10 comes after img2

## Notes

- Uses FFmpeg concat demuxer for reliable, precise per-frame timing
- Quality-first approach: CRF 18 and preset slow by default
- All intermediate files cleaned up automatically
- Paths safely escaped to prevent shell injection
