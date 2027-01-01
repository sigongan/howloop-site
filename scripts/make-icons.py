"""Regenerates Howloop's raster icons and default share image from the ring mark.

Run from the repo root: python3 scripts/make-icons.py  (needs Pillow and fonttools with brotli)
Outputs into site/static/: favicon.ico, apple-touch-icon.png, assets/logo-512.png, assets/og-default.png
"""
import io
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "site" / "static"
RED, BONE, NIGHT = (200, 32, 27), (244, 241, 234), (31, 27, 25)


def mark(size):
    """Draw the mark at 8x and downsample for smooth edges (64-unit design grid, same shapes as icon.svg)."""
    s = size * 8
    k = s / 64
    ring = Image.new("L", (s, s), 0)
    d = ImageDraw.Draw(ring)
    circle = lambda cx, cy, r, fill: d.ellipse([(cx - r) * k, (cy - r) * k, (cx + r) * k, (cy + r) * k], fill=fill)
    circle(31, 33, 20.5, 255)
    circle(31, 33, 11.5, 0)
    circle(49, 14, 8, 0)
    circle(53, 26, 6.5, 0)
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(img).rounded_rectangle([0, 0, s - 1, s - 1], radius=6 * k, fill=RED)
    img.paste(Image.new("RGBA", (s, s), BONE), (0, 0), ring)
    return img.resize((size, size), Image.LANCZOS)


def font(name, size, weight):
    face = instantiateVariableFont(TTFont(STATIC / "assets" / "fonts" / name), {"wght": weight})
    face.flavor = None
    data = io.BytesIO()
    face.save(data)
    data.seek(0)
    return ImageFont.truetype(data, size)


def main():
    mark(512).save(STATIC / "assets" / "logo-512.png")
    mark(180).convert("RGB").save(STATIC / "apple-touch-icon.png")
    mark(256).save(STATIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

    og = Image.new("RGB", (1200, 630), NIGHT)
    d = ImageDraw.Draw(og)
    og.paste(mark(104), (80, 72), mark(104))
    d.text((208, 74), "howloop", font=font("source-serif.woff2", 84, 600), fill=BONE)
    serif = font("source-serif.woff2", 96, 600)
    d.text((80, 262), "You saw the video.", font=serif, fill="white")
    d.text((80, 372), "Here\u2019s the why.", font=serif, fill="white")
    d.text((82, 520), "The long answers behind the NerdBites videos", font=font("source-sans.woff2", 40, 400), fill=BONE)
    d.rectangle([0, 618, 1200, 630], fill=RED)
    og.save(STATIC / "assets" / "og-default.png", optimize=True)
    print("Icons and share image written to site/static/")


if __name__ == "__main__":
    main()
