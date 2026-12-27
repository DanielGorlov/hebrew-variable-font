"""נ and כ in the weights 100 to 900 (Daniel, 26.12, 18:37 and 27.12, 10:42 and 11:13; spec, chapters 4 to 7).

    python3 tools/open_letters.py        writes nun and kaf into lab/data/letters.json

The roof is 2 and the width stays, so all that the weight changes is the opening. Up to 300 it ends on the line of ס, one cube higher at every step. At 400 the base leaves the line by 3 cubes at once, because less than 2 cubes apart looks like a
mistake (27.12, 10:21), and from there it is a cube and a half a step up to 600 and then one cube. Its inner corner is the one of the
shared table: 3 (2.5 at 200, so that it grows in even steps; 27.12, 09:12), the base with the stem, or the opening less one cube, whichever is smallest. 700 of כ is his drawing, and this gives it back as it was.
נ is 7 wide, one cube more than he drew, so that its roof is 4 as the roof of ו (27.12, 10:51). The cube goes to the roof and to the base, and the white beside the roof stays 3.
The balance works as a mirror (27.12, 10:42): the right stem is as thick as the thinner stem of ח. It is one cube at 0 and at 100 and thickest at 50, 1 + (weight - 1) / 2. In נ it stops at 3, so that the roof goes
past it by a cube, and there the balances where it gets to 3 are drawn too.
"""
import json
from pathlib import Path

AT = Path(__file__).parent.parent / "lab/data/letters.json"
OPENING = [12, 11, 10, 7, 5.5, 4, 3, 2, 1]
WIDTH = {"נ": 7, "כ": 9}
ROOF_FROM = {"נ": 3, "כ": 0}
MOST = {"נ": 3, "כ": 9}
DRAWN = {"כ": [0, 0, 9, 0, 9, 2, 0, 2, 8, 2, 9, 2, 9, 12, 6, 15, 0, 15, 0, 5, 6, 5, 8, 3]}


def side(width: int, left: int, opening: float, most: float = 3, thick: float = 1) -> list:
    y, stem, corner = 2 + opening, width - thick, min(most, opening - 1, 14 - opening)
    roof = [(left, 0), (width, 0), (width, 2), (left, 2)]
    leg = [(stem, 2), (width, 2), (width, 12), (width - 3, 15), (0, 15), (0, y), (stem - corner, y), (stem, y - corner)]
    return [c for p in roof + leg for c in p] + [0] * 12


def balances(weight: int, most: float) -> list[tuple[float, float]]:
    """The balances that are drawn, each with the thickness of the stem. 100 has one."""
    if weight == 1:
        return [(0, 1)]
    full = 1 + (weight - 1) / 2
    if full <= most:
        return [(0, 1), (.5, full), (1, 1)]
    at = (most - 1) / (weight - 1)
    return [(0, 1), (round(at, 4), most), (round(1 - at, 4), most), (1, 1)]


if __name__ == "__main__":
    letters = json.loads(AT.read_text())
    for name, left in ROOF_FROM.items():
        letter = letters[name]
        made = {str(k): [{"b": b, "v": side(WIDTH[name], left, h, min(3, (k + 3) / 2), r)} for b, r in balances(k, MOST[name])] for k, h in enumerate(OPENING, 1)}
        assert name not in DRAWN or made["7"][0]["v"][:24] == DRAWN[name], f"{name}: 700 is not his drawing"
        letter["w"], letter["o"][0]["L"] = WIDTH[name], made
    AT.write_text(json.dumps(letters, ensure_ascii=False, separators=(",", ":")))
