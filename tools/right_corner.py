"""The right side of the slit is straight, and "straight up to 75" leaves ח (Daniel, 26.12, 18:40; spec, chapter 5).

    python3 tools/right_corner.py        writes ח מ ם ס into lab/data/letters.json

Near the end of the balance the slit bent on both sides. On the right it is needed only where the round on the left is wider than the slit, or the slit would be shorter: at 900 and 1000 from balance 81.
So two corners go: at 800 at balance 100, and at 900 at balance 75. Balance 81 at 900 lay between 75 and 88, and gets a state of its own so that it stays as it was. No other point moves.
"""
import json
from pathlib import Path

AT = Path(__file__).parent.parent / "lab/data/letters.json"
CORNER = {"ח": (4, 8), "מ": (4, 13), "ם": (9, 8), "ס": (10, 9)}  # two points: where the corner meets the roof, and where it meets the right stem
DROPPED = "f75"  # "straight up to 75", an option of ח


def at(states: list, balance: float) -> dict:
    return next(s for s in states if abs(s["b"] - balance) < 1e-6)


def straight(points: list, corner: tuple) -> list:
    """both points of the corner go to the corner itself, on the edge of the right stem"""
    roof, stem = corner
    edge, out = points[2 * stem], points[:]
    assert points[2 * roof] > edge and points[2 * roof + 1] == 2 < points[2 * stem + 1], corner
    for point in corner:
        out[2 * point : 2 * point + 2] = [edge, 2]
    return out


if __name__ == "__main__":
    letters = json.loads(AT.read_text())
    for name, corner in CORNER.items():
        font = letters[name]["o"][0]["L"]
        end = at(font["8"], 1)
        end["v"] = straight(end["v"], corner)
        if name != "מ":  # at 900 the space of מ is closed
            here, after = at(font["9"], .75), at(font["9"], .875)
            between = {"b": .8125, "v": [round((a + b) / 2, 4) for a, b in zip(here["v"], after["v"])]}
            font["9"].insert(font["9"].index(after), between)
            here["v"] = straight(here["v"], corner)
    letters["ח"]["o"] = [o for o in letters["ח"]["o"] if o["i"] != DROPPED]
    AT.write_text(json.dumps(letters, ensure_ascii=False, separators=(",", ":")))
