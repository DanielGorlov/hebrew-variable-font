"""Stems + fills study at width 11: one shared column grid (from the right
edge). Thin stems sit in fixed columns; between them a column is either
white (counter / slot) or ink, and ink there is a fill ("השלמה"),
not a separate mass.

Run from the repo root: python3 -m tools.stems_map
"""
from pathlib import Path

from PIL import Image, ImageDraw

from engine.geometry import Metrics, build, to_skpath
from glyphs import wide11
from tools import parts_guides_map as pg
from tools import parts_map as pm
from tools.proof import fill_mask

ROOT = Path(__file__).resolve().parent.parent
STEM_COLS = [(0, 1), (5, 6), (10, 11)]  # from the right edge
GAP_COLS = [(1, 4), (4, 5), (6, 10)]
STEM, FILL = (60, 160, 90), (245, 200, 70)
pm.ROLE["fill"] = ("השלמה", FILL)


def letter_panel(title, fn, labels, m, s=34, margin=1.5):
    w, ink, cuts = fn()
    W, H = int((w + 2 * margin) * s), int((m.rows + 2 * margin) * s)
    ox = oy = margin * s
    img = Image.new("RGB", (W, H), "white")
    body = [p for p in ink if pm.role_of(p.name) in ("stem", "mass")]
    for p in ink:
        if p in body:
            continue
        img.paste(Image.new("RGB", (W, H), pm.ROLE[pm.role_of(p.name)][1]),
                  mask=fill_mask(to_skpath(p, m), m, s, ox, oy, (W, H)))
    for p in body:
        pmask = fill_mask(to_skpath(p, m), m, s, ox, oy, (W, H))
        if w < 5:  # ו: too narrow for the grid, the whole body is one stem
            img.paste(Image.new("RGB", (W, H), STEM), mask=pmask)
            continue
        for cols, color in ((STEM_COLS, STEM), (GAP_COLS, FILL)):
            for a, b in cols:
                x0, x1 = w - b, w - a
                if x1 <= 0:
                    continue
                col = Image.new("L", (W, H), 0)
                ImageDraw.Draw(col).rectangle([ox + max(x0, 0) * s, 0, ox + x1 * s - 1, H], fill=255)
                mk = Image.composite(pmask, Image.new("L", (W, H), 0), col)
                img.paste(Image.new("RGB", (W, H), color), mask=mk)
    for c in cuts:
        img.paste(Image.new("RGB", (W, H), "white"), mask=fill_mask(to_skpath(c, m), m, s, ox, oy, (W, H)))
    d = ImageDraw.Draw(img)
    for i in range(int(w) + 1):
        for j in range(m.rows + 1):
            x, y = ox + i * s, oy + j * s
            d.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=(200, 200, 200))
    for text, x, y, kind in labels:
        color = next((c for n, c in pm.ROLE.values() if n == text), pm.CUT) if kind == "ink" else pm.CUT
        pm.label(d, text, ox + x * s, oy + y * s, color)
    out = Image.new("RGB", (max(W, 140), H + 70), "white")
    ImageDraw.Draw(out).text((out.width / 2, 34), title, font=pm.TITLE, fill="black", anchor="mm")
    out.paste(img, ((out.width - W) // 2, 70))
    return out


LABELS = {
    "ת": [("גזע", 10.5, 6, "ink"), ("השלמה", 8.5, 9, "ink"), ("גזע", 5.5, 5, "ink"), ("חריץ", 6.5, 11, "cut"), ("כף רגל", 2, 13.3, "ink")],
    "ו": [("גזע", 1.5, 9, "ink")],
    "ם": [("גזע", 10.5, 6, "ink"), ("השלמה", 5.5, 11, "ink"), ("גזע", 0.5, 9, "ink"), ("השלמה", 3, 6, "ink"), ("חלל", 8.5, 5.5, "cut")],
    "ח": [("גזע", 10.5, 9, "ink"), ("השלמה", 6.5, 11, "ink"), ("גזע", 5.5, 7, "ink"), ("השלמה", 3, 9, "ink"), ("גזע", 0.5, 11, "ink"), ("חריץ", 8.5, 9, "cut")],
    "ס": [("גזע", 10.5, 6, "ink"), ("השלמה", 5.5, 11, "ink"), ("גזע", 0.5, 9, "ink"), ("השלמה", 3, 6, "ink"), ("חלל", 8.5, 5.5, "cut")],
    "א": [("גזע", 0.5, 2.5, "ink"), ("השלמה", 9, 11, "ink"), ("גזע", 10.5, 6, "ink"), ("חריץ", 6.5, 12, "cut"), ("כף רגל", 3, 13.3, "ink")],
}


def main():
    m = Metrics()
    pg.ALL[0][:] = [2, 4, 5, 7, 8, 10, 12]
    pg.ALL[1][:] = [1, 4, 5, 6, 10]
    pg.H_NAMES[4] = "סוף חריץ"
    pg.V_NAMES.update({1: "", 4: "", 5: "", 6: "", 10: ""})
    pm.letter_panel = letter_panel
    panels = [pg.panel(t, fn, LABELS[t], m) for t, fn, _ in wide11.LETTERS]
    gap = 20
    W = sum(p.width for p in panels) + gap * (len(panels) + 1)
    Hh = max(p.height for p in panels) + 2 * gap
    sheet = Image.new("RGB", (W, Hh + 70), "white")
    x = gap
    for p in panels:
        sheet.paste(p, (x, gap + Hh - 2 * gap - p.height))
        x += p.width + gap
    del pm.ROLE["mass"]
    leg = pm.legend(W)
    d = ImageDraw.Draw(leg)
    pg.dashed(d, (30, 35), (80, 35), width=3)
    d.text((90, 35), "קו עזר", font=pm.FONT, fill=(40, 40, 40), anchor="lm")
    sheet.paste(leg, (0, Hh))
    sheet.save(ROOT / "proofs/stems-fills-v01.png")
    print("wrote", sheet.size)


if __name__ == "__main__":
    main()
