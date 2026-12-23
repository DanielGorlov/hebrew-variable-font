"""Anatomy map: control-letter drafts with numbered parts (numbers = spec chapter 3).

Run from the repo root: python3 -m tools.anatomy_map
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from engine.geometry import Metrics, build
from glyphs import control
from tools.curve_study import panel, row
from tools.proof import render_glyph

ROOT = Path(__file__).resolve().parent.parent
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)

# (letter, [(part number, x, y in cubes)])
MARKS = [
    ("het", control.het_v4, [(1, 5.5, 1), (2, 3.5, 10), (2, 10.5, 10), (5, 8.5, 12), (6, 0.9, 2.9), (7, 7.7, 2.8)]),
    ("samekh", control.samekh, [(1, 3, 1), (3, 4.5, 13), (4, 6.5, 6), (6, 0.9, 2.9), (7, 5.6, 2.8), (9, 2.5, 9)]),
    ("alef", control.alef, [(2, 0.5, 13), (11, 2.2, 1.4), (1, 6.5, 1), (10, 7, 10), (5, 4.5, 13), (8, 2.5, 12)]),
    ("tav", control.tav, [(1, 4.5, 1), (2, 3.5, 6), (2, 7, 10), (5, 4.5, 13), (7, 5.6, 2.6), (8, 1.5, 13)]),
]


def main():
    m = Metrics()
    s, margin = 30, 1
    panels = []
    for name, fn, marks in MARKS:
        w, ink, cuts = fn()
        img = render_glyph(build(ink, cuts, m), m, w, s, margin, ink=(150, 150, 150))
        d = ImageDraw.Draw(img)
        for num, x, y in marks:
            cx, cy = (margin + x) * s, (margin + y) * s
            r = 15
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(230, 60, 60), outline="white", width=2)
            t = str(num)
            tw = d.textlength(t, font=FONT)
            d.text((cx - tw / 2, cy - 12), t, font=FONT, fill="white")
        panels.append(panel(img, name, ["", ""]))
    row(panels).save(ROOT / "proofs/anatomy-map-v03.png")
    print("wrote proofs/anatomy-map-v03.png")


if __name__ == "__main__":
    main()
