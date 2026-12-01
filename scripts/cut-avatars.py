#!/usr/bin/env python3
"""Cuts the avatar sheet into one round, transparent WebP per avatar.

    pip install pillow
    python3 scripts/cut-avatars.py

The circles are found in the picture, left to right and top to bottom, so a
redrawn sheet doesn't need new coordinates. The file names are what the app
lists in src/lib/avatars.ts. Keep each face in its place on the sheet: a
shopper's saved choice is a file name.
"""
import sys
from pathlib import Path
from statistics import median

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SHEET = ROOT / "public" / "photos" / "avater-group-e-comm.png"
OUT = ROOT / "public" / "assets" / "avatars"

EXPECTED = 10
SIZE = 320  # square output; the app shows them at 96px or less
INSET = 3  # source pixels trimmed so no white rim is left
SMOOTH = 4  # the mask is drawn this much larger, then scaled down
THRESHOLD = 24  # how far from the background colour counts as drawing


def runs(flags, shortest=20):
    """(start, end) of each stretch of true values; specks are ignored."""
    found, start = [], None
    for index, flag in enumerate([*flags, False]):
        if flag and start is None:
            start = index
        elif not flag and start is not None:
            if index - start >= shortest:
                found.append((start, index))
            start = None
    return found


def occupied(mask, axis):
    """For each column (axis 0) or row (axis 1): is anything drawn in it?"""
    width, height = mask.size
    if axis == 0:
        return [mask.crop((x, 0, x + 1, height)).getbbox() is not None for x in range(width)]
    return [mask.crop((0, y, width, y + 1)).getbbox() is not None for y in range(height)]


def find_circles(sheet):
    background = Image.new("RGB", sheet.size, sheet.getpixel((0, 0)))
    red, green, blue = ImageChops.difference(sheet, background).split()
    strongest = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    mask = strongest.point(lambda value: 255 if value > THRESHOLD else 0)

    circles = []
    for top, bottom in runs(occupied(mask, 1)):
        row = mask.crop((0, top, sheet.width, bottom))
        boxes = [
            mask.crop((left, top, right, bottom)).getbbox()
            for left, right in runs(occupied(row, 0))
        ]
        lefts = [left for left, _ in runs(occupied(row, 0))]
        # Drawn circles are not exactly round, so the height is measured too.
        # Some clothes fade into the white at the bottom, so the row shares the
        # middle one of its bottom edges.
        base = top + median(box[3] for box in boxes)
        for left, box in zip(lefts, boxes):
            circles.append((left + box[0], top + box[1], left + box[2], base))
    return circles


def cut(sheet, circle):
    left, top, right, bottom = circle
    box = (left + INSET, top + INSET, right - INSET, bottom - INSET)
    avatar = sheet.resize((SIZE, SIZE), Image.LANCZOS, box=box).convert("RGBA")
    mask = Image.new("L", (SIZE * SMOOTH, SIZE * SMOOTH), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, SIZE * SMOOTH - 1, SIZE * SMOOTH - 1), fill=255)
    avatar.putalpha(mask.resize((SIZE, SIZE), Image.LANCZOS))
    return avatar


def main():
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else SHEET
    sheet = Image.open(source).convert("RGB")
    circles = find_circles(sheet)
    sizes = [right - left for left, _, right, _ in circles]
    if len(circles) != EXPECTED or max(sizes) - min(sizes) > 0.03 * max(sizes):
        sys.exit(f"Expected {EXPECTED} circles of one size, found sizes {sizes}.")

    OUT.mkdir(parents=True, exist_ok=True)
    for number, circle in enumerate(circles, start=1):
        path = OUT / f"avatar-{number:02}.webp"
        cut(sheet, circle).save(path, "WEBP", quality=90, method=6)
        left, top, right, bottom = circle
        print(f"{path.name}  from ({left}, {top})  {right - left} x {bottom - top:.0f}px")


if __name__ == "__main__":
    main()
