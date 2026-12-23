"""Letters as uniform modules: every piece its own color, no labels, no
guides. Pieces: roof, thin stems (fixed columns from the right edge), fills
(ink between stems), foot, arm, and corners (the square box of every curve,
ink or white).

Run from the repo root: python3 -m tools.modules_map
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from engine.geometry import Metrics, to_skpath
from glyphs import wide11
from glyphs.control import ROOF
from tools import parts_map as pm
from tools.proof import fill_mask
from PIL import ImageFont
SMALL_FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15, layout_engine=ImageFont.Layout.RAQM)

ROOT = Path(__file__).resolve().parent.parent
STEM_COLS = [(0, 1), (5, 6), (10, 11)]  # from the right edge
COLORS = {1: (70, 120, 220), 2: (60, 160, 90), 3: (245, 200, 70), 4: (150, 90, 200),
          5: (225, 85, 70), 6: (30, 170, 175)}
NAMES = {1: "גג", 2: "גזע", 3: "השלמה", 4: "כף רגל", 6: "זרוע", 5: "פינה"}


def dashed(d, a, b, dash=8, gap=6):
    (x0, y0), (x1, y1) = a, b
    n = max(abs(x1 - x0), abs(y1 - y0))
    t = 0
    while t < n:
        e = min(t + dash, n)
        d.line([(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n),
                (x0 + (x1 - x0) * e / n, y0 + (y1 - y0) * e / n)], fill=COLORS[5], width=3)
        t += dash + gap


def arc_boxes(shapes):
    boxes = []
    for sh in shapes:
        cur = sh.start
        for seg in sh.segments:
            p = seg[-1]
            if seg[0] == "C":
                boxes.append((cur, seg[1], seg[2], p))
            cur = p
    return boxes


def panel(title, fn, m, s=34, margin=1, black=False):
    w, ink, cuts = fn()
    W, H = int((w + 2 * margin) * s), int((m.rows + 2 * margin) * s)
    ox = oy = margin * s
    cls = np.zeros((H, W), np.uint8)
    xs = (np.arange(W) - ox) / s
    ys = (np.arange(H) - oy) / s
    for p in ink:
        mk = np.array(fill_mask(to_skpath(p, m), m, s, ox, oy, (W, H)).convert("L")) > 127
        role = pm.role_of(p.name)
        if role in ("stem", "mass"):
            cls[mk] = 2  # stem by default; fills are found below
            continue
        else:
            cls[mk] = {"roof": 1, "foot": 4, "arm": 6}[role]
    cls[(ys < ROOF)[:, None] & (cls > 0)] = 1
    boxes = arc_boxes(ink + cuts)  # corners are drawn as outlines below
    # A notch under the roof (ו ת) is a foot hanging from above: the stem
    # widens from a thin neck through a concave curve, like a foot does.
    for c in cuts:
        if c.name in ("neck", "crotch"):
            xs_c = [c.start[0]] + [seg[-1][0] for seg in c.segments]
            a, b = min(xs_c), max(xs_c)
            col = ((xs >= a) & (xs < b))[None, :] & (ys >= ROOF)[:, None]
            cls[col & (cls == 2)] = 4
    for c in cuts:
        cls[np.array(fill_mask(to_skpath(c, m), m, s, ox, oy, (W, H)).convert("L")) > 127] = 0
    # Fill (השלמה): stem ink in a cube column that is a slot or counter
    # somewhere, i.e. holds white with ink on both sides in the same row.
    ink_any = cls > 0
    left_ink = np.maximum.accumulate(ink_any, axis=1)
    right_ink = np.maximum.accumulate(ink_any[:, ::-1], axis=1)[:, ::-1]
    inner = ~ink_any & left_ink & right_ink & (ys > ROOF + 2)[:, None]  # below a notch under the roof
    for c in range(int(w)):
        x0, x1 = int(ox + c * s + 2), int(ox + (c + 1) * s - 2)
        rows = np.nonzero(inner[:, x0:x1].any(axis=1))[0]
        if inner[:, x0:x1].all(axis=1).any():
            col = cls[rows.max():, int(ox + c * s):int(ox + (c + 1) * s)]  # only under the white
            col[col == 2] = 3
    rgb = np.full((H, W, 3), 255, np.uint8)
    if black:  # final result: plain ink, no pieces
        rgb[cls > 0] = (20, 20, 20)
        return Image.fromarray(rgb)
    for k, col in COLORS.items():
        rgb[cls == k] = col
    edge = np.zeros((H, W), bool)
    for dy, dx in ((0, 1), (1, 0)):
        a, b = cls[: H - dy, : W - dx], cls[dy:, dx:]
        e = (a != b) & (a > 0) & (b > 0)
        edge[: H - dy, : W - dx] |= e
        edge[dy:, dx:] |= e
    rgb[edge] = 255
    img = Image.fromarray(rgb)
    d = ImageDraw.Draw(img)
    for p0, c1, c2, p3 in boxes:  # trace each curve itself
        pts = []
        for i in range(41):
            t = i / 40
            a, b, c, e = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3
            pts.append((ox + s * (a * p0[0] + b * c1[0] + c * c2[0] + e * p3[0]),
                        oy + s * (a * p0[1] + b * c1[1] + c * c2[1] + e * p3[1])))
        d.line(pts, fill=COLORS[5], width=5, joint="curve")
        # the corner piece's straight sides run inside the ink: dashed
        cx, cy = (p0[0] + p3[0]) / 2, (p0[1] + p3[1]) / 2
        for q in ((p0[0], p3[1]), (p3[0], p0[1])):
            tx, ty = q[0] + 0.15 * (cx - q[0]), q[1] + 0.15 * (cy - q[1])
            if cls[int(oy + ty * s), int(ox + tx * s)] == 0:
                continue
            for e in (p0, p3):
                dashed(d, (ox + e[0] * s, oy + e[1] * s), (ox + q[0] * s, oy + q[1] * s))
    out = Image.new("RGB", (W, H + 70), "white")
    ImageDraw.Draw(out).text((W / 2, 34), title, font=pm.TITLE, fill="black", anchor="mm")
    out.paste(img, (0, 70))
    return out


AXES = [  # (axis, what it means, where these letters sit now)
    ("משקל", "כמה לבן נשאר בתוך האות", "בינוני: חלל / חריץ ברוחב 3"),
    ("איזון", "איפה הלבן יושב, היפוך מקצה לקצה בכל אות", "הקצה של הסקיצה המקורית"),
    ("רוחב", "מתיחת האות: רק הגזעים משתנים", "11 קוביות (ו' 4)"),
]


def axes_legend(sheet):
    d = ImageDraw.Draw(sheet)
    x1, y0 = sheet.width - 20, 8
    for i, (axis, meaning, now) in enumerate(AXES):
        y = y0 + i * 24
        d.text((x1, y), f"{axis}: {now}", font=pm.FONT, fill=(20, 20, 20), anchor="ra")
        tw = d.textlength(f"{axis}: {now}", font=pm.FONT)
        d.text((x1 - tw - 14, y + 2), f"({meaning})", font=SMALL_FONT, fill=(120, 120, 120), anchor="ra")


def main():
    m = Metrics()
    tops = [panel(t, fn, m) for t, fn, _ in wide11.LETTERS]
    bottoms = [panel(t, fn, m, black=True) for t, fn, _ in wide11.LETTERS]
    gap = 30
    top_pad = 70
    W = sum(p.width for p in tops) + gap * (len(tops) + 1)
    h1 = max(p.height for p in tops)
    h2 = max(p.height for p in bottoms)
    Hh = top_pad + gap + h1 + gap + h2 + gap
    sheet = Image.new("RGB", (W, Hh + 60), "white")
    x = gap
    for a, b in zip(tops, bottoms):
        sheet.paste(a, (x, top_pad + gap))
        sheet.paste(b, (x, top_pad + gap + h1 + gap))
        x += a.width + gap
    d = ImageDraw.Draw(sheet)
    x = W - 30
    for k in (1, 2, 3, 5, 4, 6):
        if k == 5:
            d.rectangle([x - 22, Hh + 14, x, Hh + 36], outline=COLORS[k], width=4)
        else:
            d.rectangle([x - 22, Hh + 14, x, Hh + 36], fill=COLORS[k])
        d.text((x - 30, Hh + 25), NAMES[k], font=pm.FONT, fill=(40, 40, 40), anchor="rm")
        x -= d.textlength(NAMES[k], font=pm.FONT) + 80
    axes_legend(sheet)
    sheet.save(ROOT / "proofs/modules-v11.png")
    print("wrote", sheet.size)


if __name__ == "__main__":
    main()
