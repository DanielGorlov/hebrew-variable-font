"""ח from one recipe at the four weight/balance points sketched on notebook
page 8, each beside its sketch.

Run from the repo root: python3 -m tools.het_axes_proof
"""
from pathlib import Path

from PIL import Image

from engine.geometry import Metrics, build
from glyphs.control import HET_PAGE8, het_param
from tools.curve_study import panel, row
from tools.proof import render_glyph

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "reference/sketches/2026-12-21_notebook-page-8_v01.jpg"
BOX = {1: (615, 650, 910, 1020), 2: (280, 650, 575, 1020),
       3: (620, 1035, 945, 1430), 4: (270, 1035, 575, 1435)}


def main():
    m = Metrics()
    s, margin = 26, 1
    panels = []
    for n in (1, 2, 4, 3):  # heavy to light
        label, p = HET_PAGE8[n]
        w, ink, cuts = het_param(**p)
        g = render_glyph(build(ink, cuts, m), m, w, s, margin, guides=(0, 2, 15))
        sk = Image.open(PAGE).convert("RGB").crop(BOX[n])
        sk = sk.resize((int(sk.width * g.height / sk.height), g.height))
        info = f"left {p['left']} / white {p['white']} / right {p['right']}"
        panels.append(panel(row([sk, g], gap=8), f"{n}: {label}", [info, ""]))
    top, bot = row(panels[:2]), row(panels[2:])
    out = Image.new("RGB", (max(top.width, bot.width), top.height + bot.height), "white")
    out.paste(top, (0, 0))
    out.paste(bot, (0, top.height))
    out.save(ROOT / "proofs/het-axes-v01.png")
    print("wrote proofs/het-axes-v01.png", out.size)


if __name__ == "__main__":
    main()
