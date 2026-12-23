"""Parts map (colored skeleton parts) with the guide lines drawn on top.
Each letter shows only the guides it touches.

Run from the repo root: python3 -m tools.parts_guides_map
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from engine.geometry import Metrics
from tools import parts_map as pm

ROOT = Path(__file__).resolve().parent.parent
SMALL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15, layout_engine=ImageFont.Layout.RAQM)
GUIDE = (20, 20, 20)
H_NAMES = {2: "גג", 8: "תחתית חלל", 10: "כף רגל", 12: "בסיס מעוגל"}
V_NAMES = {4: "חריץ", 5: "גוש/חלל", 8: "דופן"}
GUIDES = {  # title -> (horizontal rows, vertical columns)
    "א": ([2, 8, 10], [4, 5]),
    "ח": ([2], []),
    "ס": ([2, 8, 12], [5, 8]),
    "ם": ([2, 8], [5, 8]),
    "ו": ([2], []),
    "ת": ([2, 10], [4, 5]),
}


def dashed(d, a, b, dash=9, gap=6, width=2):
    (x0, y0), (x1, y1) = a, b
    length = max(abs(x1 - x0), abs(y1 - y0))
    t = 0
    while t < length:
        e = min(t + dash, length)
        f0, f1 = t / length, e / length
        d.line([(x0 + (x1 - x0) * f0, y0 + (y1 - y0) * f0), (x0 + (x1 - x0) * f1, y0 + (y1 - y0) * f1)], fill=GUIDE, width=width)
        t += dash + gap


def tag(d, text, x, y, anchor):
    tw = d.textlength(text, font=SMALL)
    if anchor == "rm":
        box = [x - tw - 10, y - 11, x, y + 11]
        tx = x - 5
    else:
        box = [x - tw / 2 - 5, y - 11, x + tw / 2 + 5, y + 11]
        tx = x
    d.rounded_rectangle(box, 4, fill=GUIDE)
    d.text((tx, y), text, font=SMALL, fill="white", anchor="rm" if anchor == "rm" else "mm")


def panel(title, fn, labels, m, s=34):
    w = fn()[0]
    base = pm.letter_panel(title, fn, labels, m, s=s, margin=1.5)
    hs, vs = GUIDES[title]
    left, top = 3.6 * s, (len(vs) + 0.3) * 26
    out = Image.new("RGB", (int(base.width + left), int(base.height + top)), "white")
    out.paste(base, (int(left), int(top)))
    d = ImageDraw.Draw(out)
    bx = left + (base.width - int((w + 3) * s)) // 2  # letter_panel centres the grid
    ox, oy = bx + 1.5 * s, top + 70 + 1.5 * s
    for y in hs:
        Y = oy + y * s
        dashed(d, (ox - 0.6 * s, Y), (ox + (w + 0.6) * s, Y))
        tag(d, f"{y} {H_NAMES[y]}", ox - 0.7 * s, Y, "rm")
    for k, x in enumerate(vs):
        X = ox + x * s
        dashed(d, (X, oy - 0.6 * s), (X, oy + (m.rows + 0.6) * s))
        tag(d, f"{x} {V_NAMES[x]}", X, 14 + 26 * k, "mm")
        dashed(d, (X, 26 + 26 * k), (X, oy - 0.6 * s), dash=3, gap=4, width=1)
    return out


def main():
    m = Metrics()
    panels = [panel(t, fn, lb, m) for t, fn, lb in pm.LETTERS]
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
    dashed(d, (30, 35), (80, 35), width=3)
    d.text((90, 35), "קו עזר", font=pm.FONT, fill=(40, 40, 40), anchor="lm")
    sheet.paste(leg, (0, Hh))
    sheet.save(ROOT / "proofs/parts-guides-v01.png")
    print("wrote", sheet.size)


if __name__ == "__main__":
    main()
