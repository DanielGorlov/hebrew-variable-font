"""The foot grows by one cube at every weight, 1 to 8 at 100 to 800 (Daniel, 26.12, 17:50; spec, chapters 4 and 5).

    python3 tools/even_foot.py        writes mem, final mem and samekh into lab/data/letters.json

Mem and final mem are as they were before the slow foot of 16:45. Samekh gets its own 200 and 300, because of one corner:
at 200, where the left stem is one cube, a sharp lower left corner would leave the join under one cube, so both lower rounds are 2 there.
"""
import json
from pathlib import Path

LAB = Path(__file__).parent.parent / "lab"
AT, BEFORE = LAB / "data/letters.json", LAB / "versions/2026-12-26-lab2-before-slow-foot.json"


def samekh(k: int, l: float, right: float = 3, left: float = 0) -> list:
    x, floor = l + 10 - k, 15 - k
    points = [(0, 0), (11, 0), (11, 2), (0, 2), (l + 3, 2), (l, 5), (l, floor), (x - right, floor), (x, floor - right), (x, 2), (x, 2), (11, 2), (11, 12), (8, 15), (3, 15), (0, 12), (0, 5), (3, 2)]
    return [c for p in points for c in p] + [left if i == 6 else 0 for i in range(len(points))]


if __name__ == "__main__":
    letters, before = json.loads(AT.read_text()), json.loads(BEFORE.read_text())
    letters.update({n: before[n] for n in "מםס"})
    font = letters["ס"]["o"][0]
    font["L"] |= {"2": [{"b": 0, "v": samekh(2, 2)}, {"b": 0.5, "v": samekh(2, 1.5)}, {"b": 1, "v": samekh(2, 1, 2, 2)}], "3": [{"b": 0, "v": samekh(3, 3)}, {"b": 1, "v": samekh(3, 1)}]}
    font["L"] = dict(sorted(font["L"].items(), key=lambda q: int(q[0])))
    AT.write_text(json.dumps(letters, ensure_ascii=False, separators=(",", ":")))
