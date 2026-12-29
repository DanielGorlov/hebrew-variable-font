# Hebrew variable font — geometry engine

Letters are recipes on a cube grid (engine/geometry.py). The engine joins the
parts into one outline, checks the rules, and builds UFO and TTF.

- `python3 -m tools.check_alef_import` — gate: engine alef vs Danny's Illustrator lines
- `python3 -m tools.curve_study` — curve family comparisons
- `python3 -m tools.build` — rule check + UFO/TTF into build/

The spec, the only source of the rules: https://claude.ai/artifact/EoXK77pthX7gCqmsYyDooi

## The font of now

- `tools/even_rules.js`: the law of the ten letters ח ת ס ם מ כ נ ו ר ד, Weight 100 to 1000 and the five sliders. It is changed only after the spec.
- `tools/before_notch.js`: the font before its last change, for the comparison. The older ones go on from it: `before_roof.js`, `before_kaf.js`, `before.js`.
- `tools/proposal_nun_kaf.js`: two proposals for נ by the logic of כ, not in the font, shown on the page of pictures.
- `tools/proposal_even.js`, `tools/proposal_ways.js`: ideas for even steps that are not in the font.
- `sh tools/page/build.sh` builds the page of pictures, https://claude.ai/artifact/QwLVeFRTj1oqMwacYvVmfj, into `build/pictures`. Its text is in `tools/page/build.py`.
- `node tools/page/spec_pictures.js outdir` draws the two pictures of the spec.
- Tests of the font: `even_steps`, `weight_1000`, `principles`, `one_corner`, `one_line`, `tav`, `width_rules`, `closed_rules`. Tests of the page: `same_panels`, `axes_demo`, `size`, `spacing`. One known miss in `principles`: in the narrowest Width the stem of מ does not grow from 800 to 900.

## The lab

The lab is the page where Danny draws the letters: https://claude.ai/artifact/UCoqSZt4EwHjg4CYMXc99f (lab 2, since 2026-12-25)

- `python3 lab/build.py` builds `lab/index.html`, one page, from `lab/src` and `lab/data`. Do not edit the page itself.
- `lab/src`: `engine.js` (points, locked weights, what fills in between), `structure.js` (adding and removing points and shapes),
  `edit.js`, `state.js` (undo, saving), `draw.js`, `panels.js`, `motion.js`, `input.js`.
- `lab/data/letters.json`: the letters as they were on 2026-12-24. His own changes since then are in the page's database, collection `font`.
- `lab/old`, `tests/old_lab`: the lab before that day and its tests. `lab/versions`: saved letters.
- Tests: `node tests/lab_same.js` (same pictures as the old lab), `lab_use.js` (every tool by hand), `lab_sync.js` (saving, phone),
  `lab_motion.js`, `lab_random.js`.

## Archive

`archive/2026-12-27`: full copies of pages and specs that are no longer in use: lab 1 with its database, the sketch of the lab, the proposal of the comparison screen, spec v1 and the review of 2026-12-21.
The last state of the letters in lab 1 is `lab/versions/2026-12-25-lab1-last.json`: there Danny changed מ at 800 after lab 2 was split off. The rules of מ that were closed later replace it.
