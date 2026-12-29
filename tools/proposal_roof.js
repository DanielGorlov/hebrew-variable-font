// The proposal that waits, for ו and for the roof of נ. 29.12 13:22 HE SAID of three ways for both: all are better than the font of now, he can hardly tell them apart, and in all of them the roof of ו is still too long against its stem
// Why it looks long: the eye reads as roof all that hangs in the air, up to the neck: what comes out over the stem and the slit in the stem together. In the font of now that is 4 to 5 cubes in every weight, though only one comes out at 900
// ו: its roof comes out over the stem by 2½ cubes at 100 and by 1 at 900, in even steps (4 to 1 in the font), so it is 3½ wide at 100 and still 8 at 900. Its slit goes 1 cube deep at 200 and 2 at 900 (1 to 4 in the font). Together about 3 in every weight. ר and ד keep the deep slit
// נ, two ways that one can tell apart, for he said at 13:25 that נ is not settled yet. In both it goes by the weight alone, so Balance does not move a roof, and the white under it is never less than a cube and a half
// the module itself: longer than ו in the light weights, 5 at 100 and 8½ at 900 by even steps. short: as long as the new ו, 3½ at 100
const { change } = require('./before'), STEM = [1, 2, 3, 3.75, 4.5, 5.25, 6, 6.5, 7], even = (a, b) => STEM.map((_, i) => a + (b - a) * i / 8);
const at = t => `(1 + (${JSON.stringify(t)}[Math.min(k, 9) - 1] - 1) * (W - 3) / 10)`, law = (v, nun, more = []) => change([['const slim = 3 * Math.max(0, 9 - k) / 8 * (W - 3) / 10,', `const slim = widthOf('ו', W) - ${at(v)},`], ["width - widthOf('ו', W)", `width - ${at(nun)}`], ...more]);
const vav = even(2.5, 1).map((x, i) => x + STEM[i]), slit = `(1 + (Math.min(k, 9) - 2) / 7) * (z.W - 1) / (${JSON.stringify(vav)}[Math.min(k, 9) - 1] - 1)`;
const cut = [['t >= 2 ? Math.max(1, t - neck) : 0;', `t >= 2 ? Math.max(1, n === 'ו' ? Math.min(t - neck, ${slit}) : t - neck) : 0;`]];
module.exports = { ...law(vav, even(5, 8.5), cut), short: law(vav, vav.map((x, i) => Math.max(x, STEM[i] + 1.5)), cut) };
