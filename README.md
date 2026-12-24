# Hebrew variable font — geometry engine

Letters are recipes on a cube grid (engine/geometry.py). The engine joins the
parts into one outline, checks the rules, and builds UFO and TTF.

- `python3 -m tools.check_alef_import` — gate: engine alef vs Danny's Illustrator lines
- `python3 -m tools.curve_study` — curve family comparisons
- `python3 -m tools.build` — rule check + UFO/TTF into build/

Review and plan: https://claude.ai/artifact/3R6RQXSaVoztfS3QYoBLiz

## The lab

The lab is the page where Danny draws the letters: https://claude.ai/artifact/7NifMNaVeUUwV2BtUtJ1hh

- `python3 lab/build.py` builds `lab/index.html`, one page, from `lab/src` and `lab/data`. Do not edit the page itself.
- `lab/src`: `engine.js` (points, locked weights, what fills in between), `structure.js` (adding and removing points and shapes),
  `edit.js`, `state.js` (undo, saving), `draw.js`, `panels.js`, `motion.js`, `input.js`.
- `lab/data/letters.json`: the letters as they were on 2026-12-24. His own changes since then are in the page's database, collection `font`.
- `lab/old`, `tests/old_lab`: the lab before that day and its tests. `lab/versions`: saved letters.
- Tests: `node tests/lab_same.js` (same pictures as the old lab), `lab_use.js` (every tool by hand), `lab_sync.js` (saving, phone),
  `lab_motion.js`, `lab_random.js`.
