// A proposal on a copy of tools/closed_rules.js, waits for Danny's word: ו a cube wider. 28.12 08:25 he asked: "and if we make the letter ו wider by a cube? does it help?", at 08:27: "check it in more letters, if it helps", and at 08:28: "why is ו not like the stem of ד, actually?"
// ו is 5 cubes wide and not 4. From the thin stem to the full one there are 4 cubes for 8 steps of weight, half a cube in every one, as he wanted in every measure (28.12 07:44), and ו is about as dark as ח in every weight.
// So its stem goes with the stem of ד: from 300 to 900 it is one cube thinner in every weight. To be the same as that of ד at 900, ו has to be 6 wide, more than in nearly all Hebrew fonts, and in the light weights it looks like a short ר
// נ stays 7, and its roof is 5 and not 4, still as wide as ו. Its open side is the reason that it is one of the lightest letters at 900
// Checked, and no help: כ and ת a cube wider or narrower, a wider נ. ר and ד a cube wider get lighter, and they are light already
// The price: at 200 the stem of ו is 1½, too little for a slit and a neck of a cube each. So the slit begins where the stem has 2 cubes, in ו at 300. In the closed rule (27.12 14:55) every stem jumps to 2 at 200
const { core, rules, ALL } = require('./closed_rules');
let source = core.toString(); const put = (a, b) => { if (source.split(a).length !== 2) throw Error('not found: ' + a); source = source.replace(a, b); };
put('ו: 4,', 'ו: 5,'); put('width - 1 - 3 * w', 'width - 1 - 4 * w'); put('ו: k => k < 2 ? 1 : 2 + 2 * (k - 2) / 7', 'ו: k => (k + 1) / 2');
put('const deepOf = (t, neck) => ', 'const deepOf = (t, neck) => t < 2 - 1e-6 ? 0 : ');
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, about: 'ו ברוחב 5, וגם הגג של נ.' };
