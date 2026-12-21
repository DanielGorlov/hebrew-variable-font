"""Geometry engine: letters are built from closed shapes on a cube grid.

Recipe coordinates are in cube units, measured the way Danny draws:
x from the letter's left edge, y DOWN from the roof (top of the letter).
The engine converts to font units (y up from the baseline) only at the end.

Allowed segments: straight lines that are horizontal or vertical (no
diagonals), and quarter arcs (circle or ellipse) whose endpoints sit on the
arc's axes. Anything else raises an error, so a recipe cannot express a shape
that breaks the rules.
"""
from __future__ import annotations

from dataclasses import dataclass, field

import pathops

KAPPA = 0.5522847498  # Bezier handle length for a quarter circle / ellipse
EPS = 1e-9


class RuleError(ValueError):
    pass


@dataclass
class Shape:
    """One closed contour, built with move/line/arc."""

    name: str = ""
    segments: list = field(default_factory=list)  # ("L", p) or ("C", c1, c2, p)
    start: tuple | None = None
    _cur: tuple | None = None

    def move(self, x, y):
        if self.start is not None:
            raise RuleError(f"{self.name}: a shape has exactly one contour")
        self.start = self._cur = (float(x), float(y))
        return self

    def line(self, x, y):
        x, y = float(x), float(y)
        cx, cy = self._cur
        if abs(x - cx) > EPS and abs(y - cy) > EPS:
            raise RuleError(f"{self.name}: diagonal line {self._cur} -> {(x, y)}")
        self.segments.append(("L", (x, y)))
        self._cur = (x, y)
        return self

    def arc(self, center, x, y, tension=(KAPPA, KAPPA)):
        """Quarter arc from the current point to (x, y) around `center`.

        Circle when both radii match, ellipse otherwise. The current point and
        the end point must each lie on one of the center's axes.

        `tension` is the handle length at each end, as a share of the radius.
        0.552 on both ends is a true circle/ellipse. Higher is squarer
        (superellipse-like); unequal values make the curve leave one end
        slowly and tighten toward the other, which is how a stem "flows" into
        a roof. Handles stay horizontal/vertical, so joins to straight lines
        stay smooth.
        """
        x, y = float(x), float(y)
        p0 = self._cur
        c = (float(center[0]), float(center[1]))
        on_h0, on_v0 = abs(p0[1] - c[1]) < EPS, abs(p0[0] - c[0]) < EPS
        on_h1, on_v1 = abs(y - c[1]) < EPS, abs(x - c[0]) < EPS
        if not ((on_h0 and on_v1) or (on_v0 and on_h1)):
            raise RuleError(f"{self.name}: arc {p0} -> {(x, y)} is not a quarter around {c}")
        # The corner of the bounding box opposite the center is where both
        # handles point.
        q = (p0[0] + x - c[0], p0[1] + y - c[1])
        k0, k1 = tension
        c1 = (p0[0] + k0 * (q[0] - p0[0]), p0[1] + k0 * (q[1] - p0[1]))
        c2 = (x + k1 * (q[0] - x), y + k1 * (q[1] - y))
        self.segments.append(("C", c1, c2, (x, y)))
        self._cur = (x, y)
        return self

    def close(self):
        if self._cur != self.start:
            self.line(*self.start)
        return self

    def radii(self):
        """Every arc's (rx, ry), for the rule checker."""
        out, cur = [], self.start
        for seg in self.segments:
            if seg[0] == "C":
                end = seg[3]
                out.append((abs(end[0] - cur[0]), abs(end[1] - cur[1])))
            cur = seg[-1]
        return out


def rect(name, x0, y0, x1, y1) -> Shape:
    return Shape(name).move(x0, y0).line(x1, y0).line(x1, y1).line(x0, y1).close()


@dataclass
class Metrics:
    upm: int = 1000
    letter_height: float = 590.0  # Hebrew "x-height": the roof line
    ascender: float = 740.0
    descender: float = -190.0
    rows: int = 15  # cubes from roof to baseline (the notebook sketches use ~15)

    @property
    def cube(self) -> float:
        return self.letter_height / self.rows

    def to_font(self, p):
        """Cube units (y down from roof) -> font units (y up from baseline)."""
        return (p[0] * self.cube, self.letter_height - p[1] * self.cube)


def to_skpath(shape: Shape, m: Metrics) -> pathops.Path:
    path = pathops.Path()
    pen = path.getPen()
    pen.moveTo(m.to_font(shape.start))
    for seg in shape.segments:
        if seg[0] == "L":
            pen.lineTo(m.to_font(seg[1]))
        else:
            pen.curveTo(m.to_font(seg[1]), m.to_font(seg[2]), m.to_font(seg[3]))
    pen.closePath()
    return path


def union(shapes, m: Metrics) -> pathops.Path:
    """One outline per letter: union of all the parts, overlaps removed."""
    paths = [to_skpath(s, m) for s in shapes]
    result = pathops.op(paths[0], paths[0], pathops.PathOp.UNION) if len(paths) == 1 else None
    if result is None:
        result = paths[0]
        for p in paths[1:]:
            result = pathops.op(result, p, pathops.PathOp.UNION)
    return result


def subtract(base: pathops.Path, cut: Shape, m: Metrics) -> pathops.Path:
    return pathops.op(base, to_skpath(cut, m), pathops.PathOp.DIFFERENCE)


def build(ink, cuts, m: Metrics) -> pathops.Path:
    """Letter = union of the ink parts, minus the white parts."""
    path = union(ink, m)
    for c in cuts:
        path = subtract(path, c, m)
    return path
