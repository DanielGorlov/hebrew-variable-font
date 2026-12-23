"""Parts map: each control letter with every skeleton part in its own color
and its Hebrew name written on it (spec chapter 3, "letters vs parts").

Run from the repo root: python3 -m tools.parts_map
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from engine.geometry import Metrics, to_skpath
from glyphs import control
from tools.proof import fill_mask

ROOT = Path(__file__).resolve().parent.parent
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 19, layout_engine=ImageFont.Layout.RAQM)
TITLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 44, layout_engine=ImageFont.Layout.RAQM)

ROLE = {  # part role -> (Hebrew name, color)
    "roof": ("גג", (70, 120, 220)),
    "stem": ("גזע", (60, 160, 90)),
    "mass": ("גוש", (235, 145, 50)),
    "foot": ("כף רגל", (150, 90, 200)),
    "arm": ("זרוע", (30, 170, 175)),
}
CUT = (225, 60, 60)  # labels for white parts and joints


def role_of(name):
    if name.startswith("stem"):
        return "stem"
    return {"body": "mass"}.get(name, name)


# letter -> (title, recipe, labels: (text, x, y in cubes, kind)), kind "ink" or "cut"
LETTERS = [
    ("ת", control.tav, [("גג", 4.5, 1, "ink"), ("גזע", 3.5, 5, "ink"), ("גזע", 7, 9, "ink"),
                        ("כף רגל", 1.5, 13.3, "ink"), ("חריץ", 4.5, 11, "cut"),
                        ("מפגש פנימי", 6.6, 3.2, "cut")]),
    ("ו", control.vav, [("גג", 1, 1, "ink"), ("גזע", 1, 9, "ink"), ("כתף", -0.6, 3.6, "cut")]),
    ("ם", control.mem_final, [("גג", 4.5, 1, "ink"), ("גוש", 3, 11, "ink"), ("חלל", 6.5, 5.5, "cut"),
                              ("כתף", 1.3, 3.2, "cut")]),
    ("ח", control.het_v4, [("גג", 5.5, 1, "ink"), ("גזע", 3.5, 9, "ink"), ("גזע", 10.5, 9, "ink"),
                           ("כתף", 1.3, 3.2, "cut"), ("חריץ", 8.5, 9, "cut"),
                           ("מפגש פנימי", 8.6, 3.0, "cut")]),
    ("ס", control.samekh, [("גג", 4.5, 1, "ink"), ("גוש", 3, 11, "ink"), ("חלל", 6.5, 5.5, "cut"),
                           ("כתף", 1.3, 3.2, "cut")]),
    ("א", control.alef, [("גג", 6.5, 1, "ink"), ("גזע", 0.5, 2.5, "ink"), ("זרוע", 2.4, 2.9, "ink"),
                         ("גוש", 7, 10, "ink"), ("כף רגל", 2.5, 13.3, "ink"), ("חריץ", 4.5, 12, "cut")]),
]


def label(d, text, cx, cy, color):
    tw = d.textlength(text, font=FONT)
    pad = 5
    box = [cx - tw / 2 - pad, cy - 13, cx + tw / 2 + pad, cy + 13]
    d.rounded_rectangle(box, 6, fill="white", outline=color, width=2)
    d.text((cx, cy), text, font=FONT, fill=color, anchor="mm")


def letter_panel(title, fn, labels, m, s=34, margin=1.5):
    w, ink, cuts = fn()
    W = int((w + 2 * margin) * s)
    H = int((m.rows + 2 * margin) * s)
    ox, oy = margin * s, margin * s
    img = Image.new("RGB", (W, H), "white")
    for part in ink:
        color = ROLE[role_of(part.name)][1]
        img.paste(Image.new("RGB", (W, H), color), mask=fill_mask(to_skpath(part, m), m, s, ox, oy, (W, H)))
    for c in cuts:
        img.paste(Image.new("RGB", (W, H), "white"), mask=fill_mask(to_skpath(c, m), m, s, ox, oy, (W, H)))
    d = ImageDraw.Draw(img)
    for i in range(int(w) + 1):
        for j in range(m.rows + 1):
            x, y = ox + i * s, oy + j * s
            d.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=(200, 200, 200))
    for text, x, y, kind in labels:
        if kind == "ink":
            color = next(c for n, c in ROLE.values() if n == text)
        else:
            color = CUT
        label(d, text, ox + x * s, oy + y * s, color)
    out = Image.new("RGB", (max(W, 140), H + 70), "white")
    od = ImageDraw.Draw(out)
    od.text((out.width / 2, 34), title, font=TITLE, fill="black", anchor="mm")
    out.paste(img, ((out.width - W) // 2, 70))
    return out


def legend(width):
    img = Image.new("RGB", (width, 70), "white")
    d = ImageDraw.Draw(img)
    items = [(n, c) for n, c in ROLE.values()] + [("חלק לבן / חיבור", CUT)]
    x = width - 30
    for name, color in items:  # right to left
        d.rectangle([x - 22, 24, x, 46], fill=color if color != CUT else "white", outline=color, width=3)
        tw = d.textlength(name, font=FONT)
        d.text((x - 30, 35), name, font=FONT, fill=(40, 40, 40), anchor="rm")
        x -= tw + 80
    return img


def main():
    m = Metrics()
    panels = [letter_panel(t, fn, lb, m) for t, fn, lb in LETTERS]
    gap = 30
    W = sum(p.width for p in panels) + gap * (len(panels) + 1)
    H = max(p.height for p in panels) + 2 * gap
    sheet = Image.new("RGB", (W, H + 70), "white")
    x = gap
    for p in panels:
        sheet.paste(p, (x, gap))
        x += p.width + gap
    sheet.paste(legend(W), (0, H))
    sheet.save(ROOT / "proofs/parts-map-v02.png")
    print("wrote proofs/parts-map-v02.png")


if __name__ == "__main__":
    main()
