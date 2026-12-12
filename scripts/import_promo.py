"""Encode a new software film and its inline preview. Nothing is uploaded."""
import argparse
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("app", choices=["harbor", "margin"])
parser.add_argument("video", type=Path, help="Final 16:9 export with sound")
parser.add_argument("--poster-time", help="Frame timestamp, e.g. 00:00:04.5")
parser.add_argument("--preview-time", help="Start of the muted excerpt")
parser.add_argument("--preview-length", type=float, default=3.5)
parser.add_argument("--preview-only", action="store_true", help="Keep the current web film and poster")
args = parser.parse_args()
source = args.video.expanduser().resolve(strict=True)
start, still = {"harbor": ("41.47", "43.62"), "margin": ("9.61", "12.98")}[args.app]
if not 0 < args.preview_length <= 5:
    parser.error("Choose a preview duration between 0 and 5 seconds.")

# Do not overwrite a working set of assets until all requested outputs exist.
with tempfile.TemporaryDirectory(dir=ROOT) as directory:
    tmp = Path(directory)
    def encode(filename, *options):
        out = tmp / f"{args.app}-{filename}"
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", *options, out], check=True)
        if not out.is_file() or not 0 < out.stat().st_size < 100 * 1024**2:
            parser.error(f"Invalid or oversized output {filename}. Check timestamps and duration.")

    codec = ["-map_metadata", "-1", "-map_chapters", "-1", "-c:v", "libx264",
             "-pix_fmt", "yuv420p", "-preset", "slow", "-movflags", "+faststart"]
    if not args.preview_only:
        encode("promo.mp4", "-i", source, "-map", "0:v:0", "-map", "0:a:0?",
               "-vf", "fps=30,scale=1600:900:flags=lanczos", *codec, "-crf", "21",
               "-c:a", "aac", "-b:a", "128k")
        encode("poster.webp", "-ss", args.poster_time or still, "-i", source, "-vf",
               "scale=1120:630:flags=lanczos", "-frames:v", "1", "-c:v", "libwebp", "-quality", "92")
    encode("preview.mp4", "-ss", args.preview_time or start, "-i", source, "-t",
           str(args.preview_length), "-an", "-vf", "fps=30,scale=896:504:flags=lanczos",
           *codec, "-crf", "22")
    for asset in tmp.iterdir():
        asset.replace(ROOT / "assets" / asset.name)
print(f"Prepared {args.app}. Check the demo duration and label in index.html.")
