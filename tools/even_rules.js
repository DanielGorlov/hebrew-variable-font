// A proposal on a copy of tools/closed_rules.js, waits for Danny's word. 28.12 08:25 he asked: "and if we make the letter ו wider by a cube? does it help?"
// ו is 5 cubes wide and not 4. So from the thin stem to the full one there are 4 cubes for 8 steps of weight, half a cube in every one, as he wanted in every measure (28.12 07:44), and ו is about as dark as ח in every weight.
// The price: at 200 its stem is 1½, too little for a slit and a neck of a cube each. So the slit begins where the stem has 2 cubes, in ו at 300. In the closed rule (27.12 14:55) every stem jumps to 2 at 200
const { core, rules, ALL } = require('./closed_rules');
let source = core.toString(); const put = (a, b) => { if (source.split(a).length !== 2) throw Error('not found: ' + a); source = source.replace(a, b); };
put('ו: 4,', 'ו: 5,'); put('ו: k => k < 2 ? 1 : 2 + 2 * (k - 2) / 7', 'ו: k => (k + 1) / 2');
put('const deepOf = (t, neck) => ', 'const deepOf = (t, neck) => t < 2 - 1e-6 ? 0 : ');
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, about: 'ו ברוחב 5, הגזע גדל בחצי קובייה בכל משקל.' };
