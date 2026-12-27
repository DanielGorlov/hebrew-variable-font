// A proposal of 27.12 17:45, on a copy of tools/closed_rules.js, waits for Danny's word. His request of 17:38: a smooth and logical way at every point of the sliders, and where there is none, a new logic.
// The law: every white closes in equal steps, and at 900 it is one cube. The white of ח מ ם ס already does so, a cube in every weight. What changes:
// 1. The opening of כ נ goes from 13 to 1 in equal steps of a cube and a half. Until now it jumped by 3 between 200 and 300. The price: from 200 to 400 its bottom is less than 2 cubes from the line of ס, against his rule of 10:21.
// 2. The upper slit of ו ר ד ת is 2 high up to 700 and then 1½ and 1. Until now it grew to 3 at 700, to stand on the line of כ נ, and there the letters hardly got darker.
// 3. The balance to the sides has no place where nothing moves: the left stem of ת and the neck of ו ר ד go evenly from their 0 to their 50, which stay as they were.
const { core, rules, ALL } = require('./closed_rules');
const source = (() => { let src = core.toString(); const swap = (a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); src = src.replace(a, () => b); };
  swap(/OPEN = \[[^\]]*\]/.exec(src)[0], 'OPEN = [13, 11.5, 10, 8.5, 7, 5.5, 4, 2.5, 1]'); swap(/SLIT = \[[^\]]*\]/.exec(src)[0], 'SLIT = [2, 2, 2, 2, 2, 2, 2, 1.5, 1]');
  swap('left = Math.max(1, Math.min(h.l, W - h.x) - .5)', 'left = k < 3 ? 1 : 1 + (Math.min(h.l, W - h.x) - 1) * (k - 2) / (k - 1)');
  swap("return cut(deepOf(s, X(thin(n === 'ו' ? 'נ' : 'כ', k, q)))", "const most = Math.min(X(thin(n === 'ו' ? 'נ' : 'כ', k, .5)), Math.max(1, s - 1)), neck = 1 + (most - 1) * (1 - Math.abs(2 * q - 1) * 8 / (k - 1 || 1)); return cut(deepOf(s, neck)");
  return src; })();
module.exports = { ...rules(new Function('return ' + source)()), source, ALL };
