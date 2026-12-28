// A proposal on a copy of tools/closed_rules.js, waits for Danny's word: one law for the whole axis of the width. 28.12 11:19 he was worried about "the low weights at narrow width", and at 11:42 he asked whether the principle should be thought of in more places of the font
// The principle: whatever one sees in a letter at the usual width, one sees in every width, and every letter gets narrower and wider in step with the others. Today, in a narrow letter, two things fade out: the upper slit of ו ר ד ת at 200, and the round corner of ח מ ם ס at 800
// 1 widths: when ח gets a cube, so do מ ם ס ת ר ד כ, נ gets three quarters and ו a half. So ו נ כ ר ד ח ת are 4 6 7 7 8 9 10 when narrow, 6 9 11 11 12 13 14 as usual, and 8 12 15 15 16 17 18 when wide
// 2 from 200 the heavy stem is 2 cubes in every width, one for the slit and one for the neck (closed for the usual width, 27.12 14:55). The roof of ד goes 2 cubes past its stem in every width
// 3 the white and the heavy stem of ח מ ם ס ת stand on half cubes in the narrowest and in the widest letter too, and the stems of ו ר ד on quarters, by even steps. The heights stay as they are closed
const { core, rules, formula, ALL } = require('./closed_rules');
const WHITE = { 9: [7, 6, 5.5, 5, 4, 3.5, 2.5, 2, 1], 13: [11, 10, 8.5, 7.5, 6, 5, 3.5, 2.5, 1], 17: [15, 13.5, 11.5, 10, 8, 6.5, 4.5, 3, 1] };
const DALET = { 9: [1, 2, 2.5, 2.75, 3, 3.25, 3.5, 3.75, 4], 13: [1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6], 17: [1, 2.5, 3.5, 4.25, 5, 5.75, 6.5, 7.25, 8] }, RESH = { 9: [1, 2, 2.5, 3, 3.5, 3.75, 4, 4.25, 4.5], 13: [1, 2, 3, 4, 5, 5.5, 6, 6.5, 7], 17: [1, 2.5, 4, 5.25, 6.5, 7.25, 8, 8.75, 9.5] };
const change = (text, list) => list.reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw Error('not found, or twice: ' + a); return t.replace(a, () => b); }, text), OLD = /wideAt\(W,\[[^\]]*\]\[Math\.min\(k,9\)-1\]\)/.exec(formula)[0];
const form = change(formula, [[OLD, `(${JSON.stringify(WHITE)})[W][Math.min(k,9)-1]`], ['want=wideAt(W,q)', 'want=1+(q-1)*(sum-2)/(11-s11||1)']]);
const made = change(core.toString(), [["1 + (WIDE[n] - 1) * (W - 3) / 10;", "WIDE[n] + (W - 13) * ({ ו: .5, נ: .75 }[n] || 1);"], ['width - 1 - 5 * w : 0', "width - widthOf('ו', W) : 0"], ["(n === 'ד' ? 1 + w : 0)", "(n === 'ד' ? 2 : 0)"],
  ['s = X(leg(n, k));', `s = (n === 'ר' ? ${JSON.stringify(RESH)} : ${JSON.stringify(DALET)})[W][k - 1];`], ['1 - 1 / (w * black(k) || 1)', '1 - 1 / (both - 2 || 1)']]);
const source = `() => {${form};return (${made})(FORM)}`;
module.exports = { ...rules(new Function('return ' + source)()), source, WHITE, DALET, RESH, ALL, about: 'כל האותיות נעשות צרות ורחבות ביחד, ושום חריץ או עיגול לא נעלם בדרך.' };
