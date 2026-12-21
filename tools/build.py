"""Build: recipes -> one-outline glyphs -> rule check -> UFO -> TTF.

Run from the repo root: python3 -m tools.build
"""
import sys
from pathlib import Path

import ufoLib2
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen  # noqa: F401  (kept for later masters)
from ufo2ft import compileTTF

from engine.geometry import Metrics, union
from glyphs import alef_danny_ai as alef  # 8x12 import of Danny's .ai; control.py drafts are not built until the spec is approved

ROOT = Path(__file__).resolve().parent.parent
SIDEBEARING = 40  # placeholder until spacing is derived from control words

# name, unicode, module, recipe options
GLYPHS = [("alef", 0x05D0, alef, {"counter_radius": 3})]


def check_rules(name, path):
    """Rules that must hold on the final outline, not just the recipe."""
    errors = []
    rec = RecordingPen()
    path.draw(rec)
    cur = None
    for op, args in rec.value:
        if op == "moveTo":
            cur = args[0]
        elif op == "lineTo":
            p = args[0]
            if abs(p[0] - cur[0]) > 0.01 and abs(p[1] - cur[1]) > 0.01:
                errors.append(f"{name}: diagonal edge {cur} -> {p}")
            cur = p
        elif op == "curveTo":
            cur = args[-1]
    contours = sum(1 for op, _ in rec.value if op == "moveTo")
    return errors, contours


def main():
    m = Metrics(rows=12)
    font = ufoLib2.Font()
    info = font.info
    info.familyName, info.styleName = "HVF Proof", "Regular"
    info.unitsPerEm = m.upm
    info.ascender, info.descender = m.ascender, m.descender
    info.xHeight = info.capHeight = m.letter_height
    all_errors = []
    for name, uni, mod, opts in GLYPHS:
        path = union(mod.parts(**opts), m)
        errors, contours = check_rules(name, path)
        all_errors += errors
        g = font.newGlyph(name)
        g.unicodes = [uni]
        g.width = round(mod.WIDTH * m.cube + 2 * SIDEBEARING)
        rec = RecordingPen()
        path.draw(rec)
        from fontTools.pens.transformPen import TransformPen
        rec.replay(TransformPen(g.getPen(), (1, 0, 0, 1, SIDEBEARING, 0)))
        print(f"{name}: {contours} contours, width {g.width}")
    font.newGlyph("space").width = 250
    font.glyphOrder = [".notdef", "space"] + [g[0] for g in GLYPHS]
    nd = font.newGlyph(".notdef")
    nd.width = 500
    if all_errors:
        print("RULES FAILED:\n" + "\n".join(all_errors))
        return 1
    out = ROOT / "build"
    out.mkdir(exist_ok=True)
    font.save(out / "HVFProof-Regular.ufo", overwrite=True)
    compileTTF(font).save(out / "HVFProof-Regular.ttf")
    print("rules OK; wrote build/HVFProof-Regular.ufo and .ttf")
    return 0


if __name__ == "__main__":
    sys.exit(main())
