"""Parts map at the common width 11 with the shared guide set.
Run from the repo root: python3 -m tools.wide11_map"""
from pathlib import Path

from PIL import Image, ImageDraw

from engine.geometry import Metrics
from glyphs import wide11
from tools import parts_guides_map as pg
from tools import parts_map as pm

ROOT = Path(__file__).resolve().parent.parent


def main():
    m = Metrics()
    pg.ALL[0][:] = [2, 4, 5, 7, 8, 10, 12]
    pg.H_NAMES[4] = "סוף חריץ"
    panels = [pg.panel(t, fn, lb, m) for t, fn, lb in wide11.LETTERS]
    gap = 20
    W = sum(p.width for p in panels) + gap * (len(panels) + 1)
    Hh = max(p.height for p in panels) + 2 * gap
    sheet = Image.new("RGB", (W, Hh + 70), "white")
    x = gap
    for p in panels:
        sheet.paste(p, (x, gap + Hh - 2 * gap - p.height))
        x += p.width + gap
    leg = pm.legend(W)
    d = ImageDraw.Draw(leg)
    pg.dashed(d, (30, 35), (80, 35), width=3)
    d.text((90, 35), "קו עזר", font=pm.FONT, fill=(40, 40, 40), anchor="lm")
    sheet.paste(leg, (0, Hh))
    sheet.save(ROOT / "proofs/wide11-guides-v01.png")
    print("wrote", sheet.size)


if __name__ == "__main__":
    main()
