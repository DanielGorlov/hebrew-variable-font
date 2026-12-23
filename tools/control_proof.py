"""Proof sheet for the control-letter drafts: each draft beside its sketch.

Run from the repo root: python3 -m tools.control_proof
"""
from pathlib import Path

from PIL import Image

from engine.geometry import Metrics, build
from glyphs.control import LETTERS
from tools.curve_study import panel, row
from tools.proof import render_glyph

ROOT = Path(__file__).resolve().parent.parent

# Crop boxes (pixels, full-resolution page) around each sketch.
SKETCH_BOX = {
    "alef": ("page-2.jpg", (60, 145, 335, 610)),
    "het": ("2026-12-21_notebook-page-8_v01.jpg", (615, 650, 910, 1020)),
    "samekh": ("2026-12-21_notebook-page-8_v01.jpg", (290, 255, 560, 600)),
    "memfinal": ("2026-12-21_notebook-page-8_v01.jpg", (610, 255, 870, 600)),
    "vav": ("page-6.jpg", (470, 760, 680, 1140)),
    "tav": ("page-6.jpg", (450, 1140, 750, 1520)),
}
HE = {"alef": "alef", "het": "het", "samekh": "samekh", "memfinal": "final mem", "vav": "vav", "tav": "tav"}


def main():
    m = Metrics()
    s, margin = 28, 1
    guides = (0, 2, 15)
    panels = []
    for name, (uni, fn, page) in LETTERS.items():
        w, ink, cuts = fn()
        g = render_glyph(build(ink, cuts, m), m, w, s, margin, guides=guides)
        pg, box = SKETCH_BOX[name]
        sk = Image.open(ROOT / "reference/sketches" / pg).crop(box)
        sk = sk.resize((int(sk.width * g.height / sk.height), g.height))
        both = row([sk, g], gap=8)
        panels.append(panel(both, HE[name], [f"{w} x 15 cubes", ""]))
    top = row(panels[:3])
    bot = row(panels[3:])
    W = max(top.width, bot.width)
    out = Image.new("RGB", (W, top.height + bot.height), "white")
    out.paste(top, (0, 0))
    out.paste(bot, (0, top.height))
    out.save(ROOT / "proofs/control-drafts-v03.png")
    print("wrote proofs/control-drafts-v03.png", out.size)


if __name__ == "__main__":
    main()
