"""Guide lines drawn only on the letters they touch, each labelled.

Run from the repo root: python3 -m tools.guides_map
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from engine.geometry import Metrics, build
from glyphs import control
from tools.proof import fill_mask, render_glyph

ROOT = Path(__file__).resolve().parent.parent
T = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34, layout_engine=ImageFont.Layout.RAQM)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17, layout_engine=ImageFont.Layout.RAQM)
BLUE, GREEN = (40, 110, 230), (0, 150, 85)

H = {2: "גג", 8: "תחתית חלל", 10: "כף רגל", 12: "בסיס מעוגל"}
V = {4: "חריץ", 5: "גוש / חלל", 8: "דופן"}
# letter -> (recipe, horizontal lines it touches, vertical lines it touches)
LETTERS = [
    ("א", control.alef, [2, 8, 10], [4, 5]),
    ("ח", control.het_v4, [2], []),
    ("ס", control.samekh, [2, 8, 12], [5, 8]),
    ("ם", control.mem_final, [2, 8], [5, 8]),
    ("ו", control.vav, [2], []),
    ("ת", control.tav, [2, 10], [4, 5]),
]


def label(d, text, x, y, color, anchor):
    tw = d.textlength(text, font=F)
    if anchor == "rm":
        box = [x - tw - 10, y - 13, x, y + 13]
        tx = x - 5
    else:  # centred above
        box = [x - tw / 2 - 5, y - 13, x + tw / 2 + 5, y + 13]
        tx = x
    d.rounded_rectangle(box, 5, fill="white", outline=color, width=2)
    d.text((tx, y), text, font=F, fill=color, anchor="rm" if anchor == "rm" else "mm")


def panel(name, fn, hs, vs, m, s=30):
    w, ink, cuts = fn()
    left, top = 4, 2  # room for labels, in cubes
    g = render_glyph(build(ink, cuts, m), m, w, s, 1, ink=(130, 130, 130))
    W = int((w + left + 1) * s) + 20
    Hh = int((m.rows + top + 1) * s) + 70
    out = Image.new("RGB", (W, Hh), "white")
    ox, oy = int((left - 1) * s) + 20, int((top - 1) * s) + 70
    out.paste(g, (ox, oy))
    d = ImageDraw.Draw(out)
    d.text((ox + (w + 2) * s / 2, 30), name, font=T, fill="black", anchor="mm")
    x0, x1 = ox + s, ox + (w + 1) * s
    path = build(ink, cuts, m)
    mask = fill_mask(path, m, s, s, s, g.size).load()  # same placement as render_glyph(margin=1)

    def ink_at(px, py):
        px, py = int(px - ox), int(py - oy)
        return 0 <= px < g.width and 0 <= py < g.height and mask[px, py]

    def runs(points):
        out, cur = [], None
        for p, on in points:
            if on and cur is None:
                cur = [p, p]
            elif on:
                cur[1] = p
            elif cur is not None:
                out.append(cur)
                cur = None
        if cur is not None:
            out.append(cur)
        return out

    for y in hs:
        Y = oy + (1 + y) * s
        d.line([(x0 - 10, Y), (x1 + 10, Y)], fill=(170, 200, 245), width=1)
        pts = [(X, ink_at(X, Y - 3) != ink_at(X, Y + 3)) for X in range(int(x0), int(x1) + 1)]
        for a, b in runs(pts):
            d.line([(a, Y), (b, Y)], fill=BLUE, width=6)
        label(d, f"{y} {H[y]}", x0 - 14, Y, BLUE, "rm")
    for k, x in enumerate(vs):
        X = ox + (1 + x) * s
        y0, y1 = oy + s, oy + (m.rows + 1) * s
        d.line([(X, y0 - 10), (X, y1 + 10)], fill=(160, 220, 190), width=1)
        pts = [(Y, ink_at(X - 3, Y) != ink_at(X + 3, Y)) for Y in range(int(y0), int(y1) + 1)]
        for a, b in runs(pts):
            d.line([(X, a), (X, b)], fill=GREEN, width=6)
        label(d, f"{x} {V[x]}", X, oy + s - 26 - 30 * k, GREEN, "mm")
    return out


def main():
    m = Metrics()
    panels = [panel(*row, m) for row in LETTERS][::-1]  # א at the right
    gap = 20
    W = sum(p.width for p in panels) + gap * (len(panels) + 1)
    sheet = Image.new("RGB", (W, max(p.height for p in panels) + 2 * gap), "white")
    x = gap
    for p in panels:
        sheet.paste(p, (x, gap))
        x += p.width + gap
    sheet.save(ROOT / "proofs/guides-map-v01.png")
    print("wrote proofs/guides-map-v01.png", sheet.size)


if __name__ == "__main__":
    main()
