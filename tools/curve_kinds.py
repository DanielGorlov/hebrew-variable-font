"""The three kinds of curve found in Danny's sketches, each on a small tile.

Run from the repo root: python3 -m tools.curve_kinds
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from engine.geometry import KAPPA, Metrics, Shape, build, rect
from tools.proof import render_glyph

ROOT = Path(__file__).resolve().parent.parent
A = (KAPPA, KAPPA)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26,
                       layout_engine=ImageFont.Layout.RAQM)
S = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20,
                       layout_engine=ImageFont.Layout.RAQM)


def tiles():
    # 1. rounding an ink corner (convex shoulder): ח ס ם מ
    t1 = ([rect("roof", 0, 0, 6, 2),
           Shape("stem").move(3, 2).arc((3, 5), 0, 5, tension=A).line(0, 9).line(4, 9).line(4, 2).close()], [])
    # 2. rounding a white corner (ink fills it): foot, counter corners, light ח
    t2 = ([rect("roof", 0, 0, 6, 2), rect("stem", 0, 2, 2, 9), rect("fill", 2, 2, 5, 5)],
          [Shape("w").move(2, 9).line(2, 5).arc((5, 5), 5, 2, tension=A).line(6, 2).line(6, 9).close()])
    # 3. notch: a white quarter disc bitten out of the ink at a corner: ו ת י ל ט
    t3 = ([rect("roof", 0, 0, 6, 2), rect("stem", 0, 2, 6, 9)],
          [Shape("n").move(0, 2).line(2, 2).arc((0, 2), 0, 4, tension=A).close()])
    return [
        ("1. עיגול פינה של דיו", "כתף: ח ס ם מ", t1),
        ("2. עיגול פינה של לבן", "כף רגל, פינות חלל, ח קלה", t2),
        ("3. נגיסה", "ו ת י ל ט ע צ נ", t3),
    ]


def main():
    m = Metrics(rows=9)
    panels = []
    for title, sub, (ink, cuts) in tiles():
        g = render_glyph(build(ink, cuts, m), m, 6, 40, 1, ink=(25, 25, 25))
        out = Image.new("RGB", (g.width + 60, g.height + 110), "white")
        d = ImageDraw.Draw(out)
        d.text((out.width / 2, 30), title, font=F, fill="black", anchor="mm")
        d.text((out.width / 2, 66), sub, font=S, fill=(90, 90, 90), anchor="mm")
        out.paste(g, (30, 100))
        panels.append(out)
    W = sum(p.width for p in panels) + 40 * (len(panels) + 1)
    sheet = Image.new("RGB", (W, max(p.height for p in panels) + 60), "white")
    x = W - 40
    for p in panels:  # right to left
        x -= p.width
        sheet.paste(p, (x, 30))
        x -= 40
    sheet.save(ROOT / "proofs/curve-kinds-v01.png")
    print("wrote proofs/curve-kinds-v01.png")


if __name__ == "__main__":
    main()
