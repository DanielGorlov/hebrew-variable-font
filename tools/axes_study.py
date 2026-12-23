"""Axis study: checks that the lab letters really interpolate, and builds a trial variable font.

Run from the repo root: python3 -m tools.axes_study [out-dir]
"""
import json
import sys
from pathlib import Path

import pathops
from fontTools.cu2qu import curves_to_quadratic
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib import instancer
from fontTools.varLib.models import VariationModel

from glyphs.lab_axes import H, MASTERS, ORDER, letters, outline

ROOT = Path(__file__).resolve().parent.parent
LAB = ROOT / "lab/versions/2026-12-24-v7-axes-base.json"
UNIT = 590 / 15
SIDE = 1  # cubes of white on each side
AXES = [("wght", 300, 900, 900, "Weight"), ("wdth", 82, 100, 127, "Width"), ("BALN", 0, 0, 100, "Balance")]
NAMES = dict(zip(ORDER, "alef gimel dalet vav het kaf mem finalmem nun samekh resh tav".split()))
TOL = 1e-3


def contours(path):
    """[[("L"|"C", start, points)]], without zero-length or split straight segments, from a fixed start."""
    rec, out, cur = RecordingPen(), [], None
    path.draw(rec)
    for op, args in rec.value:
        if op == "moveTo":
            segs, first, cur = [], args[0], args[0]
        elif op in ("lineTo", "curveTo"):
            if max(abs(args[-1][i] - cur[i]) for i in (0, 1)) > TOL:
                segs.append(("L" if op == "lineTo" else "C", cur, args))
                cur = args[-1]
        else:
            if max(abs(first[i] - cur[i]) for i in (0, 1)) > TOL:
                segs.append(("L", cur, (first,)))
            i = 0
            while i < len(segs):
                a, b = segs[i - 1], segs[i]
                if a[0] == b[0] == "L" and any(abs(a[1][k] - b[1][k]) < TOL > abs(b[1][k] - b[2][-1][k]) for k in (0, 1)):
                    segs[i] = ("L", a[1], b[2])
                    del segs[i - 1]
                    i = 0
                else:
                    i += 1
            key = lambda s: (round(s[1][1], 2), round(-s[1][0], 2))
            n = min(range(len(segs)), key=lambda j: key(segs[j]))
            out.append(segs[n:] + segs[:n])
    return sorted(out, key=lambda c: (round(c[0][1][1], 2), round(-c[0][1][0], 2)))


def structure(cs):
    return "/".join("".join(s[0] for s in c) for c in cs)


def to_units(p):
    return ((p[0] + SIDE) * UNIT, (H - p[1]) * UNIT)


def glyphs_of(sets):
    """The same letter at every master -> TrueType glyphs that share their points."""
    pens = [TTGlyphPen(None) for _ in sets]
    for parts in zip(*sets):
        for pen, c in zip(pens, parts):
            pen.moveTo(to_units(c[0][1]))
        for segs in zip(*parts):
            if segs[0][0] == "L":
                for pen, s in zip(pens, segs):
                    pen.lineTo(to_units(s[2][0]))
            else:
                quads = curves_to_quadratic([[to_units(p) for p in (s[1], *s[2])] for s in segs], [0.4] * len(segs))
                for pen, q in zip(pens, quads):
                    pen.qCurveTo(*q[1:])
        for pen in pens:
            pen.closePath()
    return [pen.glyph(dropImpliedOnCurves=False) for pen in pens]


def check_lab():
    """The recipe at its default is Danny's lab letter, with no difference in area."""
    lab = {l["n"]: l for l in json.loads(LAB.read_text())}
    for name, (width, parts) in letters().items():
        drawn = [("rect", p["mode"], p["x"], p["y"], p["w"], p["h"]) if p["t"] == "rect"
                 else (p["t"], p["mode"], p["x"], p["y"], p["rx"], p["q"]) for p in lab[name]["p"]]
        diff = abs(pathops.op(outline(drawn), outline(parts), pathops.PathOp.XOR).area)
        assert diff < 1e-3 and width == lab[name]["w"], f"{name} differs from the lab by {diff}"


def build(out):
    points = list(MASTERS)
    drawn = [letters(*MASTERS[p]) for p in points]
    fb = FontBuilder(1000, isTTF=True)
    order = [".notdef", "space"] + [NAMES[c] for c in ORDER]
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({32: "space", **{ord(c): NAMES[c] for c in ORDER}})
    glyf, metrics, deltas = {}, {}, {}
    model = VariationModel([{a: v for a, v in zip("lwb", p) if v} for p in points], axisOrder=list("lwb"))
    tag = {"l": "wght", "w": "wdth", "b": "BALN"}
    for c in ORDER:
        sets = [contours(outline(d[c][1])) for d in drawn]
        kinds = {structure(s) for s in sets}
        assert len(kinds) == 1, f"{c} is not built the same way at every master: {kinds}"
        gs = glyphs_of(sets)
        adv = [round((d[c][0] + 2 * SIDE) * UNIT) for d in drawn]
        coords = [GlyphCoordinates(list(g.coordinates) + [(0, 0), (a, 0), (0, 0), (0, 0)]) for g, a in zip(gs, adv)]
        glyf[NAMES[c]], metrics[NAMES[c]] = gs[0], (adv[0], min(x for x, _ in gs[0].coordinates))
        deltas[NAMES[c]] = [
            TupleVariation({tag[a]: (-1.0, -1.0, 0.0) if (v[1] < 0 or a == "l") else (0.0, 1.0, 1.0)
                            for a, v in support.items()}, [(round(x), round(y)) for x, y in d])
            for support, d in zip(model.supports[1:], model.getDeltas(coords)[1:])
        ]
    empty = TTGlyphPen(None).glyph()
    fb.setupGlyf({".notdef": empty, "space": empty, **glyf})
    fb.setupHorizontalMetrics({".notdef": (500, 0), "space": (round(5 * UNIT), 0), **metrics})
    fb.setupHorizontalHeader(ascent=740, descent=-190)
    fb.setupNameTable({"familyName": "HVF Axis Study", "styleName": "Black"})
    fb.setupOS2(sTypoAscender=740, sTypoDescender=-190, usWinAscent=740, usWinDescent=190, usWeightClass=900)
    fb.setupPost()
    fb.setupFvar(AXES, [])
    fb.setupGvar({".notdef": [], "space": [], **deltas})
    path = out / "HVF-axis-study.ttf"
    fb.save(path)
    return path


def check_between(path):
    """Halfway points of the real font against letters drawn there directly. Returns the worst share of ink that differs."""
    from fontTools.ttLib import TTFont
    worst = (0, "")
    for loc, args in {(600, 100, 0): (5, 5, 10, 5, 0), (900, 113.5, 0): (8.5, 3, 8, 3, 0),
                      (600, 113.5, 0): (5.75, 5.75, 10, 5, 0), (900, 100, 50): (7, 3, 8, 3, 2)}.items():
        font = instancer.instantiateVariableFont(TTFont(path), dict(zip(("wght", "wdth", "BALN"), loc)))
        gs = font.getGlyphSet()
        for c, (w, parts) in letters(*args).items():
            real = pathops.Path()
            gs[NAMES[c]].draw(real.getPen(glyphSet=gs))
            want = pathops.Path()
            outline(parts).transform(UNIT, 0, 0, -UNIT, SIDE * UNIT, H * UNIT).draw(want.getPen())
            real.simplify()
            want.simplify()
            diff = abs(pathops.op(real, want, pathops.PathOp.XOR).area) / abs(want.area)
            worst = max(worst, (diff, f"{c} {loc}"))
    return worst


if __name__ == "__main__":
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "build"
    out.mkdir(exist_ok=True)
    check_lab()
    print("default = lab letters: ok")
    font = build(out)
    print(f"{len(ORDER)} letters interpolate over {len(MASTERS)} masters: ok ->", font)
    print("worst difference between the axes and direct drawing: %.2f%% (%s)" % (100 * (w := check_between(font))[0], w[1]))
