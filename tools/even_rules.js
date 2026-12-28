// A proposal on a copy of tools/closed_rules.js, waits for Danny's word: one law of the heights for all the letters, 28.12. He said at 14:42 that on the sliders כ נ do not match the others in the light weights and the heavy ones are fine, and at 14:44 asked why the slider of the height does not behave as the one of the sides
// What was found: roof and base are together the same in ם ס מ ת, and Gravity shares them out. In כ נ the base is much more than that, so at Gravity 50, where roof and base are equal in all the letters, they are not equal in כ נ
// 1 until 400 the white of כ נ is as high as the white of ם, 13 12 11 10, so their base is the base of ם at every place of Gravity. At 500 and 600 it is 7 and 5, and from 700 it is as today
// 2 until 400 their stem is as thick as the stems of ח at balance 50, 1 1½ 2½ 3, in every balance. At 500 and 600 it goes in half cubes to the stem that 700 has today
const { core, rules, formula, ALL } = require('./closed_rules');
const change = (text, list) => list.reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw Error('not found, or twice: ' + a); return t.replace(a, () => b); }, text);
const OPEN = [13, 12, 11, 10, 7, 5, 3, 2, 1], STEM = [1, 1.5, 2.5, 3];
const source = change(core.toString(), [['OPEN = [13, 11, 9, 7, 5, 4, 3, 2, 1]', `OPEN = ${JSON.stringify(OPEN)}`],
  ['r = X(thin(n, k, q));', `at7 = thin(n, 7, .5 + (q - .5) * black(7) / (black(k) || 1)), r = X(k < 5 ? ${JSON.stringify(STEM)}[k - 1] : k < 7 ? Math.round(2 * (3 + (at7 - 3) * (k - 4) / 3)) / 2 : thin(n, k, q));`]]);
module.exports = { ...rules(new Function('return ' + source)()), source, OPEN, STEM, ALL, about: 'עד 400 הבסיס של כ ו-נ שווה לבסיס של ם, בכל מצב של Gravity. מ-700 אין שינוי.' };
