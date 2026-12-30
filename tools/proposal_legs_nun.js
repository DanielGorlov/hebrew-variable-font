// ו ר ד by the logic of נ (his idea, 29.12 23:18: "take the logic of נ and leave only the stem, without the base, and of course keep the slit in the stem, fitted to the new structure"). WAITS for his yes, nothing of it is in the font
// All four have one stem, that of נ: 1 to 8 in even steps of 7/8 (Balance 0). What tells them apart is the roof alone: ר is 11 and ד 12 wide as now, and ד keeps its two cubes to the right of the stem
// short  the roof of ו comes out over the stem by 2½ cubes at 100 and by 1 at 900, as now, so ו is 3½ to 9 wide
// same   the roof of ו is the very roof of נ, 5½ to 9
// The slit: one and the same in the three letters, as deep as now, up to 2 cubes at 900, and as high as now. At 200 the stem is 1⅞, so the slit is ⅞ deep there and a whole cube of neck stays beside it
const { change } = require('./before_notch'), now = require('./even_rules');
const even = (a, b) => Array.from({ length: 9 }, (_, i) => a + (b - a) * i / 8), J = JSON.stringify, STEM = even(1, 8);
const find = re => { const m = now.source.match(re); if (!m) throw Error('the law has changed here: ' + re); return m[0]; };
const FIT = find(/"ר":\[[\d.,]+\],"ד":\[[\d.,]+\],"ו":\[[\d.,]+\]/), VAV = J(even(2.5, 1).map((x, i) => x + [1, 2, 3, 3.75, 4.5, 5.25, 6, 6.5, 7][i]));
const make = ({ roof, stem = {} }) => change([[FIT, ['ר', 'ד', 'ו'].map(n => `"${n}":${J(stem[n] || STEM)}`).join()], [VAV, J(roof)], ['t >= 2 ? Math.max(1, Math.min(t - neck,', stem.ר ? 't >= 2 ? Math.max(1, Math.min(t - 1,' : 't >= 1.75 ? Math.max(Math.min(1, t - 1), Math.min(t - 1,']], now.source);
// 30.12 11:00 he said that this is too light in the middle and heavy weights: a point in between, or the logic of נ with what fits each letter, and not a copy of its stem
// Measured with the gap after it: ר of now is as dark as נ in every weight (56% beside 56% at 500), and with the copied stem it is 9 points lighter, as נ has a base and ר has none. So the stem has to be thicker than that of נ
// cube  one stem for the three, one cube a weight: the number of the weight is the stem in cubes, 5 at 500 and 9 at 900. ו is too narrow for the last two steps and takes half a cube there, 7½ and 8, so it stays two cubes narrower than ר
// dark  ר keeps its stem of now, so it stays as dark as נ, and ד gets the same one. ו goes with them and ends at 8. The steps are 1¼ at first and ¾ at the end
const out = even(2.5, 1), wide = stem => out.map((x, i) => x + stem[i]), ways = (stem, vav) => ({ roof: wide(vav), stem: { ר: stem, ד: stem, ו: vav } });
const WAYS = { short: { roof: wide(STEM) }, same: { roof: even(5.5, 9) }, cube: ways(even(1, 9), [1, 2, 3, 4, 5, 6, 7, 7.5, 8]), dark: ways([1, 2.25, 3.5, 4.75, 5.75, 6.75, 7.5, 8.25, 9], [1, 2.25, 3.5, 4.5, 5.5, 6.25, 7, 7.5, 8]) };
module.exports = { WAYS, now, ...Object.fromEntries(Object.entries(WAYS).map(([n, w]) => [n, make(w)])) };
