"""Regenerates Howloop's raster icons and default share image from the label mark.

Run from the repo root: python3 scripts/make-icons.py  (needs Pillow)
Outputs into site/static/: favicon.ico, apple-touch-icon.png, assets/logo-512.png, assets/og-default.png
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "site" / "static"
GREEN = (4, 120, 87)
GOLD = (255, 199, 44)
WHITE = (255, 255, 255)


def mark(size, background=True):
    """Draw the label mark at 8x and downsample for smooth edges (64-unit design grid, same shapes as icon.svg)."""
    s = size * 8
    k = s / 64
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if background:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=14 * k, fill=GREEN)
    d.rounded_rectangle([13 * k, 11 * k, 50 * k, 54 * k], radius=4 * k, fill=WHITE)
    d.polygon([(39 * k, 10 * k), (51 * k, 10 * k), (51 * k, 22 * k), (50 * k, 22 * k)], fill=GREEN)
    d.polygon([(39 * k, 11 * k), (50 * k, 22 * k), (39 * k, 22 * k)], fill=GOLD)
    for x0, y0, x1, y1 in [(20, 25, 33, 30), (20, 35, 43, 38), (20, 42, 43, 45)]:
        d.rectangle([x0 * k, y0 * k, x1 * k, y1 * k], fill=GREEN)
    return img.resize((size, size), Image.LANCZOS)


def font(names, size):
    for name in names:
        for folder in ("/usr/share/fonts/truetype/dejavu", "/usr/share/fonts/truetype/liberation"):
            path = Path(folder) / name
            if path.exists():
                return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def main():
    (STATIC / "assets").mkdir(parents=True, exist_ok=True)
    mark(512).save(STATIC / "assets" / "logo-512.png")
    mark(180).convert("RGB").save(STATIC / "apple-touch-icon.png")
    mark(256).save(STATIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

    og = Image.new("RGB", (1200, 630), GREEN)
    d = ImageDraw.Draw(og)
    bold, regular = ["DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf"], ["LiberationSans-Regular.ttf", "DejaVuSans.ttf"]
    og.paste(mark(110, background=False), (72, 78), mark(110, background=False))
    d.text((190, 92), "howloop", font=font(["LiberationSans-Bold.ttf", *bold], 76), fill=WHITE)
    d.text((80, 300), "Make a food label.", font=font(["LiberationSans-Bold.ttf", *bold], 88), fill=WHITE)
    d.text((82, 420), "Free, for small food makers in Australia.", font=font(regular, 42), fill=(222, 242, 233))
    d.rectangle([82, 520, 402, 528], fill=GOLD)
    og.save(STATIC / "assets" / "og-default.png", optimize=True)
    print("Icons and share image written to site/static/")


if __name__ == "__main__":
    main()
