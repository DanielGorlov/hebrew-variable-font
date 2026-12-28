// The ten letters that are closed from 100 to 900 (27.12.2026), drawn from the rules of the spec alone, before they are built into the lab: ח מ ם ס כ נ ו ר ד ת.
// Every number here stands in the spec, chapters 4, 5 and 7. This is the ONE place of the calculation: the pictures (tools/closed_pictures.js), the live sliders (tools/axes_demo.js) and the tests all take it from here.
const fs = require('fs'), path = require('path');
// FORM(base) is lab/src/formula.js with the base as an argument. It is text, because the live page may not build functions out of text and gets it written into its script
let formula = fs.readFileSync(path.join(__dirname, '../lab/src/formula.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); const swap = (a, b) => { if (!formula.includes(a)) throw Error('not found: ' + a); formula = formula.replace(a, b); };
swap('const FORMULA=(()=>{', 'const FORM=(FOOT=>{'); swap(/FOOT=\[[^\]]*\],/.exec(formula)[0], ''); swap('ink}})();', 'ink}});');
const core = FORM => {
  const OPEN = [13, 11, 9, 7, 5, 4, 3, 2, 1], SLIT = [1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1, 1], TURN = [2, 2, 2, 2, 2, 2, 2, 1, 0], LOW = [2, 2.5, 3, 3, 3, 3, 2, 1, 0];
  const WIDE = { כ: 9, נ: 7, ו: 4, ר: 9, ד: 10 }, PACE = { כ: .75, נ: .5 }, LEG = { ו: k => k < 2 ? 1 : 2 + 2 * (k - 2) / 7, ר: k => k < 5 ? k : 5 + (k - 5) / 2, ד: k => k < 3 ? k : 3 + (k - 3) / 2 };
  // The heights of one state, the same in every letter and every balance to the sides. k the weight in hundreds, h the balance of the height, 0 to 1. Closed by him, 27.12 17:33:
  // the roof R and the base (foot, of מ ם ס ת) behave as the two stems do. Together they are a cube more than the weight. At 50 they are equal, at 0 the roof is one cube and the base has the rest, at 100 the other way round.
  // open: the opening of כ נ, by the weight alone. It hangs under the roof. It closes 2 cubes a weight till 500 and then 1, and from 500 it is as high as the white of ס is wide (28.12 08:23). slit: the upper slit of ו ר ד ת, one cube in the light and in the heavy weights and 1½ from 400 to 700 (28.12 07:47). strip: the row where the white of מ at 900 begins, after 5 of every 13 rows under the roof, on a half cube (28.12 08:23), 3 rows at least, for the round of the shoulder
  const heights = (k, h) => { const R = 1 + h * (k - 1); return { R, foot: k + 1 - R, open: OPEN[k - 1], slit: SLIT[k - 1], strip: R + Math.max(3, Math.round(10 * (15 - R) / 13) / 2) }; };
  const made = {}, of = f => made[f] = made[f] || FORM(Array(10).fill(f)), plain = of(1), whole = r => r < 1 - 1e-6 ? 0 : r;
  // how thick the stem of כ נ is, and with it the neck of the letters that take it: it grows with the thinner stem of ח, at the pace of the width of the letter
  const thin = (n, k, q) => { const s = plain.state('ח', { k, W: 11, p: q, d: 0, R: 2 }); return 1 + PACE[n] * (Math.min(s.l, s.r) - 1); };
  // how thick the stem of ו ר ד is. One cube at 100, and 2 at 200, room for a slit and a neck of a whole cube each (closed 27.12 14:55). ר grows a cube a weight till 500 and ד till 300, and from there half a cube (closed 28.12 08:23).
  // ו goes from 200 to its 4 at 900 by equal steps, because half a cube is an eighth of the whole letter
  const leg = (n, k) => LEG[n](k);
  // the upper slit: beside it stays a neck as thick as the thin stem of its model, and it is a cube deep at least, as long as the neck keeps a cube
  const deepOf = (t, neck) => Math.max(Math.min(1, t - 1), t - neck);
  // how wide a letter is when ח is W wide. ת is ח and a foot of one cube (27.12 16:45), in every width
  const widthOf = (n, W) => 'חמםס'.includes(n) ? W : n === 'ת' ? W + 1 : 1 + (WIDE[n] - 1) * (W - 3) / 8;
  // The measures of one drawn state, always under the same names, so that two states can be mixed. n the letter, q the balance to the sides, 0 to 1, which fills the whole slider in every weight (closed 27.12 17:33), W the width of ח (11 is the usual one, the width is still open), h the balance of the height, 0 to 1.
  // At 1000 only ח מ ם ס are closed, the others stay for now as at 900
  const nums = (n, k, q, W = 11, h = .5) => { const two = 'חמםס'.includes(n); if (k > 9 && !two) k = 9; if (k < 10) q = .5 + (q - .5) * (k - 1) / 8; const g = heights(Math.min(k, 9), h), R = g.R, w = (W - 3) / 8, X = x => 1 + (x - 1) * w;
    if (two) return of(n === 'מ' && k === 9 ? 15 - g.strip : g.foot).shape(n, { k, W, p: q, d: 0, R });
    const width = widthOf(n, W);
    if ('כנ'.includes(n)) { const r = X(thin(n, k, q)); return { W: width, R, r, y: R + g.open, x0: n === 'נ' ? width - 1 - 3 * w : 0, c: whole(Math.max(0, Math.min(LOW[k - 1], g.open - 1, width - r - 1))) }; }
    // the round of the slit is a whole quarter of a circle, as high as the slit, or as wide as it is deep where the neck leaves it less. At 900 it is sharp, as every other white there (28.12 07:44)
    const cut = (d, more) => { const h = d > .001 ? g.slit : 0; return { W: width, R, d, h, c: k > 8 ? 0 : whole(Math.min(d, h)), ...more }; };
    // ת has the white of ח and its two stems together, and the heavy one always stands on the right. The foot makes the left side look thicker, so the white stands half a cube to the left: at 50 it is in the middle
    // of the whole letter, the left stem is as thick as the neck, and with its foot as wide as the right stem (27.12 16:46 and 16:54)
    if (n === 'ת') { const h = plain.shape('ח', { k, W, p: q, d: 0, R: 2 }), both = h.l + W - h.x, left = 1 + (Math.min(h.l, W - h.x) - 1) * Math.max(0, 1 - 1 / (w * (k - 1) || 1)), right = both - left, out = 1, L = out + left; return cut(deepOf(right, left), { a: width - right, L, out, y: 15 - g.foot, e: whole(Math.min(TURN[k - 1], g.foot + left - 2, out)) }); }
    // the neck is thickest at 50, a cube at 0 and 100, and goes from one to the other by the same step at every stop. So does the left stem of ת (closed 27.12 21:15): no place of the slider where nothing moves
    const end = width - (n === 'ד' ? 1 + w : 0), s = X(leg(n, k)); const most = Math.min(X(thin(n === 'ו' ? 'נ' : 'כ', k, .5)), Math.max(1, s - 1)), neck = 1 + (most - 1) * (1 - Math.abs(2 * q - 1) * 8 / (k - 1 || 1)); return cut(deepOf(s, neck), { end, a: end - s }); };
  const N = x => +x.toFixed(4), turn = (r, x, y) => r > .001 ? `A${N(r)} ${N(r)} 0 0 0 ${N(x)} ${N(y)}` : '', slit = z => z.d > .001 ? `V${N(z.R + z.h)}H${N(z.a + z.d - z.c)}${turn(z.c, z.a + z.d, z.R + z.h - z.c)}` : '';
  // the outline: the first path is ink, the others are cut out of it
  const draw = (n, z) => 'חמםס'.includes(n) ? plain.paths(z) : 'כנ'.includes(n) ? [`M${N(z.x0)} 0H${N(z.W)}V12A3 3 0 0 1 ${N(z.W - 3)} 15H0V${N(z.y)}H${N(z.W - z.r - z.c)}${turn(z.c, z.W - z.r, z.y - z.c)}V${N(z.R)}H${N(z.x0)}Z`]
    : n === 'ת' ? [`M0 0H${N(z.W)}V15H${N(z.a)}${slit(z)}V${N(z.R)}H${N(z.L)}V15H0V${N(z.y)}H${N(z.out - z.e)}${turn(z.e, z.out, z.y - z.e)}V${N(z.R)}H0Z`] : [`M0 0H${N(z.W)}V${N(z.R)}H${N(z.end)}V15H${N(z.a)}${slit(z)}V${N(z.R)}H0Z`];
  // how many stops the balance to the sides has: one for every half cube that goes from side to side
  const stops = k => 2 * Math.min(k, 9) - 2;
  // the law across, for the live sliders: black is what the two stems of ח have together over one cube each, span is the most of it, at 900, and add is how much wider ח is than the slider says
  const across = { add: 0, span: 8, black: k => Math.min(k, 9) - 1 };
  return { OPEN, SLIT, stops, across, widthOf, heights, thin, leg, nums, draw }; };
// The way between the drawn states, as in a variable font: the height is drawn at 0, 50 and 100, the weights at every hundred, the widths at 7, 11 and 15,
// and the balance to the sides at every half cube that a stem can give, so in a light weight there are fewer states, and they still fill the whole slider
const between = C => { const mix = (a, b, t) => { const o = {}; for (const i in a) o[i] = a[i] + (b[i] - a[i]) * t; return o; }, along = (f, x, step) => { const i = Math.floor(x / step + 1e-6), t = x / step - i; return t < 1e-6 ? f(i * step) : mix(f(i * step), f((i + 1) * step), t); };
  return (n, k, q, W, h) => along(h => along(k => along(q => along(x => C.nums(n, k, q, x + 7, h), W - 7, 4), q, 1 / Math.max(1, C.stops(k))), k, 1), h, .5); };
const make = new Function(formula + ';return FORM')();
// The rules of one core as letters for a picture or a test: the outline, and the measures one asks for
const rules = core => { const C = core(make), state = between(C);
  const letter = (n, k, q = 0, W = 11, h = .5) => { const z = state(n, k, q, W, h), [body, ...cut] = C.draw(n, z), o = { W: z.W, body, cut: cut.filter(Boolean), z };
    if ('חמםס'.includes(n)) return { ...o, stems: [z.l, z.W - z.x], turns: [z.up, z.lr, z.ll] }; if ('כנ'.includes(n)) return { ...o, stems: [z.r], h: z.y - z.R, base: 15 - z.y, turns: [z.c] };
    const t = (n === 'ת' ? z.W : z.end) - z.a, slit = { neck: t - z.d, deep: z.d, h: z.h }; return n === 'ת' ? { ...o, ...slit, stems: [z.L - z.out, t], base: 15 - z.y, gap: z.a - z.L, turns: [z.c, z.e] } : { ...o, ...slit, stems: [t], turns: [z.c] }; };
  return { ...C, state, letter }; };
module.exports = { ...rules(core), core, rules, between, formula: formula.trim(), ALL: 'חתסםמכנורד' };
