#!/bin/sh
# Builds the page of pictures into build/pictures: all its pictures, its text, the sliders, and the live comparison before and after. Needs playwright (NODE_PATH=$(npm root -g))
# The two laws of the comparison are below: a font before a change beside the font, or the font beside a proposal
# After it: node tests/same_panels.js, panes.js, axes_demo.js, size.js, each with build/pictures/index.html, and spacing.js with the same two laws after the page
# To update the artifact, send index.html and the pictures it names, and remove those it no longer names
set -e; cd "$(dirname "$0")/../.."; out=build/pictures; mkdir -p $out
for t in status_pictures law_pictures closed_pictures even_pictures legs_nun_pictures; do node tools/$t.js $out & done; wait
python3 tools/page/build.py
node tools/axes_demo.js $out/index.html
node tools/live_compare.js $out/index.html 'עכשיו=tools/even_rules.js' 'הצעה קודמת=tools/proposal_legs_nun.js#short' 'א, קובייה לכל משקל=tools/proposal_legs_nun.js#cube' 'ב, כהה יותר=tools/proposal_legs_nun.js#dark' --show=0,1,2,3 --letters=נורד
for f in $(grep -o '[a-z0-9-]*\.png' $out/index.html | sort -u); do [ -e $out/$f ] || echo "missing $f"; done
