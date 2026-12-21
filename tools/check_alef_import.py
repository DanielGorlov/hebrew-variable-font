"""Phase 1 gate: does the engine's א sit exactly on Danny's Illustrator lines?

Reads the vector strokes straight from the .ai (PDF-compatible) file, draws
them in red over the engine's letter, and measures how far every point of
the engine's outline is from the nearest line Danny drew.

Run from the repo root: python3 -m tools.check_alef_import
"""
import math
import sys
from pathlib import Path

import pymupdf
from PIL import Image, ImageDraw

from engine.geometry import Metrics, union
from glyphs import alef_danny_ai as alef
from tools.proof import _flatten, render_glyph

ROOT = Path(__file__).resolve().parent.parent
AI = ROOT / "reference/danny/alef-skeleton_v01.ai"
# Second copy in Danny's file: letter box from (5, 40) to (45, 100), 5 pt per cube.
ORIGIN, STEP = (5.0, 40.0), 5.0


def danny_strokes():
    """Polylines in cube units (y down from roof) for the second copy."""
    page = pymupdf.open(AI)[0]
    red = [d for d in page.get_drawings()
           if d.get("color") and d["color"][0] > 0.5 and d["color"][1] < 0.5]
    # The file holds the same construction twice; the second 12 strokes are
    # the copy at (5, 40). The grey grid is skipped by the colour test.
    assert len(red) == 24, f"expected 24 red strokes, found {len(red)}"
    lines = []
    for d in red[12:]:
        for it in d["items"]:
            kind = it[0]
            if kind == "re":
                r = it[1]
                pts = [(r.x0, r.y0), (r.x1, r.y0), (r.x1, r.y1), (r.x0, r.y1), (r.x0, r.y0)]
            elif kind == "l":
                pts = [(it[1].x, it[1].y), (it[2].x, it[2].y)]
            elif kind == "c":
                p0, c1, c2, p3 = it[1], it[2], it[3], it[4]
                pts = []
                for i in range(41):
                    t = i / 40
                    a, b, cc, dd = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
                    pts.append((a * p0.x + b * c1.x + cc * c2.x + dd * p3.x,
                                a * p0.y + b * c1.y + cc * c2.y + dd * p3.y))
            else:
                continue
            lines.append([((x - ORIGIN[0]) / STEP, (y - ORIGIN[1]) / STEP) for x, y in pts])
    return lines


def densify(poly, step=0.02):
    out = []
    for (x0, y0), (x1, y1) in zip(poly, poly[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step))
        out += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
    return out


def main():
    m = Metrics(rows=12)  # Danny's Illustrator file uses a 12-cube height
    s, margin = 48, 2
    ref_pts = [p for line in danny_strokes() for p in densify(line + [line[-1]])]
    worst_all = {}
    for radius in (3, 2):
        path = union(alef.parts(counter_radius=radius), m)
        # outline points, in cube units
        polys = _flatten(path, m, 1, 0, 0, steps=60)
        outline = [p for poly in polys for p in densify(poly + [poly[0]], 0.05)]
        worst = 0.0
        for p in outline:
            dmin = min((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 for q in ref_pts)
            worst = max(worst, math.sqrt(dmin))
        worst_all[radius] = worst * m.cube
        # overlay picture
        W, H = (alef.WIDTH + 2 * margin) * s, (m.rows + 2 * margin) * s
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for line in danny_strokes():
            d.line([(margin * s + x * s, margin * s + y * s) for x, y in line], fill=(235, 40, 40, 255), width=2)
        img = render_glyph(path, m, alef.WIDTH, s, margin, overlay=ov, ink=(150, 150, 150))
        out = ROOT / f"proofs/alef-import-r{radius}.png"
        img.save(out)
        print(f"radius {radius}: worst distance from Danny's lines = {worst_all[radius]:.2f} font units -> {out.name}")
    ok = all(v < 1.0 for v in worst_all.values())
    print("GATE", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
