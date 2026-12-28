// A proposal on a copy of tools/closed_rules.js, waits for Danny's word. 28.12 07:44, after the upper slit was closed in steps of half a cube, he asked: "can we check this principle of half cube jumps and uniformity on the rest of our variables?"
// Checked, at width 11: the space, the two stems, the roof, the base of מ ם ס ת, the slits and all the rounds already stand on half cubes and go by one step. To put the others on the nearest half makes the way worse, the steps come out large, small, large. So each gets a step of its own instead, whole or half, that changes once:
//   the opening of כ נ closes 2 cubes a weight till 500, and from there 1. Its bottom rises over the line of ס by a whole cube a weight, to 4. From 500 the lying white of כ is as high as the standing white of ס is wide: 5 4 3 2 1
//   the stem of ר grows a cube a weight till 500 and from there half a cube, the stem of ד a cube a weight till 300 and from there half a cube
//   the strip of מ at 900 begins on a half row
// Two stay: the stem of ו, because half a cube is an eighth of the whole letter, and the thin lines in the middle of the balance, that go by equal steps from the cube at 0 (closed 27.12 21:15)
const { core, rules, ALL } = require('./closed_rules');
let source = core.toString(); const put = (a, b) => { if (source.split(a).length !== 2) throw Error('not found: ' + a); source = source.replace(a, b); };
const OPEN = [13, 11, 9, 7, 5, 4, 3, 2, 1], LEGS = { ר: [1, 2, 3, 4, 5, 5.5, 6, 6.5, 7], ד: [1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6] };
put(/OPEN = \[[^\]]*\]/.exec(source)[0], `OPEN = ${JSON.stringify(OPEN)}, LEGS = ${JSON.stringify(LEGS)}`);
put('k < 2 ? 1 : 2 + (8 * LEG[n] - 1) * (k - 2) / 7', 'LEGS[n] ? LEGS[n][k - 1] : k < 2 ? 1 : 2 + (8 * LEG[n] - 1) * (k - 2) / 7');
put('Math.max(3, 5 * (15 - R) / 13)', 'Math.max(3, Math.round(10 * (15 - R) / 13) / 2)');
module.exports = { ...rules(new Function('return ' + source)()), OPEN, LEGS, source, ALL, about: 'כל המידות על חצאי קובייה, בצעד אחיד.' };
