"""Where things happen in height: the six control letters with every
horizontal edge / curve end marked, to find shared guide lines.

Run from the repo root: python3 -m tools.guides_proof
"""
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from engine.geometry import Metrics, build
from glyphs import control
from tools.proof import render_glyph

ROOT = Path(__file__).resolve().parent.parent
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30,
                       layout_engine=ImageFont.Layout.RAQM)
N = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
LETTERS = [("א", control.alef), ("ח", control.het_v4), ("ס", control.samekh),
           ("ם", control.mem_final), ("ו", control.vav), ("ת", control.tav)]


def feature_heights(ink, cuts):
    """y of every horizontal edge and curve end point (cube units)."""
    ys = set()
    for sh in ink + cuts:
        pts = [sh.start] + [seg[-1] for seg in sh.segments]
        prev = sh.start
        for seg in sh.segments:
            p = seg[-1]
            if seg[0] == "C" or abs(p[1] - prev[1]) < 1e-6:
                ys.add(round(prev[1], 2))
                ys.add(round(p[1], 2))
            prev = p
    return ys


def main():
    m = Metrics()
    s, margin = 30, 1
    count = Counter()
    panels = []
    for name, fn in LETTERS:
        w, ink, cuts = fn()
        ys = sorted(y for y in feature_heights(ink, cuts) if 0 < y < 15)
        count.update(ys)
        g = render_glyph(build(ink, cuts, m), m, w, s, margin, ink=(120, 120, 120))
        d = ImageDraw.Draw(g)
        for y in ys:
            Y = (margin + y) * s
            d.line([(0, Y), (g.width, Y)], fill=(230, 60, 60), width=2)
        out = Image.new("RGB", (g.width, g.height + 60), "white")
        ImageDraw.Draw(out).text((g.width / 2, 30), name, font=F, fill="black", anchor="mm")
        out.paste(g, (0, 60))
        panels.append(out)
    # height ruler on the right
    ruler = Image.new("RGB", (60, panels[0].height), "white")
    d = ImageDraw.Draw(ruler)
    for y in range(16):
        d.text((10, 60 + (margin + y) * s - 9), str(y), font=N, fill=(60, 60, 60))
    panels = panels[::-1] + [ruler]  # Hebrew order: א at the right
    gap = 24
    W = sum(p.width for p in panels) + gap * (len(panels) + 1)
    sheet = Image.new("RGB", (W, max(p.height for p in panels) + 2 * gap), "white")
    x = gap
    for p in panels:
        sheet.paste(p, (x, gap))
        x += p.width + gap
    sheet.save(ROOT / "proofs/guides-now-v01.png")
    print("wrote proofs/guides-now-v01.png")
    print(sorted(count.items()))


if __name__ == "__main__":
    main()
