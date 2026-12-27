// A proposal of 27.12 21:25, on a copy of tools/closed_rules.js, waits for Danny's word. He asked to go back to the big jump in the base of כ נ, and to the other places where the way is still not smooth (21:17).
// The opening of כ נ at 200 is 11 and not 12, exactly between 100 and 300. The base then goes 1, 2½, 4 at 100, 200, 300 and not 1, 1½, 4, and the opening closes by 2, 2, 2, 1½, 1½, 1, 1, 1: even steps that only get smaller.
// The price: at 200 the bottom of the white is one cube above the line of ס, against his rule of 10:21 (on the line, or 2 cubes away). No other weight changes.
// Looked at and left: ו between 100 and 200 gets its slit together with ר ד ת, and a thinner stem there takes the slit away from it or leaves it under a cube. מ at 900 has only its strip.
const { core, rules, ALL } = require('./closed_rules');
const source = (() => { let src = core.toString(); const swap = (a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); src = src.replace(a, () => b); };
  swap(/OPEN = \[[^\]]*\]/.exec(src)[0], 'OPEN = [13, 11, 9, 7, 5.5, 4, 3, 2, 1]');
  return src; })();
module.exports = { ...rules(new Function('return ' + source)()), source, ALL };
