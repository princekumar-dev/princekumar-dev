"""Slice build/_icons_sheet.png and convert each tech logo into crisp 16x16
pixel-art runs for build/pixel-stack.mjs.

    python build/pixelate-icons.py
"""
import json
import os
from PIL import Image, ImageChops, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.path.join(HERE, "_icons_sheet.png")
ORDER = os.path.join(HERE, "_icons_order.json")
OUT = os.path.join(HERE, "pixel-icons.json")

CELL = 128
COLS = 5
GRID = 16
# The sheet is painted on #F7F3EC — that is the colour the margin trim has to
# compare against, because it runs before desaturation.
BG_RGB = (247, 243, 236)
# ...while the pixel grid itself is greyscale, so the backdrop it has to drop
# is PIL's L of the same cream: 0.299/0.587/0.114 over (247,243,236) -> 243.
BG = (243, 243, 243)
# 8, not 12: greyscale white (255) sits exactly 12 away from the backdrop and
# must survive, or the white parts of a logo punch through to the tile.
TOL = 8


def is_bg(r, g, b):
    return abs(r - BG[0]) <= TOL and abs(g - BG[1]) <= TOL and abs(b - BG[2]) <= TOL


def pixelate_cell(tile):
    # Trim background margins around the logo (against the cream it was painted on)
    bg_img = Image.new("RGB", tile.size, BG_RGB)
    diff = ImageChops.difference(tile, bg_img).convert("L")
    bbox = diff.point(lambda v: 255 if v > 14 else 0).getbbox()
    if bbox:
        tile = tile.crop(bbox)

    # Pad to square on BG so aspect ratio is preserved
    w, h = tile.size
    side = max(w, h)
    sq = Image.new("RGB", (side, side), BG_RGB)
    sq.paste(tile, ((side - w) // 2, (side - h) // 2))

    # Downsample to 16x16 with mild sharpening so edges stay crisp
    small = sq.resize((GRID, GRID), Image.Resampling.LANCZOS)
    small = small.filter(ImageFilter.UnsharpMask(radius=0.8, percent=110, threshold=2))

    # Drop the hue: one tonal ladder per logo, so twenty-one marks read as
    # one system instead of twenty-one brands
    small = small.convert("L").convert("RGB")

    # Quantize to 16 colors per icon
    q = small.quantize(colors=16, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    raw_pal = q.getpalette()[: 16 * 3]
    pal = [(raw_pal[i * 3], raw_pal[i * 3 + 1], raw_pal[i * 3 + 2]) for i in range(16)]
    data = list(q.getdata())

    # Emit compact [c, r, "#RRGGBB"] or grouped by color
    by_col = {}
    for r in range(GRID):
        for c in range(GRID):
            rgb = pal[data[r * GRID + c]]
            if is_bg(*rgb):
                continue
            hx = f"#{rgb[0]:02X}{rgb[1]:02X}{rgb[2]:02X}"
            by_col.setdefault(hx, []).append([c, r])
    return by_col


def main():
    with open(ORDER, encoding="utf-8") as f:
        slugs = json.load(f)
    sheet = Image.open(SHEET).convert("RGB")
    icons = {}
    for idx, slug in enumerate(slugs):
        col = idx % COLS
        row = idx // COLS
        box = (col * CELL, row * CELL, (col + 1) * CELL, (row + 1) * CELL)
        icons[slug] = pixelate_cell(sheet.crop(box))

    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"size": GRID, "icons": icons}, f, separators=(",", ":"))
    print(f"pixel-icons.json: {len(icons)} icons ({GRID}x{GRID}) -> {OUT}")


if __name__ == "__main__":
    main()
