"""NOT IN THE FONT ANY MORE: since 26.12 17:50 the foot is even again, one cube at every weight, see tools/even_foot.py.

The foot grows slowly in the light weights: 1 1 2 3 4 5 7 8 8 8 cubes at 100 to 1000 (Daniel, 26.12, 16:45; spec, chapters 5 and 7).

    python3 tools/slow_foot.py        writes the masters of 200 to 600 of mem, final mem and samekh into lab/data/letters.json

Only these weights change: 100 and everything from 700 up stay as they are, point for point.
Every number comes out of the spec: the space is 10 less the weight, the foot is the row above, the corners are as in chapter 5.
"""
import json
from pathlib import Path

AT = Path(__file__).parent.parent / "lab/data/letters.json"
FOOT, SLIT, H, W, ROOF = {2: 1, 3: 2, 4: 3, 5: 4, 6: 5}, {2: 2}, 15, 11, 2
# where a master has to stand, as the width of the left stem. Between them the font is a straight line
STEMS = {"מ": {2: (2, 1), 3: (3, 1), 4: (4, 3, 1), 5: (5, 1), 6: (6, 1)}, "ם": {2: (2, 1), 6: (6, 1)}, "ס": {2: (2, 1), 3: (3, 1), 6: (6, 1)}}


def master(n: str, k: int, l: int) -> list:
    s, f = 10 - k, FOOT[k]
    x, r, base, up = l + s, W - l - s, H - f, 3
    roof, shoulder = [(0, 0), (W, 0), (W, ROOF), (0, ROOF)], [(0, 5), (3, 2)]
    if n == "מ":
        slit, c = l + SLIT.get(k, 1), min(3, r + f - 2)
        right = [(x, ROOF), (x, ROOF), (W, ROOF), (W, H), (W, H), (slit, H), (slit, base), (x - c, base), (x, base - c), (x, ROOF)]
        points, tail = roof + right + [(W, ROOF), (W, ROOF), (l + up, ROOF), (l, ROOF + up), (l, H), (0, H)] + shoulder, {}
    elif n == "ם":
        points, tail = roof + [(l + up, ROOF), (l, ROOF + up), (l, base), (x, base), (x, ROOF), (x, ROOF), (W, ROOF), (W, H), (0, H)] + shoulder, {}
    else:
        c, leaf = min(3, r + f), 2 * min(2 - l, 2 - f) if l < 2 and f < 2 else 0
        points = roof + [(l + up, ROOF), (l, ROOF + up), (l, base), (x - c, base), (x, base - c), (x, ROOF), (x, ROOF), (W, ROOF), (W, 12), (8, H), (3, H), (0, 12)] + shoulder
        tail = {6: leaf}
    return [c for p in points for c in p] + [tail.get(i, 0) for i in range(len(points))]


if __name__ == "__main__":
    letters = json.loads(AT.read_text())
    for n, weights in STEMS.items():
        font = letters[n]["o"][0]
        size = len(font["L"]["1"][0]["v"])
        kept = {k: v for k, v in font["L"].items() if not 2 <= int(k) <= 6}
        new = {str(k): [{"b": round((k - l) / (k - 1), 4), "v": master(n, k, l)} for l in stems] for k, stems in weights.items()}
        assert all(len(m["v"]) == size for v in new.values() for m in v), n
        font["L"] = {k: v for k, v in sorted({**kept, **new}.items(), key=lambda q: int(q[0]))}
        if "fr" in font:
            font["fr"] = {k: v for k, v in font["fr"].items() if k in kept or k in new}
        print(n, {k: [m["b"] for m in v] for k, v in font["L"].items()})
    AT.write_text(json.dumps(letters, ensure_ascii=False, separators=(",", ":")))
