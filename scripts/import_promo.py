"""Prepare a selected app video for the static website. Nothing is uploaded."""
import argparse
from pathlib import Path
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("app", choices=["harbor", "margin"])
parser.add_argument("video", type=Path, help="Path to the final exported video")
parser.add_argument("--poster-time", help="Frame timestamp, e.g. 00:00:04.5")
args = parser.parse_args()
source = args.video.expanduser().resolve(strict=True)
page = ROOT / "index.html"
html = page.read_text(encoding="utf-8")
app = args.app
name = app.title()
stem = f"assets/{app}-promo"
start = html.index("\n", html.index(f'<article id="{app}"')) + 1
end = html.index('        <div class="app-info">', start)
old = html[start:end]
if not (old.strip().startswith(('<img class="app-icon"', '<span class="app-initial"'))
        or f'src="{stem}.mp4"' in old):
    parser.error(f"Unexpected {name} markup. Check index.html before replacing the preview.")

preview = f'''        <div class="showcase" data-label="{name}" role="group" aria-label="{name} video">
          <a class="visual" href="{stem}.mp4" data-dialog="demo" aria-label="Watch the {name} demo">
            <video muted playsinline preload="none" poster="{stem}.webp" src="{stem}.mp4" data-name="Demo" aria-label="{name} demo"></video>
            <span class="play"><svg class="icon" aria-hidden="true"><use href="#play"/></svg></span>
          </a>
        </div>
'''

# Finish both encodes before replacing anything in the checkout.
with tempfile.TemporaryDirectory(dir=ROOT) as directory:
    video = Path(directory) / "demo.mp4"
    poster = Path(directory) / "poster.webp"
    ffmpeg = ["ffmpeg", "-nostdin", "-loglevel", "error"]
    scale = "scale='min(iw,1600)':'min(ih,900)':force_original_aspect_ratio=decrease:force_divisible_by=2"
    subprocess.run(ffmpeg + [
        "-i", str(source), "-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1",
        "-map_chapters", "-1", "-vf", scale, "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-crf", "21", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", video,
    ], check=True)
    if video.stat().st_size > 100 * 1024**2:
        parser.error("The compressed video exceeds GitHub’s 100 MiB limit. Use a shorter export.")
    seek = ["-ss", args.poster_time] if args.poster_time else []
    frame = "scale='min(iw,960)':-2" + ("" if seek else ",thumbnail=100")
    subprocess.run(ffmpeg + seek + [
        "-i", video, "-vf", frame, "-frames:v", "1", "-c:v", "libwebp", "-quality", "86", poster,
    ], check=True)
    if not poster.is_file() or not poster.stat().st_size:
        parser.error("No poster frame. Choose a timestamp inside the clip.")
    video.replace(ROOT / f"{stem}.mp4")
    poster.replace(ROOT / f"{stem}.webp")
    page.write_text(html[:start] + preview + html[end:], encoding="utf-8")
print(f"Prepared {name} in #software. Preview the video and poster before publishing.")
