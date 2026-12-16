"""Pixelate build/journey-map.jpg into a crisp 156x104 64-color pixel-art grid
with flood-filled outer background mask so dark mode maps only the outer
canvas to obsidian while keeping the stepping-stone tiles bright.

    python build/pixelate-crest.py
"""
from collections import deque
import json
import os
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "journey-map.jpg")
OUT = os.path.join(HERE, "crest-grid.json")

COLS, ROWS = 156, 104


def flood_outer_bg(rgb_img):
    """Flood-fill outer canvas + soft peach corner blobs from the 4 corners."""
    px = rgb_img.load()
    w, h = rgb_img.size

    def lum(x, y):
        r, g, b = px[x, y]
        return 0.2126 * r + 0.7152 * g + 0.0722 * b

    def is_bg_pixel(x, y):
        r, g, b = px[x, y]
        l = 0.2126 * r + 0.7152 * g + 0.0722 * b
        # Warm cream & soft peach background tones (high luminance, warm tint)
        return l >= 212 and r >= b

    bg = [0] * (w * h)
    q = deque()
    for sx, sy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if is_bg_pixel(sx, sy):
            bg[sy * w + sx] = 1
            q.append((sx, sy))

    while q:
        x, y = q.popleft()
        l0 = lum(x, y)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not bg[idx] and is_bg_pixel(nx, ny) and abs(lum(nx, ny) - l0) < 28:
                    bg[idx] = 1
                    q.append((nx, ny))
    return bg


def main():
    if not os.path.exists(SRC):
        raise SystemExit(f"missing {SRC}")

    im = Image.open(SRC).convert("RGB")
    small = im.resize((COLS, ROWS), Image.Resampling.LANCZOS)
    small = small.filter(ImageFilter.UnsharpMask(radius=1.0, percent=125, threshold=3))
    # greyscale, like every other grid this build emits
    small = small.convert("L").convert("RGB")

    bg_mask = flood_outer_bg(small)

    # 64 colors via FASTOCTREE preserves blue cloud, green servers, gold trophy & coral tiles
    q = small.quantize(colors=64, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    raw_pal = q.getpalette()[: 64 * 3]
    palette = [
        f"#{raw_pal[i * 3]:02X}{raw_pal[i * 3 + 1]:02X}{raw_pal[i * 3 + 2]:02X}"
        for i in range(64)
    ]

    cells = list(q.getdata())
    data = {
        "cols": COLS,
        "rows": ROWS,
        "palette": palette,
        "bgMask": bg_mask,
        "cells": cells,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
    print(f"crest-grid {COLS}x{ROWS} | {len(palette)} colors | {sum(bg_mask)} bg cells -> {OUT}")


if __name__ == "__main__":
    main()
