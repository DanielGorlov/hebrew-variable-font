"""Curve study: the same test shape with different curve families.

Run from the repo root: python3 -m tools.curve_study
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from engine.geometry import KAPPA, Metrics, Shape, rect, subtract, to_skpath, union
from glyphs import alef_danny_ai as alef
from tools.proof import render_glyph

ROOT = Path(__file__).resolve().parent.parent
BOLD = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
REG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 19)


def test_shape(m, rx, ry, tension):
    """Roof + two stems; the counter's top-left corner is the curve under test."""
    counter = (
        Shape("counter").move(3, 12).line(3, 2 + ry)
        .arc((3 + rx, 2 + ry), 3 + rx, 2, tension=tension)
        .line(6, 2).line(6, 12).close()
    )
    return subtract(to_skpath(rect("block", 0, 0, 8, 12), m), counter, m)


def panel(img, tag, lines):
    W = img.width
    head = Image.new("RGB", (W, 100), "white")
    d = ImageDraw.Draw(head)
    d.text((20, 10), tag, font=BOLD, fill="black")
    for i, t in enumerate(lines):
        d.text((20, 44 + i * 24), t, font=REG, fill=(90, 90, 90))
    out = Image.new("RGB", (W, img.height + 100), "white")
    out.paste(head, (0, 0))
    out.paste(img, (0, 100))
    return out


def row(panels, gap=20):
    W = sum(p.width for p in panels) + gap * (len(panels) + 1)
    H = max(p.height for p in panels) + 2 * gap
    out = Image.new("RGB", (W, H), "white")
    x = gap
    for p in panels:
        out.paste(p, (x, gap))
        x += p.width + gap
    return out


def natural_alef(m):
    """Same parts as Danny's file, with the sweeps stretched toward the sketch."""
    flow = (0.80, 0.40)  # long handle where a curve leaves a straight stem
    stem = rect("stem", 0, 0, 1, 12)
    foot = rect("foot", 1, 8, 3, 12)
    fillet = Shape("fillet").move(1, 4).line(1, 8).line(3, 8).arc((3, 4), 1, 4, tension=(0.45, 0.75)).close()
    arm = (Shape("arm").move(1, 5).arc((4, 5), 4, 0, tension=flow)
           .line(8, 0).line(8, 2).line(4, 2).arc((4, 4), 1, 4, tension=(0.6, 0.6)).close())
    mass = (Shape("mass").move(1, 3).line(5, 3).arc((5, 6), 8, 6, tension=(0.62, 0.62))
            .line(8, 12).line(4, 12).line(4, 9).arc((1, 9), 1, 3, tension=(0.80, 0.45)).close())
    return union([stem, foot, fillet, arm, mass], m)


def main():
    m = Metrics(rows=12)
    s, margin = 32, 1
    k = KAPPA
    variants = [
        ("A", ["circle r=3", "pure geometry"], 3, 3, (k, k)),
        ("B", ["ellipse 3x8", "pure geometry"], 3, 8, (k, k)),
        ("C", ["ellipse 3x8, tense", "squarer (superellipse)"], 3, 8, (0.78, 0.78)),
        ("D", ["ellipse 3x8, flowing", "leaves the stem slowly"], 3, 8, (0.85, 0.35)),
        ("E", ["ellipse 3x8, flowing", "leaves the roof slowly"], 3, 8, (0.35, 0.85)),
    ]
    panels = []
    for tag, lines, rx, ry, t in variants:
        img = render_glyph(test_shape(m, rx, ry, t), m, 8, s, margin)
        panels.append(panel(img, tag, lines))
    out_dir = ROOT / "proofs"
    row(panels).save(out_dir / "curve-families-v02.png")

    # The alef: sketch vs Danny's geometric file vs a "natural" version.
    s2 = 40
    sketch = Image.open(ROOT / "reference/sketches/page-2.jpg")
    sc = sketch.width / 497
    sk = sketch.crop((int(240 * sc), int(85 * sc), int(385 * sc), int(335 * sc)))
    target_h = (m.rows + 2 * margin) * s2
    sk = sk.resize((int(sk.width * target_h / sk.height), target_h))
    geo = render_glyph(union(alef.parts(3), m), m, alef.WIDTH, s2, margin)
    nat = render_glyph(natural_alef(m), m, alef.WIDTH, s2, margin)
    row([
        panel(sk, "1", ["sketch, page 2", ""]),
        panel(geo, "2", ["Danny's Illustrator file", "circles only"]),
        panel(nat, "3", ["same parts, natural curves", "ellipses + flowing tension"]),
    ]).save(out_dir / "alef-curves-v02.png")
    print("wrote proofs/curve-families-v02.png, proofs/alef-curves-v02.png")


if __name__ == "__main__":
    main()
