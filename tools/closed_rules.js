// The ten letters that are closed from 100 to 900 (27.12.2026), drawn from the rules of the spec alone, before they are built into the lab: ח מ ם ס כ נ ו ר ד ת.
// Every number here stands in the spec, chapters 4, 5 and 7. This is the ONE place of the calculation: the pictures (tools/closed_pictures.js), the live sliders (tools/axes_demo.js) and the tests all take it from here.
const fs = require('fs'), path = require('path');
// FORM(base) is lab/src/formula.js with the base as an argument. It is text, because the live page may not build functions out of text and gets it written into its script
let formula = fs.readFileSync(path.join(__dirname, '../lab/src/formula.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); const swap = (a, b) => { if (!formula.includes(a)) throw Error('not found: ' + a); formula = formula.replace(a, b); };
swap('const FORMULA=(()=>{', 'const FORM=(FOOT=>{'); swap(/FOOT=\[[^\]]*\],/.exec(formula)[0], ''); swap('ink}})();', 'ink}});');
const core = FORM => {
  const BASE = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], OPEN = [12, 11.5, 9, 7, 5.5, 4, 3, 2, 1], SLIT = [2, 2, 2, 2, 2, 2, 3, 2, 1], TURN = [2, 2, 2, 2, 2, 2, 2, 1, 0], LOW = [2, 2.5, 3, 3, 3, 3, 2, 1, 0];
  const WIDE = { כ: 9, נ: 7, ו: 4, ר: 9, ד: 10 }, PACE = { כ: .75, נ: .5 }, LEG = { ו: 3 / 8, ר: 5 / 6, ד: 2 / 3 };
  // The heights of one state, the same in every letter and every balance. k the weight in hundreds, R the roof in cubes, t the slider of the base, 0 to 1. All closed by him, 27.12 15:47 and 16:11.
  // foot: the base of מ ם ס ת. 50 is the usual one, 100 the middle between the roof and the ground, 0 two cubes (or the usual one, where it is lower). A thick roof pushes it down to that middle, so a foot never turns into a stem.
  // open: the opening of כ נ. It hangs on the roof, and its base goes with the foot, one cube at most from 700. The base stops 2 cubes above the line of the foot, and at 100 and 200 it stands on that line.
  // slit: the upper slit of ו ר ד ת, from 700 on the line of כ נ. strip: from which row the white of מ at 900 goes down, always row 7, or 3 cubes under a thick roof
  const heights = (k, R, t) => { const b = BASE[k - 1], mid = (15 - R) / 2, low = Math.min(b, 2), high = Math.max(b, mid), want = t < .5 ? low + (b - low) * 2 * t : b + (high - b) * (2 * t - 1), foot = Math.min(want, mid), move = k < 7 ? want - b : Math.max(-1, Math.min(1, want - b));
    const open = 15 - R - Math.min(14 - R, k < 3 ? foot : Math.max(foot + 2, 15 - R - OPEN[k - 1] + move)); return { foot, open, slit: k > 6 ? open : SLIT[k - 1], strip: Math.max(7, R + 3) }; };
  const made = {}, of = f => made[f] = made[f] || FORM(Array(10).fill(f)), plain = of(1), whole = r => r < 1 - 1e-6 ? 0 : r;
  // how thick the stem of כ נ is, and with it the neck of the letters that take it: it grows with the thinner stem of ח, at the pace of the width of the letter
  const thin = (n, k, q) => { const s = plain.state('ח', { k, W: 11, p: q, d: 0, R: 2 }); return 1 + PACE[n] * (Math.min(s.l, s.r) - 1); };
  // how thick the stem of ו ר ד is. From 200 it is 2 at least, room for a slit and a neck of a whole cube each (closed 27.12 14:55)
  const leg = (n, k) => k < 2 ? 1 : Math.max(2, 1 + LEG[n] * (k - 1));
  // the upper slit: beside it stays a neck as thick as the thin stem of its model, and it is a cube deep at least, as long as the neck keeps a cube
  const deepOf = (t, neck) => Math.max(Math.min(1, t - 1), t - neck);
  // how wide a letter is when ח is W wide. ת is ח and a foot of one cube (27.12 16:45), in every width
  const widthOf = (n, W) => 'חמםס'.includes(n) ? W : n === 'ת' ? W + 1 : 1 + (WIDE[n] - 1) * (W - 3) / 8;
  // The measures of one drawn state, always under the same names, so that two states can be mixed. n the letter, q the balance 0 to 1, W the width of ח (11 is the usual one, the width is still open).
  // At 1000 only ח מ ם ס are closed, the others stay for now as at 900
  const nums = (n, k, q, W = 11, R = 2, t = .5) => { const two = 'חמםס'.includes(n); if (k > 9 && !two) k = 9; const g = heights(Math.min(k, 9), R, t), w = (W - 3) / 8, X = x => 1 + (x - 1) * w;
    if (two) return of(n === 'מ' && k === 9 ? 15 - g.strip : g.foot).shape(n, { k, W, p: q, d: 0, R });
    const width = widthOf(n, W);
    if ('כנ'.includes(n)) { const r = X(thin(n, k, q)), h = g.open; return { W: width, R, r, y: R + h, x0: n === 'נ' ? width - 1 - 3 * w : 0, c: whole(Math.max(0, Math.min(LOW[k - 1], h - 1, width - r - 1))) }; }
    const cut = (d, more) => { const h = d > .001 ? g.slit : 0; return { W: width, R, d, h, c: whole(Math.min(TURN[k - 1], d, h)), ...more }; };
    // ת has the white of ח and its two stems together, and the heavy one always stands on the right. The foot makes the left side look thicker, so the white stands half a cube to the left: at 50 it is in the middle
    // of the whole letter, the left stem is as thick as the neck, and with its foot as wide as the right stem (27.12 16:46 and 16:54)
    if (n === 'ת') { const h = plain.shape('ח', { k, W, p: q, d: 0, R: 2 }), both = h.l + W - h.x, left = Math.max(1, Math.min(h.l, W - h.x) - .5), right = both - left, out = 1, L = out + left; return cut(deepOf(right, left), { a: width - right, L, out, y: 15 - g.foot, e: whole(Math.min(TURN[k - 1], g.foot + left - 2, out)) }); }
    const end = width - (n === 'ד' ? 1 + w : 0), s = X(leg(n, k)); return cut(deepOf(s, X(thin(n === 'ו' ? 'נ' : 'כ', k, q))), { end, a: end - s }); };
  const N = x => +x.toFixed(4), turn = (r, x, y) => r > .001 ? `A${N(r)} ${N(r)} 0 0 0 ${N(x)} ${N(y)}` : '', slit = z => z.d > .001 ? `V${N(z.R + z.h)}H${N(z.a + z.d - z.c)}${turn(z.c, z.a + z.d, z.R + z.h - z.c)}` : '';
  // the outline: the first path is ink, the others are cut out of it
  const draw = (n, z) => 'חמםס'.includes(n) ? plain.paths(z) : 'כנ'.includes(n) ? [`M${N(z.x0)} 0H${N(z.W)}V12A3 3 0 0 1 ${N(z.W - 3)} 15H0V${N(z.y)}H${N(z.W - z.r - z.c)}${turn(z.c, z.W - z.r, z.y - z.c)}V${N(z.R)}H${N(z.x0)}Z`]
    : n === 'ת' ? [`M0 0H${N(z.W)}V15H${N(z.a)}${slit(z)}V${N(z.R)}H${N(z.L)}V15H0V${N(z.y)}H${N(z.out - z.e)}${turn(z.e, z.out, z.y - z.e)}V${N(z.R)}H0Z`] : [`M0 0H${N(z.W)}V${N(z.R)}H${N(z.end)}V15H${N(z.a)}${slit(z)}V${N(z.R)}H0Z`];
  return { BASE, OPEN, SLIT, widthOf, heights, thin, leg, nums, draw }; };
// A proposal that waits for his word (27.12 16:50): one slider for the roof and the base together, 0 to 1. 0 is a heavy bottom (roof 1, base 100), the middle the usual state, 1 a heavy top (roof 9, base 0)
const oneHeight = h => ({ roof: h < .5 ? 1 + 2 * h : 2 + 14 * (h - .5), base: 100 * (1 - h) });
const C = core(new Function(formula + ';return FORM')());
// One letter for a picture: its outline, and the measures a picture or a test asks for. o: R the roof in cubes, base the slider of the base, 0 to 1
function letter(n, k, q = 0, W = 11, { R = 2, base = .5 } = {}) { const z = C.nums(n, k, q, W, R, base), [body, ...cut] = C.draw(n, z), o = { W: z.W, body, cut: cut.filter(Boolean) };
  if ('חמםס'.includes(n)) return { ...o, s: z, stems: [z.l, z.W - z.x], turns: [z.up, z.lr, z.ll] }; if ('כנ'.includes(n)) return { ...o, stems: [z.r], h: z.y - R, base: 15 - z.y, turns: [z.c] };
  const t = (n === 'ת' ? z.W : z.end) - z.a, slit = { neck: t - z.d, deep: z.d, h: z.h }; return n === 'ת' ? { ...o, ...slit, stems: [z.L - z.out, t], base: 15 - z.y, gap: z.a - z.L, turns: [z.c, z.e] } : { ...o, ...slit, stems: [t], turns: [z.c] }; }
module.exports = { letter, oneHeight, core, formula: formula.trim(), ...C, ALL: 'חתסםמכנורד', make: new Function(formula + ';return FORM')() };
