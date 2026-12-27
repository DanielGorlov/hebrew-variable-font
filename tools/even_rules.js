// A proposal of 27.12 17:30, in place of the one of 17:20, on a copy of tools/closed_rules.js, waits for Danny's word: four axes (weight, width, balance to the sides, balance of the height), and an even way along each of them. Nothing here is in the spec yet.
// 1. The height has three drawn states, 0, 50 and 100, and every measure goes in a straight line between them. No measure stops on the way.
// 2. The balance to the sides uses the whole slider in every weight, so each weight gives each stem its share.
// 3. The stem of ו ר ד is 1 at 100, 2 at 200, and from there goes to its 900 in equal steps.
const { core, make, ALL } = require('./closed_rules');
const build = () => { let src = core.toString(); const swap = (a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); src = src.replace(a, b); };
  swap('const g = heights(Math.min(k, 9), R, t), w =', 'if (k < 9.001) q = .5 + (q - .5) * (k - 1) / 8; const g = heights(Math.min(k, 9), t); R = g.R; const w =');
  swap('const leg = (n, k) => k < 2 ? 1 : Math.max(2, 1 + LEG[n] * (k - 1));', 'const leg = (n, k) => k < 2 ? k : 2 + (8 * LEG[n] - 1) * (k - 2) / 7;');
  const i = src.indexOf('const heights ='), j = src.indexOf('const made =');
  // foot: the base of מ ם ס ת. open: the opening of כ נ. slit: the upper slit of ו ר ד ת. strip: the row where the white of מ at 900 begins, 5 of every 13 rows under the roof, as in the drawn state.
  // His start, 27.12 17:29: weight 100, width 100, height 50 is a roof of one cube and a base of one cube. From there the height goes by the law of the sides (his words of 17:13: the weight is all the ink, the balance is where the white stands).
  // The roof and the base are together a cube more than the weight, as the two stems are. At 0 the roof is 1 and the base has the rest, at 50 they are equal, at 100 the base is 1.
  src = src.slice(0, i) + `const ends = k => [[1, k], [(k + 1) / 2, (k + 1) / 2], [k, 1]].map(([R, foot]) => ({ R, foot, open: k < 3 ? 15 - R - foot : OPEN[k - 1], slit: SLIT[k - 1], strip: R + 5 * (15 - R) / 13 }));
    const heights = (k, h) => { const e = ends(k), j = h < .5 ? 0 : 1, u = 2 * h - j, o = {}; for (const m in e[0]) o[m] = e[j][m] * (1 - u) + e[j + 1][m] * u; return o; };
    ` + src.slice(j);
  return src; };
// The way between the drawn states, as in a variable font. The balance is drawn at every half cube that a stem can give, so in a light weight there are fewer states, and they still fill the whole slider
const between = C => { const mix = (a, b, t) => { const o = {}; for (const i in a) o[i] = a[i] + (b[i] - a[i]) * t; return o; }, along = (f, x, step) => { const i = Math.floor(x / step + 1e-6), t = x / step - i; return t < 1e-6 ? f(i * step) : mix(f(i * step), f((i + 1) * step), t); };
  return (n, k, q, W, h) => along(h => along(k => along(q => along(x => C.nums(n, k, q, x + 7, 2, h), W - 7, 4), q, 1 / Math.max(1, 2 * Math.min(k, 9) - 2)), k, 1), h, .5); };
const source = build(), C = new Function('return ' + source)()(make), state = between(C);
const letter = (n, k, q = 0, W = 11, h = .5) => { const z = state(n, k, q, W, h), [body, ...cut] = C.draw(n, z); return { W: z.W, body, cut: cut.filter(Boolean), z }; };
module.exports = { source, between, state, letter, heights: C.heights, leg: C.leg, ALL };
