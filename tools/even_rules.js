// A proposal of 27.12 21:07, on a copy of tools/closed_rules.js, waits for Danny's word. He asked for a smooth way at every point of the sliders (17:38), and on equal steps in every white (17:45) he said: the way is smoother, but the letters came out less good (21:07). So the letters of the closed rules stay, and one place where the weight stands still is mended:
// the upper slit of ו ר ד ת at 600 is half a cube higher, 2½, on its way from 2 at 500 to 3 at 700. Until now these letters hardly got darker between 600 and 700.
// The jump of כ נ between 200 and 300 stays: their base leaves the line of ס there, and goes 2 cubes up at once by his rule of 10:21.
const { core, rules, ALL } = require('./closed_rules');
const source = (() => { let src = core.toString(); const swap = (a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); src = src.replace(a, () => b); };
  swap(/SLIT = \[[^\]]*\]/.exec(src)[0], 'SLIT = [2, 2, 2, 2, 2, 2.5, 3, 2, 1]');
  return src; })();
module.exports = { ...rules(new Function('return ' + source)()), source, ALL };
