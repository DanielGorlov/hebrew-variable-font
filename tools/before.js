// The font before its last change, for the live comparison of the page of pictures when nothing waits (tools/live_compare.js with the names לפני,עכשיו). It is the law of today with the last change taken out of its text
// The last change, his yes of 28.12 21:30, two parts:
// 1. Gravity at Contrast 0. It did not only move thickness, it added it: roof and base were one cube each at 50, and at 100 the base alone was 9 at 900, so the letters without a base fell behind by 11 points of ink at 700, and the first half of Contrast did nothing at Gravity 0 and 100. Now the heavy one is only the regular thickness at Contrast 0, and all of it from Contrast 50
// 2. נ 10 wide with a roof of 8, before 9 and 6, and כ 12, before 11, and their stems with them
// A new proposal is made in the same way, the other way round: `change` gives the law with a few pieces of its text replaced, and after a yes the pieces go into tools/even_rules.js
const { source } = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const change = l => { let s = source; for (const [a, b] of l) { if (s.split(a).length !== 2) throw Error('the law has changed here: ' + a); s = s.replace(a, () => b); } return { ...rules(new Function('return ' + s)()), source: s, ALL }; };
module.exports = { ...change([['far = mix(mix(r, 2 * r - 1, soon), Math', 'far = mix(2 * r - 1, Math'],
  ['כ: 12, נ: 10,', 'כ: 11, נ: 9,'], [" - 2 * (W - 3) / 10 : 0", ' : 0'],
  ["n === 'נ' ? Math.min(even, wide(Math.max(5, FIT.נ[i]))) : even, Math.min(wide(FIT[n][i])", "n === 'נ' ? Math.min(even, wide(5)) : even, Math.min(wide(FIT[n === 'כ' ? 'ר' : 'ו'][i])"]]), change };
