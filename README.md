# Hebrew variable font — geometry engine

Letters are recipes on a cube grid (engine/geometry.py). The engine joins the
parts into one outline, checks the rules, and builds UFO and TTF.

- `python3 -m tools.check_alef_import` — gate: engine alef vs Danny's Illustrator lines
- `python3 -m tools.curve_study` — curve family comparisons
- `python3 -m tools.build` — rule check + UFO/TTF into build/

Review and plan: https://claude.ai/artifact/3R6RQXSaVoztfS3QYoBLiz
