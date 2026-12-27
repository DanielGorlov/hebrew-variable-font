// A proposal of 27.12 17:20, on a copy of tools/closed_rules.js, waits for Danny's word: four axes (weight, width, balance to the sides, balance of the height), and an even way along each of them. Nothing here is in the spec yet.
// 1. The height has three drawn states, 0, 50 and 100, and every measure goes in a straight line between them. No measure stops on the way.
// 2. The balance to the sides uses the whole slider in every weight, so each weight gives each stem its share.
// 3. The stem of ו ר ד is 1 at 100, 2 at 200, and from there goes to its 900 in equal steps.
const { core, make, ALL } = require('./closed_rules');
const build = way => { let src = core.toString(); const swap = (a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); src = src.replace(a, b); };
  swap('const g = heights(Math.min(k, 9), R, t), w =', 'if (k < 9.001) q = .5 + (q - .5) * (k - 1) / 8; const g = heights(Math.min(k, 9), t); R = g.R; const w =');
  swap('const leg = (n, k) => k < 2 ? 1 : Math.max(2, 1 + LEG[n] * (k - 1));', 'const leg = (n, k) => k < 2 ? k : 2 + (8 * LEG[n] - 1) * (k - 2) / 7;');
  const i = src.indexOf('const heights ='), j = src.indexOf('const made =');
  // foot: the base of מ ם ס ת. open: the opening of כ נ. slit: the upper slit of ו ר ד ת. strip: the row where the white of מ at 900 begins.
  // Way 'keep', his words of 27.12 17:13: the weight says how much white there is, the balance of the height only where it stands. So all the inner lines move together: up until the roof is one cube, down until the base is one cube.
  // Way 'far': the ends go further, to a base of 7 and a roof of 5, and there the white gets smaller
  src = src.slice(0, i) + (way === 'keep' ? `const ends = k => { const b = BASE[k - 1]; return [-1, 0, b - 1].map(d => ({ R: 2 + d, foot: b - d, open: 15 - 2 - (k < 3 ? b : 13 - OPEN[k - 1]), slit: SLIT[k - 1], strip: 7 + d })); };`
    : `const ends = k => { const b = BASE[k - 1], low = Math.min(b, 2), full = Math.min(7, 5.5 + k / 2), line = (R, foot) => 15 - R - foot, o0 = k < 3 ? line(1, full) : 1 + (9 - k) / 2, o1 = k < 3 ? line(5, low) : Math.min(OPEN[k - 1], 8 - low - (k - 3) / 2);
      return [{ R: 1, foot: full, open: o0, slit: k > 6 ? o0 : 2, strip: 7 }, { R: 2, foot: b, open: k < 3 ? line(2, b) : OPEN[k - 1], slit: SLIT[k - 1], strip: 7 }, { R: 5, foot: low, open: o1, slit: k > 6 ? o1 : 2, strip: 8 }]; };`) + `
    const heights = (k, h) => { const e = ends(k), j = h < .5 ? 0 : 1, u = 2 * h - j, o = {}; for (const m in e[0]) o[m] = e[j][m] * (1 - u) + e[j + 1][m] * u; return o; };
    ` + src.slice(j);
  return src; };
// The way between the drawn states, as in a variable font. The balance is drawn at every half cube that a stem can give, so in a light weight there are fewer states, and they still fill the whole slider
const between = C => { const mix = (a, b, t) => { const o = {}; for (const i in a) o[i] = a[i] + (b[i] - a[i]) * t; return o; }, along = (f, x, step) => { const i = Math.floor(x / step + 1e-6), t = x / step - i; return t < 1e-6 ? f(i * step) : mix(f(i * step), f((i + 1) * step), t); };
  return (n, k, q, W, h) => along(h => along(k => along(q => along(x => C.nums(n, k, q, x + 7, 2, h), W - 7, 4), q, 1 / Math.max(1, 2 * Math.min(k, 9) - 2)), k, 1), h, .5); };
const ways = {}; for (const way of ['keep', 'far']) { const source = build(way), C = new Function('return ' + source)()(make), state = between(C);
  const letter = (n, k, q = 0, W = 11, h = .5) => { const z = state(n, k, q, W, h), [body, ...cut] = C.draw(n, z); return { W: z.W, body, cut: cut.filter(Boolean), z }; }; ways[way] = { source, state, letter, heights: C.heights, leg: C.leg }; }
module.exports = { between, ALL, ...ways };
