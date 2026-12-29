// ו ר ד by the logic of נ (his idea, 29.12 23:18: "take the logic of נ and leave only the stem, without the base, and of course keep the slit in the stem, fitted to the new structure"). WAITS for his yes, nothing of it is in the font
// All four have one stem, that of נ: 1 to 8 in even steps of 7/8 (Balance 0). What tells them apart is the roof alone: ר is 11 and ד 12 wide as now, and ד keeps its two cubes to the right of the stem
// short  the roof of ו comes out over the stem by 2½ cubes at 100 and by 1 at 900, as now, so ו is 3½ to 9 wide
// same   the roof of ו is the very roof of נ, 5½ to 9
// The slit: one and the same in the three letters, as deep as now, up to 2 cubes at 900, and as high as now. At 200 the stem is 1⅞, so the slit is ⅞ deep there and a whole cube of neck stays beside it
const { change } = require('./before_notch'), { ten } = require('./proposal_nun_kaf');
const even = (a, b) => Array.from({ length: 9 }, (_, i) => a + (b - a) * i / 8), J = JSON.stringify, STEM = even(1, 8);
const find = re => { const m = ten.source.match(re); if (!m) throw Error('the law has changed here: ' + re); return m[0]; };
const FIT = find(/"ר":\[[\d.,]+\],"ד":\[[\d.,]+\],"ו":\[[\d.,]+\]/), VAV = J(even(2.5, 1).map((x, i) => x + [1, 2, 3, 3.75, 4.5, 5.25, 6, 6.5, 7][i]));
const make = ({ roof, stem = {} }) => change([[FIT, ['ר', 'ד', 'ו'].map(n => `"${n}":${J(stem[n] || STEM)}`).join()], [VAV, J(roof)], ['t >= 2 ? Math.max(1, Math.min(t - neck,', 't >= 1.75 ? Math.max(Math.min(1, t - 1), Math.min(t - 1,']], ten.source);
const WAYS = { short: { roof: even(2.5, 1).map((x, i) => x + STEM[i]) }, same: { roof: even(5.5, 9) }, resh: { roof: even(2.5, 1).map((x, i) => x + STEM[i]), stem: { ר: even(1, 9) } } };
module.exports = { WAYS, now: ten, ...Object.fromEntries(Object.entries(WAYS).map(([n, w]) => [n, make(w)])) };
