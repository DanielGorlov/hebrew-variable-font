"""The two lower corners inside samekh at 200, and the one of nun and kaf (Daniel, 27.12, 09:12; spec, chapter 5).

    python3 tools/samekh_corner.py        writes samekh, nun and kaf into lab/data/letters.json

The left one is sharp, as he drew it. Only where a sharp one leaves less than one cube of ink to the round outside, it gets the smallest round that leaves one: 2 at 100, which is as it was,
and 1 at 200, where the left stem is one cube. The right one grows by half a cube at every weight, 2, 2.5 and 3 at 100, 200 and 300, in samekh, nun and kaf alike.
"""
import json
import subprocess
import sys
from pathlib import Path

from even_foot import AT, samekh

if __name__ == "__main__":
    letters = json.loads(AT.read_text())
    L = letters["ס"]["o"][0]["L"]
    assert L["2"] == [{"b": 0, "v": samekh(2, 2)}, {"b": 0.5, "v": samekh(2, 1.5)}, {"b": 1, "v": samekh(2, 1, 2, 2)}], "samekh at 200 is not what this began from"
    L["2"] = [{"b": 0, "v": samekh(2, 2, 2.5)}, {"b": 0.5, "v": samekh(2, 1.5, 2.5)}, {"b": 1, "v": samekh(2, 1, 2.5, 1)}]
    AT.write_text(json.dumps(letters, ensure_ascii=False, separators=(",", ":")))
    subprocess.run([sys.executable, str(Path(__file__).with_name("open_letters.py"))], check=True)
