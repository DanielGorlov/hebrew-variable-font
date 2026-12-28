// A change of the proposal in tools/even_rules.js, waits for Danny's word. 28.12 15:31 he showed ם מ of today at 700 (thick left stem, regular roof and base) and asked if the proposal can reach that. It could not: there a thick stem always came with a thin roof and a thin base
// The change: Balance has three places instead of two. 0: one stem thick, all the rest one cube. 50: the stem still thick, roof and base as at the even end, so ח ם מ come out exactly as today, in every weight and width. 100: all even. From 0 to 50 only what lies moves, from 50 to 100 only what stands
const E = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const change = (text, list) => list.reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw Error('not found, or twice: ' + a); return t.replace(a, () => b); }, text);
// q is 0 to .5 for 0 to 100 on the slider, as in the proposal
const source = change(E.source, [['b = Math.abs(2 * q - 1),', 'side = Math.min(q, 1 - q), b = Math.min(1, 2 - 4 * side), flat = Math.max(0, 1 - 4 * side),'],
  ['c = C.nums(', 'lies = (mid, side, high, both) => mix(mix(mid, side, flat), mix(high, both, flat), g), c = C.nums('],
  ['roof = at(', 'roof = lies('], ['base = kn ? at(', 'base = kn ? lies('], [': at(r, 1, up ? 1 : foot', ': lies(r, 1, up ? 1 : foot'],
  // the place in the middle is always a stop of the slider
  ['return { ...C, nums };', 'return { ...C, nums, stops: k => 4 * Math.ceil(C.stops(k) / 4) };']]);
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, about: 'ל-Balance שלוש תחנות. 0: גזע אחד עבה, וכל השאר דק. 50: הגזע עדיין עבה, והגג והבסיס רגילים. 100: הכול שווה.' };
