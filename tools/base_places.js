// A change of the proposal in tools/even_rules.js, waits for Danny's word. 28.12 15:38 he asked if כ נ can still look as today (regular roof, thick base, thin stem). The proposal does not reach that: Gravity makes the roof thin while the base gets thick
// The change: Gravity gets places too, as Balance has. 50: all even. 25: the base thick, the stems thin, the roof still regular, and there כ נ are the letters of today. 0: the roof thin too. The same upwards: at 75 the roof is thick and the base still regular, at 100 the base is thin
const E = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const change = (text, list) => list.reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw Error('not found, or twice: ' + a); return t.replace(a, () => b); }, text);
const source = change(E.source, [
  // what stands, and the line that gets thick, are done at the first place. The line across from it gets thin only from there on. full is a thick line beside a regular one, with the opening that כ נ have today
  ['const at = (mid, side, high, both) => mix(mix(mid, side, b), mix(high, both, b), g),', 'const first = Math.min(1, 2 * g), then = Math.max(0, 2 * g - 1), full = 15 - r - C.OPEN[i], at = (mid, side, high, both) => mix(mix(mid, side, b), mix(high, both, b), first),'],
  ['lies = (mid, side, high, both) => mix(mix(mid, side, flat), mix(high, both, flat), g),', 'lies = (mid, side, high, both, place = mid) => mix(mix(mix(mid, place, first), high, then), mix(side, both, g), flat),'],
  ['roof = lies(r, 1, up ? ROOF[i] : 1, c.R)', 'roof = lies(r, 1, up ? ROOF[i] : 1, c.R, up ? full : r)'],
  ['base = kn ? lies(r, 1, up ? 1 : BASE[i], low)', 'base = kn ? lies(r, 1, up ? 1 : BASE[i], low, up ? r : full)'],
  ["lies(r, 1, up ? 1 : foot ? BASE[i] : r, n === 'ת' ? 1 : low)", "lies(r, 1, up ? 1 : foot ? BASE[i] : r, n === 'ת' ? 1 : low, up || !foot ? r : full)"],
  // the places are always stops of the slider
  ['return { ...C, nums, stops:', 'return { ...C, nums, step: .25, rise: k => 4 * Math.ceil((k - 1) / 2), stops:']]);
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, about: 'גם ל-Gravity יש תחנות. 25: הבסיס עבה והגזעים דקים, והגג עדיין רגיל, ושם כ ו-נ כמו היום. 0: גם הגג דק. למעלה אותו דבר, עם הגג.' };
