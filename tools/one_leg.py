"""ו ר ד in the weights 100 to 900 (Daniel, 26.12, 22:05 the way the leg grows, 22:20 ר 9, 22:26 ו 4 and full only at 900; spec, chapters 5 to 7).

    python3 tools/one_leg.py        writes the three into lab/data/letters.json

The roof is 2 and the width stays, so all that the weight changes is the leg: one cube at 100, and an even step from there. The white under the roof goes 2 cubes into the leg, and always leaves one cube of it.
"""
import json
from pathlib import Path

AT = Path(__file__).parent.parent / "lab/data/letters.json"
# the letter: its width, the white to the right of the leg, and the step of the leg from one weight to the next
LEG = {"ו": (4, 0, 3 / 8), "ר": (9, 0, 5 / 6), "ד": (10, 2, 2 / 3)}
# the white under the roof, for each weight: how high it is, and the round of its corner
UNDER = {k: (2, 2) for k in range(1, 10)}


def one(width: int, right: int, step: float, k: int) -> list:
    leg = 1 + step * (k - 1)
    end, start, deep = width - right, width - right - leg, min(2, leg - 1)
    high, corner = (min(m, deep) for m in UNDER[k])
    roof = [(0, 0), (width, 0), (width, 2), (0, 2)]
    ink = [(end, 2), (end, 15), (start, 15), (start, 2 + high), (start + deep - corner, 2 + high), (start + deep, 2 + high - corner), (start + deep, 2)]
    return [int(c) if c == int(c) else c for c in (round(c, 6) for p in roof + ink for c in p)] + [0] * 11


if __name__ == "__main__":
    letters = json.loads(AT.read_text())
    for name, (width, right, step) in LEG.items():
        letter = letters[name]
        letter["w"], letter["o"][0]["L"] = width, {str(k): [{"b": 0, "v": one(width, right, step, k)}] for k in range(1, 10)}
    AT.write_text(json.dumps(letters, ensure_ascii=False, separators=(",", ":")))
