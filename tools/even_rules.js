// A proposal on a copy of tools/closed_rules.js, waits for Danny's word: the light weights in a narrow letter. 28.12 11:19 he was worried about "the low weights at narrow width"
// At 200 the heavy stem is 2 cubes, one for the slit and one for the neck (closed 27.12 14:55). In a narrow letter it became 1.6, so between the width 13 and the width 9 the slit of ו ר ד ת shrank to a small notch and was gone
// The proposal: from 200 the heavy stem is 2 cubes in every width, and only the white gets narrower. This changes 200 alone, in the widths under 13. From 300 every such stem is over 2 cubes in any case
const { core, rules, formula, ALL } = require('./closed_rules');
const change = (text, list) => list.reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw Error('not found, or twice: ' + a); return t.replace(a, b); }, text), WHITE = /wideAt\(W,\[[^\]]*\]\[Math\.min\(k,9\)-1\]\)/.exec(formula)[0];
// the white of ח leaves the two stems 3 cubes at least, and the two share whatever they have by the balance, as before
const form = change(formula, [[WHITE, `(k===2?Math.min(W-3,${WHITE}):${WHITE})`], ['want=wideAt(W,q)', 'want=1+(q-1)*(sum-2)/(11-s11||1)']]), made = change(core.toString(), [['s = X(leg(n, k));', 's = Math.max(k > 1 ? 2 : 1, X(leg(n, k)));']]);
const source = `() => {${form};return (${made})(FORM)}`;
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, about: 'ב-200 הגזע העבה הוא 2 קוביות בכל רוחב, והחריץ מתחת לגג לא נעלם. כדי לראות: משקל 200, והרוחב עד הסוף שמאלה.' };
