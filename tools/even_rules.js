// A proposal of 27.12 21:07, on a copy of tools/closed_rules.js, waits for Danny's word. He asked for a smooth way at every point of the sliders (17:38), and on equal steps in every white (17:45) he said: the way is smoother, but the letters came out less good (21:07). So the letters of the closed rules stay, and only the places where a slider stands still are mended:
// 1. The upper slit of ו ר ד ת at 600 is half a cube higher, 2½, on its way from 2 at 500 to 3 at 700. Until now these letters hardly got darker between 600 and 700.
// 2. The balance to the sides has no place where nothing moves: the left stem of ת and the neck of ו ר ד go evenly from their 0 to their 50, which stay as they were.
// The jump of כ נ between 200 and 300 stays: their base leaves the line of ס there, and goes 2 cubes up at once by his rule of 10:21.
const { core, rules, ALL } = require('./closed_rules');
const source = (() => { let src = core.toString(); const swap = (a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); src = src.replace(a, () => b); };
  swap(/SLIT = \[[^\]]*\]/.exec(src)[0], 'SLIT = [2, 2, 2, 2, 2, 2.5, 3, 2, 1]');
  swap('left = Math.max(1, Math.min(h.l, W - h.x) - .5)', 'left = k < 3 ? 1 : 1 + (Math.min(h.l, W - h.x) - 1) * (k - 2) / (k - 1)');
  swap("return cut(deepOf(s, X(thin(n === 'ו' ? 'נ' : 'כ', k, q)))", "const most = Math.min(X(thin(n === 'ו' ? 'נ' : 'כ', k, .5)), Math.max(1, s - 1)), neck = 1 + (most - 1) * (1 - Math.abs(2 * q - 1) * 8 / (k - 1 || 1)); return cut(deepOf(s, neck)");
  return src; })();
module.exports = { ...rules(new Function('return ' + source)()), source, ALL };
