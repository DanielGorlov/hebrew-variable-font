// A proposal on a copy of tools/closed_rules.js, waits for Danny's word. 27.12 21:45: his middle point for the base of כ נ is good in the light weights, and today is better in the heavy ones. Is there a rule that joins them?
// The rule: from 600 the lying white of כ נ is as high as the standing white of ס is wide, 4, 3, 2, 1, so the white is equally thick in all the letters. That is what the closed numbers already say.
// At 100 it can not be so, because there every line is one cube, and the opening is 13. From 100 to 600 the opening closes by equal steps, 1.8 cubes a weight, and the base goes up by 1.3. So 600 to 900 stay as they are, and 200 to 400 come within half a cube of the middle point.
const { core, rules, ALL } = require('./closed_rules'), THICK = 6;
const put = open => { const src = core.toString(), old = /OPEN = \[[^\]]*\]/.exec(src)[0]; if (src.split(old).length !== 2) throw Error('not found: ' + old); return src.replace(old, `OPEN = [${open.join(', ')}]`); }, make = src => rules(new Function('return ' + src)()), weights = f => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => +f(k).toFixed(4));
const source = put(weights(k => k >= THICK ? 10 - k : 13 - (k - 1) * (13 - 10 + THICK) / (THICK - 1)));
// his middle point as it was shown to him at 21:38, for the picture beside it
const SLIT = make(core.toString()).SLIT, middle = make(put(weights(k => 14 - k - Math.min(6, k - 1) / 12 * (14 - k - SLIT[k - 1]))));
module.exports = { ...make(source), middle, source, ALL, about: 'מ-600 כמו היום. בין 100 ל-600 הבסיס של כ ו-נ עולה בצעדים שווים.' };
