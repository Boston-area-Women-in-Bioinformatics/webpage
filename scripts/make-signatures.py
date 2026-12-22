#!/usr/bin/env python3
"""Render handwritten-style signatures for the annual report President's Message.

We use a script font (Dancing Script, SIL Open Font License) instead of anyone's
real signature, so no real signature is published on the site.

Usage:
    pip install pillow
    python3 scripts/make-signatures.py 2026 Yevgenia Lina

Writes public/annual-report/<year>/<name>-signature.png (transparent, black ink;
the page adds `dark:invert` so it shows in dark mode). Embed with a height that
keeps the letters the same size across names, e.g. image height / 2 in px.
"""

import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT_PKG = "@fontsource/dancing-script"
FONT_FILE = "package/files/dancing-script-latin-400-normal.woff"
FONT_SIZE = 120  # renders at 2x; display at half the pixel height
PAD = 8


def fetch_font(workdir: Path) -> Path:
    out = subprocess.run(
        ["npm", "pack", "-q", FONT_PKG], cwd=workdir, check=True, capture_output=True, text=True
    )
    tgz = workdir / out.stdout.strip().splitlines()[-1]
    with tarfile.open(tgz) as tf:
        tf.extract(FONT_FILE, workdir)
    return workdir / FONT_FILE


def render(name: str, font: ImageFont.FreeTypeFont, dest: Path) -> None:
    im = Image.new("RGBA", (1200, 300), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((20, 20), name, fill=(0, 0, 0, 255), font=font)
    left, top, right, bottom = im.getbbox()
    im = im.crop((left - PAD, top - PAD, right + PAD, bottom + PAD))
    im.save(dest, optimize=True)
    print(f"{dest} {im.size[0]}x{im.size[1]} -> embed at height {im.size[1] // 2}px")


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    year, names = sys.argv[1], sys.argv[2:]
    outdir = Path(__file__).resolve().parent.parent / "public" / "annual-report" / year
    outdir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        font = ImageFont.truetype(str(fetch_font(Path(tmp))), FONT_SIZE)
        for name in names:
            render(name, font, outdir / f"{name.lower()}-signature.png")


if __name__ == "__main__":
    main()
