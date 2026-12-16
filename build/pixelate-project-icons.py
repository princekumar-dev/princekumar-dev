"""Convert mseclogo.png, LogiPilot, and BusyBot icons into 16x16 pixel-art
sprites for build/pixel-projects.mjs.

    python build/pixelate-project-icons.py
"""
import json
import os
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
MSEC_PNG = os.path.join(HERE, "mseclogo.png")
SHEET = os.path.join(HERE, "_proj_icons.png")
OUT = os.path.join(HERE, "pixel-project-icons.json")

GRID = 16


def quantize_to_dict(im, strip_white=False):
    small = im.resize((GRID, GRID), Image.Resampling.LANCZOS)
    small = small.filter(ImageFilter.UnsharpMask(radius=0.8, percent=115, threshold=2))
    # Greyscale first: project marks land on the same tonal ladder as the
    # portrait and the stack logos instead of keeping their brand colours
    small = small.convert("L").convert("RGB")
    q = small.quantize(colors=16, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    raw_pal = q.getpalette()[: 16 * 3]
    pal = [(raw_pal[i * 3], raw_pal[i * 3 + 1], raw_pal[i * 3 + 2]) for i in range(16)]
    data = list(q.getdata())

    by_col = {}
    for r in range(GRID):
        for c in range(GRID):
            rgb = pal[data[r * GRID + c]]
            if strip_white and rgb[0] >= 240 and rgb[1] >= 240 and rgb[2] >= 240:
                continue
            hx = f"#{rgb[0]:02X}{rgb[1]:02X}{rgb[2]:02X}"
            by_col.setdefault(hx, []).append([c, r])
    return by_col


def msec_icon():
    im = Image.open(MSEC_PNG).convert("RGBA")
    # Composite onto white, pad to square, resize to 16x16
    bg = Image.new("RGB", im.size, (255, 255, 255))
    bg.paste(im, mask=im.split()[3])
    w, h = bg.size
    side = max(w, h)
    sq = Image.new("RGB", (side, side), (255, 255, 255))
    sq.paste(bg, ((side - w) // 2, (side - h) // 2))
    return quantize_to_dict(sq, strip_white=True)


def main():
    sheet = Image.open(SHEET).convert("RGB")
    icons = {
        "msec": msec_icon(),
        "logipilot": quantize_to_dict(sheet.crop((0, 0, 128, 128)), strip_white=False),
        "busybot": quantize_to_dict(sheet.crop((128, 0, 256, 128)), strip_white=False),
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"size": GRID, "icons": icons}, f, separators=(",", ":"))
    print(f"pixel-project-icons.json: {list(icons.keys())} ({GRID}x{GRID}) -> {OUT}")


if __name__ == "__main__":
    main()
