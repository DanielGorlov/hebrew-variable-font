// A change of the proposal in tools/even_rules.js, waits for Danny's word. 28.12 15:10 he asked why כ נ do not move with Gravity when Balance is at 100: there their base is thick already, so from 50 to 0 nothing is left to go down
// The change: at the ends of Balance כ נ take the weight in the stem, as ו ר ד do, and roof and base are thin. So כ has the stem of ר and the base of ם in every state, and נ has the stem of ו
const E = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const change = (text, list) => list.reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw Error('not found, or twice: ' + a); return t.replace(a, () => b); }, text);
const source = change(E.source, [['base = kn ? at(r, BASE[i], up ? 1 : BASE[i], up ? 15 - c.R - Math.max(1, 14 - BASE[i]) : BASE[i]) :', 'base = kn ? at(r, 1, up ? 1 : BASE[i], low) :'],
  ["d.stem = at(n === 'נ' ? Math.min(t, wide(5)) : t, 1, 1, 1) - z.r;", "const full = Math.min(wide(FIT[n === 'כ' ? 'ר' : 'ו'][i]), z.W - 1); d.stem = at(n === 'נ' ? Math.min(t, wide(5)) : t, full, 1, full) - z.r;"]]);
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, about: 'כמו ההצעה, אבל ב-Balance 0 ו-100 המשקל של כ ו-נ בגזע, ולכן Gravity מזיז אותן עם ם.' };
