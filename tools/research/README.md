# Research measurements, 2026-12-24

Scripts behind the deep research doc. They measure 20 open Hebrew families from Google Fonts in our cubes (letter height = 15).

Run in `/tmp/hf`: copy these files there, then `get.py` (downloads the fonts), `m.py` (stems, counter, roof, overshoot), `m2.py` (colour, spacing, joints, similar pairs), `m3.py` (summary), `fig.py` (figures, needs the trial font as `ours.ttf`).

`outline_check.py` re-measures ח from the font outlines (no pixels) in five fonts, as an independent check on `m.py` and `m2.py`.
