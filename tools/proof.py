"""Proof sheets: a letter on its cube grid, with an optional reference overlay.

Usage is from other scripts: render_glyph(...) returns a PIL image.
"""
from __future__ import annotations

from fontTools.pens.recordingPen import RecordingPen
from PIL import Image, ImageChops, ImageDraw

from engine.geometry import Metrics


def _flatten(path, m: Metrics, s: float, ox: float, oy: float, steps=24):
    """pathops path -> list of polygons in image pixels."""
    rec = RecordingPen()
    path.draw(rec)
    polys, cur, start = [], [], None

    def px(p):  # font units -> pixels (y down)
        return (ox + p[0] / m.cube * s, oy + (m.letter_height - p[1]) / m.cube * s)

    for op, args in rec.value:
        if op == "moveTo":
            cur, start = [args[0]], args[0]
        elif op == "lineTo":
            cur.append(args[0])
        elif op == "curveTo":
            p0 = cur[-1]
            c1, c2, p3 = args
            for i in range(1, steps + 1):
                t = i / steps
                a = (1 - t) ** 3
                b = 3 * (1 - t) ** 2 * t
                c = 3 * (1 - t) * t * t
                d = t ** 3
                cur.append((a * p0[0] + b * c1[0] + c * c2[0] + d * p3[0],
                            a * p0[1] + b * c1[1] + c * c2[1] + d * p3[1]))
        elif op == "qCurveTo":
            cur.extend(args)
        elif op in ("closePath", "endPath"):
            polys.append([px(p) for p in cur])
            cur = []
    return polys


def fill_mask(path, m, s, ox, oy, size):
    """Even-odd fill: holes come out right for a union result."""
    mask = Image.new("1", size, 0)
    for poly in _flatten(path, m, s, ox, oy):
        one = Image.new("1", size, 0)
        ImageDraw.Draw(one).polygon(poly, fill=1)
        mask = ImageChops.logical_xor(mask, one)
    return mask


def render_glyph(path, m: Metrics, cols: int, s: int = 48, margin: int = 2,
                 overlay: Image.Image | None = None, guides=(), ink=(20, 20, 20)):
    """Letter on its grid. `overlay` is an RGBA image already in grid pixels."""
    W = int((cols + 2 * margin) * s)
    H = int((m.rows + 2 * margin) * s)
    ox, oy = margin * s, margin * s
    img = Image.new("RGB", (W, H), "white")
    mask = fill_mask(path, m, s, ox, oy, (W, H))
    img.paste(Image.new("RGB", (W, H), ink), mask=mask)
    d = ImageDraw.Draw(img)
    for row in guides:
        y = oy + row * s
        d.line([(0, y), (W, y)], fill=(70, 140, 230), width=1)
    for i in range(cols + 2 * margin + 1):
        for j in range(m.rows + 2 * margin + 1):
            x, y = i * s, j * s
            inside = margin <= i <= cols + margin and margin <= j <= m.rows + margin
            col = (230, 70, 70) if inside else (210, 210, 210)
            d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=col)
    if overlay is not None:
        img.paste(overlay, (0, 0), overlay)
    return img
