"""Pixel grids for the banner and cards — run by build/pixel-header.mjs, or by hand:
    python build/pixelate.py

Computes:
  - photo: {cols, rows, lum[], zone[]} at 92x100 for high-res colored pixel art
      zone: 0 = background wall, 1 = hair/glasses/dark, 2 = skin/face, 3 = shirt
  - name:  {cols, rows, ink[]} for PRINCE R wordmark
  - texts / digits: card headlines & pixel numerals
"""
from collections import deque
import hashlib
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "me.jpeg")
OUT = os.path.join(HERE, "pixel-grid.json")

# --- photo panel -------------------------------------------------------
# 92x100 cells at 3px = 276x300 in the banner — nearly 2x the pixel
# density of the previous 69x75 grid, keeping glasses, eyes, hair texture
# and collar sharp and expressive.
COLS, ROWS = 92, 100
CROP = (177, 0, 567, 430)

# --- wordmark ----------------------------------------------------------
NAME = "PRINCE R"
CELL = 8
MAX_ROWS, MIN_ROWS = 14, 10
AVAIL_W = 724
FONT_CANDIDATES = [
    r"C:\Windows\Fonts\arialbd.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\verdanab.ttf",
]


def _segment_zones(lum_grid, cols, rows):
    """Separate background wall (0), dark hair/glasses (1), skin (2), and shirt (3)."""
    # Edge magnitude on 3x3 neighborhood so flood-fill stops at silhouette edges
    def grad(c, r):
        l = lum_grid[r * cols + max(0, c - 1)]
        ri = lum_grid[r * cols + min(cols - 1, c + 1)]
        u = lum_grid[max(0, r - 1) * cols + c]
        d = lum_grid[min(rows - 1, r + 1) * cols + c]
        return abs(ri - l) + abs(d - u)

    bg = [False] * (cols * rows)
    q = deque()

    # Seed from top edge and upper left/right margins (wall area)
    for c in range(cols):
        if lum_grid[c] >= 120:
            bg[c] = True
            q.append((c, 0))
    for r in range(int(rows * 0.72)):
        for c in (0, cols - 1):
            idx = r * cols + c
            if not bg[idx] and lum_grid[idx] >= 125:
                bg[idx] = True
                q.append((c, r))

    while q:
        c, r = q.popleft()
        for dc, dr in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nc, nr = c + dc, r + dr
            if 0 <= nc < cols and 0 <= nr < rows:
                idx = nr * cols + nc
                if bg[idx]:
                    continue
                # Protect the neck/collar & lower chest trapezoid, let wall flood around shoulders
                in_chest = (nr >= int(rows * 0.88) and 0.12 * cols <= nc <= 0.88 * cols) or (
                    nr >= int(rows * 0.78) and 0.30 * cols <= nc <= 0.70 * cols
                )
                if in_chest:
                    continue
                in_head_box = (0.20 * cols <= nc <= 0.80 * cols) and (0.12 * rows <= nr <= 0.82 * rows)
                thresh = 165 if in_head_box else (142 if nr >= int(rows * 0.72) else 128)
                if lum_grid[idx] >= thresh and grad(nc, nr) < 95:
                    bg[idx] = True
                    q.append((nc, nr))

    zones = [0] * (cols * rows)
    for r in range(rows):
        for c in range(cols):
            idx = r * cols + c
            v = lum_grid[idx]
            if bg[idx]:
                zones[idx] = 0
                continue
            # Shirt / collar at bottom & lower shoulders
            is_collar_band = (r >= int(rows * 0.72) and v >= 115) or (
                r >= int(rows * 0.65) and (c < int(cols * 0.30) or c > int(cols * 0.70)) and v >= 120
            )
            if is_collar_band:
                zones[idx] = 3
            elif v < 74:
                zones[idx] = 1
            else:
                zones[idx] = 2
    return zones


def photo_grid():
    im = Image.open(SRC).convert("L").crop(CROP)
    im = im.filter(ImageFilter.MedianFilter(5))
    im = im.filter(ImageFilter.GaussianBlur(1.0))
    im = im.filter(ImageFilter.UnsharpMask(radius=2.0, percent=155, threshold=2))
    im = ImageOps.autocontrast(im, cutoff=(1, 1))
    im = im.point(lambda v: round(255 * ((v / 255) ** 0.84)))

    small = im.resize((COLS, ROWS), Image.Resampling.BOX)
    lum = list(small.getdata())
    zone = _segment_zones(lum, COLS, ROWS)
    return {"cols": COLS, "rows": ROWS, "lum": lum, "zone": zone}


def name_grid():
    return text_grid(NAME, pick_rows(NAME, MAX_ROWS, MIN_ROWS))


def text_grid(text, rows):
    """Rasterise `text` at `rows` cells tall and threshold to ink cells."""
    font_path = next((p for p in FONT_CANDIDATES if os.path.exists(p)), None)
    if not font_path:
        raise SystemExit("no bold TTF found for the wordmark")

    probe = ImageFont.truetype(font_path, 400)
    canvas = Image.new("L", (9000, 1400), 0)
    ImageDraw.Draw(canvas).text((300, 400), text, font=probe, fill=255)
    bbox = canvas.getbbox()
    if not bbox:
        raise SystemExit(f"text rendered empty: {text!r}")
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    cols = max(1, round((w / h) * rows))
    inked = canvas.crop(bbox).resize((cols, rows), Image.Resampling.BOX)
    px = list(inked.getdata())
    cells = [[c, r] for r in range(rows) for c in range(cols) if px[r * cols + c] >= 115]
    return {"cols": cols, "rows": rows, "ink": cells}


def pick_rows(text, hi, lo):
    font_path = next((p for p in FONT_CANDIDATES if os.path.exists(p)), None)
    probe = ImageFont.truetype(font_path, 400)
    canvas = Image.new("L", (9000, 1400), 0)
    ImageDraw.Draw(canvas).text((300, 400), text, font=probe, fill=255)
    bbox = canvas.getbbox()
    aspect = (bbox[2] - bbox[0]) / (bbox[3] - bbox[1])
    for rows in range(hi, lo - 1, -1):
        if aspect * rows * CELL <= AVAIL_W:
            return rows
    raise SystemExit("wordmark does not fit the column at any row count")


def main():
    if not os.path.exists(SRC):
        raise SystemExit(f"missing source photo: {SRC}")
    photo = photo_grid()
    name = name_grid()
    texts = {}
    manifest = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "_text-manifest.json")
    manifest_hash = None
    if os.path.exists(manifest):
        with open(manifest, encoding="utf-8") as f:
            spec = json.load(f)
        for key, entry in spec["texts"].items():
            texts[key] = text_grid(entry["text"], entry["rows"])
        manifest_hash = hashlib.sha256(
            json.dumps(spec, sort_keys=True).encode()
        ).hexdigest()[:16]

    digits = [text_grid(d, 14) for d in "0123456789"]

    data = {"photo": photo, "name": name, "texts": texts, "digits": digits, "manifest": manifest_hash}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
    print(
        f"photo {photo['cols']}x{photo['rows']} | "
        f"name {name['cols']}x{name['rows']} ({len(name['ink'])} lit) | "
        f"{len(texts)} titles, {len(digits)} digits | "
        f"{os.path.getsize(OUT)} bytes -> {OUT}"
    )


if __name__ == "__main__":
    main()
