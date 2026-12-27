// A proposal of 27.12 21:28, on a copy of tools/closed_rules.js, waits for Danny's word. He turned down the base of כ נ at 200 and asked why the white inside the letters is not even, say at 600.
// The reason: at 600 the white of ח ת ס ם מ ר ד is a standing stripe about 4 cubes wide, and only in כ נ it lies, 8 wide and 4 high, because all their weight goes into the base. So their opening has to close by 12 cubes where the others close by 8, and that is the jump.
// The proposal: כ is ר and נ is ו, with the same stem, neck and slit, and under it the base of ס ם מ. No number of its own is left to כ נ. All the bases go up by half a cube a weight at balance 50, so nothing jumps.
// The corner between the stem and the base is round only in a thin letter: 2 at 100 and 1 at 200, the outer round of 3 less the thickness of the stem, as in the lower left corner of ס.
const { core, rules, ALL } = require('./closed_rules');
const source = (() => { let src = core.toString(); const swap = (a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); src = src.replace(a, () => b); };
  swap("const two = 'חמםס'.includes(n); if (k > 9", "const asked = q, two = 'חמםס'.includes(n); if (k > 9");
  swap(/if \('כנ'\.includes\(n\)\) \{ const r = X[^\n]*\n/.exec(src)[0], `if ('כנ'.includes(n)) { const m = nums(n === 'כ' ? 'ר' : 'ו', k, asked, W, h), by = width - m.W, a = by + m.a, y = 15 - g.foot; return { W: width, R, d: m.d, h: m.h, c: m.c, a, r: width - a, y, x0: by, e: Math.max(0, 3 - k) }; }\n`);
  swap(/'כנ'\.includes\(n\) \? \[`[^`]*`\]/.exec(src)[0], "'כנ'.includes(n) ? [`M${N(z.x0)} 0H${N(z.W)}V12A3 3 0 0 1 ${N(z.W - 3)} 15H0V${N(z.y)}H${N(z.a - z.e)}${turn(z.e, z.a, z.y - z.e)}${slit(z)}V${N(z.R)}H${N(z.x0)}Z`]");
  return src; })();
const made = rules(new Function('return ' + source)());
// the measures of כ נ now have a neck and a slit too
const letter = (n, k, ...more) => { const o = made.letter(n, k, ...more), z = o.z; return 'כנ'.includes(n) ? { ...o, h: z.y - z.R, neck: z.r - z.d, deep: z.d, slit: z.h, turns: [z.c, z.e] } : o; };
module.exports = { ...made, letter, source, ALL };
