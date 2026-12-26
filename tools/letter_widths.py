"""ר 9, ת 12 and ג 7 wide (Daniel, 26.12, 22:20; spec, chapter 6).

    python3 tools/letter_widths.py        writes the three into lab/data/letters.json

Each letter moves by one cube at one place, and all the other parts stay as he drew them: ר loses a cube of the white beside its leg, ת gets a cube in its right stem, ג gets a cube in its left stem, and its outer round stays 3.
"""
import json
from pathlib import Path

AT = Path(__file__).parent.parent / "lab/data/letters.json"
# the letter: its width before, the lines (by x) that move, and by how much
MOVES = {"ר": (10, lambda x: x > 0, -1), "ת": (11, lambda x: x == 11, 1), "ג": (6, lambda x: x != 0 and x != 3, 1)}


def moved(letter: dict, before: int, goes, by: int) -> dict:
    assert letter["w"] == before, f"the width is {letter['w']}, not {before}"
    drawn = letter["o"][0]["L"]["7"][0]["v"]
    ink = sum(len(ring) for part in letter["sh"] for ring in part) * 2  # after the points come the measures of the rounds
    v = [x + by if i < ink and i % 2 == 0 and goes(x) else x for i, x in enumerate(drawn)]
    return {**letter, "w": before + by, "o": [{**letter["o"][0], "L": {"7": [{"b": 0, "v": v}]}}, *letter["o"][1:]]}


if __name__ == "__main__":
    letters = json.loads(AT.read_text())
    for name, move in MOVES.items():
        letters[name] = moved(letters[name], *move)
    AT.write_text(json.dumps(letters, ensure_ascii=False, separators=(",", ":")))
