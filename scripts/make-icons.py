"""Regenerates Howloop's raster icons and default share image from the NerdBites channel logo.

Run from the repo root: python3 scripts/make-icons.py  (needs Pillow and fonttools with brotli)
Outputs into site/static/: favicon.ico, apple-touch-icon.png, assets/logo-512.png, assets/og-default.png
"""
import io
import re
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "site" / "static"
RED, BONE, NIGHT = (200, 32, 27), (244, 241, 234), (31, 27, 25)


def points(path):
    """Turn the SVG paths of the logo (M, H, V, L, h, v, l, C, z) into polygons."""
    out, cur, x, y = [], [], 0.0, 0.0
    for cmd, args in re.findall(r"([MHVLChvlz])([^MHVLChvlz]*)", path):
        n = [float(v) for v in re.findall(r"-?[\d.]+", args)]
        if cmd == "z":
            out.append(cur); cur = []
        elif cmd == "M":
            x, y = n; cur = [(x, y)]
        elif cmd in "Hh":
            x = n[0] + (x if cmd == "h" else 0); cur.append((x, y))
        elif cmd in "Vv":
            y = n[0] + (y if cmd == "v" else 0); cur.append((x, y))
        elif cmd in "Ll":
            x, y = (n[0], n[1]) if cmd == "L" else (x + n[0], y + n[1]); cur.append((x, y))
        else:
            p = [(x, y), (n[0], n[1]), (n[2], n[3]), (n[4], n[5])]
            for k in range(1, 41):
                t = k / 40; c = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3)
                cur.append(tuple(sum(w * q[i] for w, q in zip(c, p)) for i in (0, 1)))
            x, y = p[3]
    return out


def mark(size, name="icon.svg"):
    """Draw the NerdBites channel logo from its SVG at 4x and downsample for smooth edges."""
    svg = (STATIC / "assets" / name).read_text()
    vx, vy, vw, _ = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg)[1].split()]
    s = size * 4 if size > 100 else size * 16
    k = s / vw
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if "<rect" in svg:
        d.rectangle([0, 0, s, s], fill="#0f1110")
    for tag in re.findall(r"<(?:circle|path)[^>]+>", svg):
        get = lambda a: (re.search(rf' {a}="([^"]+)"', tag) or [None, None])[1]
        width = float(get("stroke-width") or 0) * k
        if "<circle" in tag:
            cx, cy, r = [(float(get("cx")) - vx) * k, (float(get("cy")) - vy) * k, float(get("r")) * k]
            box = lambda q: [cx - q, cy - q, cx + q, cy + q]
            if get("fill") != "none":
                d.ellipse(box(r), fill=get("fill"))
            d.ellipse(box(r + width / 2), outline=get("stroke"), width=max(1, round(width)))
        elif get("stroke"):
            for x, y, way, n in re.findall(r"M([\d.]+) ([\d.]+)([vh])([\d.]+)", get("d")):
                x, y, n = (float(x) - vx) * k, (float(y) - vy) * k, float(n) * k
                d.line([x, y, x + (n if way == "h" else 0), y + (n if way == "v" else 0)], fill=get("stroke"), width=max(1, round(width)))
        else:
            hole = Image.new("L", (s, s), 0)
            for i, poly in enumerate(points(get("d"))):
                ImageDraw.Draw(hole).polygon([((x - vx) * k, (y - vy) * k) for x, y in poly], fill=0 if i else 255)
            img.paste(Image.new("RGBA", (s, s), get("fill")), (0, 0), hole)
    return img.resize((size, size), Image.LANCZOS)


def font(name, size, weight):
    face = instantiateVariableFont(TTFont(STATIC / "assets" / "fonts" / name), {"wght": weight})
    face.flavor = None
    data = io.BytesIO()
    face.save(data)
    data.seek(0)
    return ImageFont.truetype(data, size)


def main():
    mark(512, "logo.svg").convert("RGB").save(STATIC / "assets" / "logo-512.png")
    mark(180, "logo.svg").convert("RGB").save(STATIC / "apple-touch-icon.png")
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
