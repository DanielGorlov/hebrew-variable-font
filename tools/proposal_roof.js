// The proposal that waits, for ו and for the roof of נ together. His words, 29.12 12:16: at 900 a roof of 8 is too short on נ. 12:29: the roof of נ should match that of ו. 12:35: ו at 900 looks better with 8 than with 9, and 5 to 9 is a little too long on נ from the middle weights up; find a balance that moves. 12:36: look at more ways for ו too
// The law of all three: the roof of נ is as long as ו, and the white under it never gets smaller than a cube and a half. It goes by the weight alone (the stem at Balance 0), so Balance does not move a roof
// one: ו as in the font, 5 to 8, so from 700 the roof of נ is longer, 7½ 8 8½
// two, the one proposed: ו 5 to 8½ by even steps. Then the white never gets to its least size, and the two roofs are the same in every weight and width
// three: the white under the roof of ו closes by even steps, 4 to 1, so ו is wider in the middle weights (7 at 500) and 8 at 900
// Tried and dropped: one cube more than ו in every weight (6 to 9), both 5 to 9, ו from 4½
const { change } = require('./before'), STEM = [1, 2, 3, 3.75, 4.5, 5.25, 6, 6.5, 7], even = to => STEM.map((_, i) => 5 + (to - 5) * i / 8);
const law = v => { const at = t => `(1 + (${JSON.stringify(t)}[Math.min(k, 9) - 1] - 1) * (W - 3) / 10)`; return change([['const slim = 3 * Math.max(0, 9 - k) / 8 * (W - 3) / 10,', `const slim = widthOf('ו', W) - ${at(v)},`], ["width - widthOf('ו', W)", `width - ${at(v.map((x, i) => Math.max(x, STEM[i] + 1.5)))}`]]); };
module.exports = { ...law(even(8.5)), one: law(even(8)), three: law(STEM.map((s, i) => s + 4 - 3 * i / 8)) };
