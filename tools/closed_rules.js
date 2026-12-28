// The ten letters that are closed from 100 to 900 (27.12.2026), drawn from the rules of the spec alone, before they are built into the lab: ח מ ם ס כ נ ו ר ד ת.
// Every number here stands in the spec, chapters 4, 5 and 7. This is the ONE place of the calculation: the pictures (tools/closed_pictures.js), the live sliders (tools/axes_demo.js) and the tests all take it from here.
const fs = require('fs'), path = require('path');
// FORM(base) is lab/src/formula.js with the base as an argument. It is text, because the live page may not build functions out of text and gets it written into its script
let formula = fs.readFileSync(path.join(__dirname, '../lab/src/formula.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); const swap = (a, b) => { if (!formula.includes(a)) throw Error('not found: ' + a); formula = formula.replace(a, b); };
// How wide the white of ח is in every weight, in the three widths that are drawn, 9, 13 and 17 (28.12 11:16 and 13:40). It is one cube at 900, and on the way every measure stands on half cubes. The lab still has the usual width 11, so here the measures across are changed.
// Every other measure x at the usual width is 1 + (x - 1)(W - 3)/10 in a letter of another width
const WHITES = { 9: [7, 6, 5.5, 5, 4, 3.5, 2.5, 2, 1], 13: [11, 10, 8.5, 7.5, 6, 5, 3.5, 2.5, 1], 17: [15, 13.5, 11.5, 10, 8, 6.5, 4.5, 3, 1] };
for (const [a, b] of [['DRAWN=[7,11,15]', 'DRAWN=[9,13,17]'], ['W:[7,15]', 'W:[9,17]'], ['W<11?0:1', 'W<13?0:1'], ['1+(x-1)*(W-3)/8', '1+(x-1)*(W-3)/10'], ['1+(x-1)*8/(W-3)', '1+(x-1)*10/(W-3)'], ['wideAt(W,10-Math.min(k,9))', 'WHITES[W][Math.min(k,9)-1]'], ['want=wideAt(W,q)', 'want=1+(q-1)*(sum-2)/(11-s11||1)'], ['s11=spaceAt(11,k),c=9.5-a.p*8', 's11=spaceAt(13,k),c=11.5-a.p*10'], ['Math.round(2*x+1e-6)/2', 'Math.round(4*x+1e-6)/4']]) swap(a, b);
swap('const FORMULA=(()=>{', `const FORM=(FOOT=>{const WHITES=${JSON.stringify(WHITES)};`); swap(/FOOT=\[[^\]]*\],/.exec(formula)[0], ''); swap('ink}})();', 'ink,WHITES}});');
const core = FORM => {
  const made = {}, of = f => made[f] = made[f] || FORM(Array(10).fill(f)), plain = of(1), whole = r => r < 1 - 1e-6 ? 0 : r;
  // the white between the stems of ח at the usual width, 100 to 900 (28.12 11:16)
  const WHITES = plain.WHITES, WHITE = WHITES[13];
  const OPEN = [13, 11, 9, 7, 5, 4, 3, 2, 1], SLIT = [1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1, 1], TURN = [2, 2, 2, 2, 2, 2, 2, 1, 0], LOW = [2, 2.5, 3, 3, 3, 3, 2, 1, 0];
  const WIDE = { כ: 12, נ: 10, ו: 6, ר: 11, ד: 12 }, PACE = { כ: .75, נ: .5 }, LEG = { ו: k => k < 3 ? k : 3 + (k - 3) / 2, ר: k => k < 5 ? k : 5 + (k - 5) / 2, ד: k => k < 3 ? k : 3 + (k - 3) / 2 }, SIDE = { ר: [1, 2, 3.5, 4.5, 6, 7, 7.5, 8, 8.5], ד: [1, 2, 3, 4, 5, 6, 6.5, 7, 7.5] };
  // The same stems in the narrowest and in the widest letter (28.12 13:40), at balance 50 and then, for ר ד, at 0 and 100. From 200 a stem is 2 cubes at least in every width, one for the slit and one for the neck, and from 500 the white under the roof is the same in ר and ד
  const THIN = { 9: [1, 2, 2.5, 2.75, 3, 3.25, 3.5, 3.75, 4], 17: [1, 2.5, 3.5, 4.25, 5, 5.75, 6.5, 7.25, 8] }, MIDS = { ו: THIN, ד: THIN, ר: { 9: [1, 2, 2.5, 3, 3.5, 3.75, 4, 4.25, 4.5], 17: [1, 2.5, 4, 5.25, 6.5, 7.25, 8, 8.75, 9.5] } }, SIDES = { ר: { 9: [1, 2, 2.5, 3, 4, 4.5, 5, 5.25, 5.5], 17: [1, 2.5, 4.5, 6, 8, 9.5, 10.25, 11, 11.75] }, ד: { 9: [1, 2, 2.5, 2.75, 3, 3.5, 4, 4.25, 4.5], 17: [1, 2.5, 4, 5.5, 7, 8.5, 9.25, 10, 10.75] } };
  // The heights of one state, the same in every letter and every balance to the sides. k the weight in hundreds, h the balance of the height, 0 to 1. Closed by him, 27.12 17:33:
  // the roof R and the base (foot, of מ ם ס ת) behave as the two stems do. Together they are a cube more than the weight. At 50 they are equal, at 0 the roof is one cube and the base has the rest, at 100 the other way round.
  // open: the opening of כ נ, by the weight alone. It hangs under the roof. It closes 2 cubes a weight till 500 and then 1, and from 500 it is as high as the white of ס is wide (28.12 08:23). slit: the upper slit of ו ר ד ת, one cube in the light and in the heavy weights and 1½ from 400 to 700 (28.12 07:47)
  const heights = (k, h) => { const R = 1 + h * (k - 1); return { R, foot: k + 1 - R, open: OPEN[k - 1], slit: SLIT[k - 1] }; };
  // how thick the stem of כ נ is, and with it the neck of the letters that take it: it grows with the thinner stem of ח, at the pace of the width of the letter
  // black: what the two stems of ח have together over one cube each, 0 to 10
  const black = k => { const i = Math.min(8, Math.floor(k) - 1), j = Math.min(8, i + 1); return 11 - WHITE[i] - (WHITE[j] - WHITE[i]) * (k - i - 1); };
  const thin = (n, k, q) => { const s = plain.state('ח', { k, W: 13, p: q, d: 0, R: 2 }); return 1 + PACE[n] * (Math.min(s.l, s.r) - 1) * (Math.min(k, 9) - 1) / (black(k) || 1); };
  // how thick the stem of ו ר ד is. One cube at 100, and 2 at 200, room for a slit and a neck of a whole cube each (closed 27.12 14:55). ר grows a cube a weight till 500 and ד till 300, and from there half a cube (closed 28.12 08:23).
  // ו has the very stem of ד at balance 50 (28.12 11:16)
  // That is their stem at balance 50, where ח has two equal stems. At balance 0 and 100 (side 1) ח has one thick stem, and ר ד looked too light beside it, so there their stem is thicker (28.12 13:10): the white under the roof of ר is the white of ח less one cube until 600, and then half a cube less in every weight, down to 2½. From 500 it is the same in ד. ו has no room for it, at 900 its stem is the whole letter
  const leg = (n, k, side = 0, W = 13) => { const mid = W === 13 ? LEG[n](k) : MIDS[n][W][k - 1]; return mid + (SIDE[n] ? ((W === 13 ? SIDE[n] : SIDES[n][W])[k - 1] - mid) * side : 0); };
  // the upper slit: beside it stays a neck as thick as the thin stem of its model, and it is a cube deep at least, as long as the neck keeps a cube. A stem under 2 cubes, at 100 and in the narrow letters, has none
  const deepOf = (t, neck) => t < 2 - 1e-6 ? 0 : Math.max(Math.min(1, t - 1), t - neck);
  // how wide a letter is when ח is W wide. All the letters go in step: a cube more in ח is a cube more in the others, but three quarters in נ and a half in ו (28.12 13:40). ת is ח and a foot of one cube (27.12 16:45), in every width
  const widthOf = (n, W) => 'חמםס'.includes(n) ? W : n === 'ת' ? W + 1 : WIDE[n] + (W - 13) * ({ ו: .5, נ: .75 }[n] || 1);
  // The measures of one drawn state, always under the same names, so that two states can be mixed. n the letter, q the balance to the sides, 0 to 1, which fills the whole slider in every weight (closed 27.12 17:33), W the width of ח (13 is the usual one), h the balance of the height, 0 to 1.
  // At 1000 only ח מ ם ס are closed, the others stay for now as at 900
  const nums = (n, k, q, W = 13, h = .5) => { const two = 'חמםס'.includes(n); if (k > 9 && !two) k = 9; if (k < 10) q = .5 + (q - .5) * black(k) / 10; const g = heights(Math.min(k, 9), h), R = g.R, w = (W - 3) / 10, X = x => 1 + (x - 1) * w;
    // מ at 900 (his idea, 28.12 13:12, chosen 13:17): its foot is the foot of ם there too. Over it lies a white of one cube, two cubes wide at least, and the slit goes down from its left end, so the slit turns to the right at its top, as in ת, and one sees the foot of the right stem. The right end of the white goes along until the middle of the letter and stays there, so towards balance 100 the white gets longer, as in ת (his idea, 13:46, chosen 13:51)
    if (n === 'מ' && k === 9) { const y = 15 - g.foot, l = 1 + (1 - q) * (W - 4); return { ...of(g.foot).shape(n, { k, W, p: q, d: 0, R }), l, x: Math.max(l + 2, W / 2), top: y - 1, end: y, up: 0, lr: 0, ll: 0, sl: l, sr: l + 1, sy: y }; }
    if (two) { const z = of(g.foot).shape(n, { k, W, p: q, d: 0, R }), r = W - z.x; if (n !== 'מ' || k > 8) return z;
      // the inner corner at the foot of מ goes by the weight and the right stem, as he saw it on 25.12, and not by the height of the foot, which is half as high since 27.12. What bounds it is what bounds that of ס: three cubes, the stem and the foot together, and the white less one cube (28.12 13:37)
      return { ...z, lr: whole(Math.max(z.lr, Math.min(3, r + k - 2, r + g.foot, (k + 3) / 2, z.x - z.l - 1, 14 - g.foot - R))) }; }
    const width = widthOf(n, W);
    if ('כנ'.includes(n)) { const r = X(thin(n, k, q)); return { W: width, R, r, y: R + g.open, x0: n === 'נ' ? width - widthOf('ו', W) - 2 * (W - 3) / 10 : 0, c: whole(Math.max(0, Math.min(LOW[k - 1], g.open - 1, width - r - 1))) }; }
    // the round of the slit is a whole quarter of a circle, as high as the slit, or as wide as it is deep where the neck leaves it less. At 900 it is sharp, as every other white there (28.12 07:44)
    const cut = (d, more) => { const h = d > .001 ? g.slit : 0; return { W: width, R, d, h, c: k > 8 ? 0 : whole(Math.min(d, h)), ...more }; };
    // ת has the white of ח and its two stems together, and the heavy one always stands on the right. The foot makes the left side look thicker, so the white stands half a cube to the left: at 50 it is in the middle
    // of the whole letter, the left stem is as thick as the neck, and with its foot as wide as the right stem (27.12 16:46 and 16:54)
    if (n === 'ת') { const h = plain.shape('ח', { k, W, p: q, d: 0, R: 2 }), both = h.l + W - h.x, left = 1 + (Math.min(h.l, W - h.x) - 1) * Math.max(0, 1 - 1 / (both - 2 || 1)), right = both - left, out = 1, L = out + left; return cut(deepOf(right, left), { a: width - right, L, out, y: 15 - g.foot, e: whole(Math.min(TURN[k - 1], g.foot + left - 2, out)) }); }
    // the neck is thickest at 50, a cube at 0 and 100, and goes from one to the other by the same step at every stop. So does the left stem of ת (closed 27.12 21:15): no place of the slider where nothing moves
    const end = width - (n === 'ד' ? 2 : 0), side = Math.abs(2 * q - 1) * 10 / (black(k) || 1), s = leg(n, k, side, W); const most = Math.min(X(thin(n === 'ו' ? 'נ' : 'כ', k, .5)), Math.max(1, leg(n, k, 0, W) - 1)), neck = 1 + (most - 1) * (1 - side); return cut(deepOf(s, neck), { end, a: end - s }); };
  const N = x => +x.toFixed(4), turn = (r, x, y) => r > .001 ? `A${N(r)} ${N(r)} 0 0 0 ${N(x)} ${N(y)}` : '', slit = z => z.d > .001 ? `V${N(z.R + z.h)}H${N(z.a + z.d - z.c)}${turn(z.c, z.a + z.d, z.R + z.h - z.c)}` : '';
  // the outline: the first path is ink, the others are cut out of it
  const draw = (n, z) => 'חמםס'.includes(n) ? plain.paths(z) : 'כנ'.includes(n) ? [`M${N(z.x0)} 0H${N(z.W)}V12A3 3 0 0 1 ${N(z.W - 3)} 15H0V${N(z.y)}H${N(z.W - z.r - z.c)}${turn(z.c, z.W - z.r, z.y - z.c)}V${N(z.R)}H${N(z.x0)}Z`]
    : n === 'ת' ? [`M0 0H${N(z.W)}V15H${N(z.a)}${slit(z)}V${N(z.R)}H${N(z.L)}V15H0V${N(z.y)}H${N(z.out - z.e)}${turn(z.e, z.out, z.y - z.e)}V${N(z.R)}H0Z`] : [`M0 0H${N(z.W)}V${N(z.R)}H${N(z.end)}V15H${N(z.a)}${slit(z)}V${N(z.R)}H0Z`];
  // how many stops the balance to the sides has: one for every half cube that goes from side to side, and for a quarter where the black is not whole, so that 50 is always one of them
  const stops = k => black(k) % 1 ? 4 * black(k) : 2 * black(k);
  // the law across, for the live sliders: span is the most that black can be, at 900
  const across = { span: 10, black };
  // the gap between two letters that stand side by side, right and then left, in cubes (28.12 12:59). It goes with the white inside the letters: a fifth of the white of ח, on half cubes, and from 500 one cube. ת has a white over its foot, so half a cube less. Beside an open side, the opening of כ נ and the white under the roof of ו ר ד, it is one cube
  // In a letter wider than the usual one the gap goes with the white of ח in that width (28.12 13:32): it is drawn at the widest too, and between them it grows by even steps. In the narrow widths it stays as at the usual width
  const fifth = w => Math.max(1, Math.round(w / 2.5) / 2), GAP = [WHITE.map(fifth), WHITES[17].map(fifth)], wide = (k, W) => { const i = Math.max(0, Math.min(8, Math.floor(k + 1e-6) - 1)), j = Math.min(8, i + 1), at = G => G[i] + (G[j] - G[i]) * Math.max(0, Math.min(1, k - i - 1)); return at(GAP[0]) + (at(GAP[1]) - at(GAP[0])) * Math.max(0, W - 13) / 4; };
  const gap = (right, left, k, W = 13) => left === 'ד' || !'חסםמת'.includes(right) ? 1 : Math.max(1, wide(k, W) - (right === 'ת' ? .5 : 0)), space = (k, W = 13) => 2 * wide(k, W) + 3;
  return { OPEN, SLIT, gap, space, stops, across, widthOf, heights, thin, leg, nums, draw }; };
// The way between the drawn states, as in a variable font: the height is drawn at 0, 50 and 100 (or at every step of a law that has more places), the weights at every hundred, the widths at 9, 13 and 17,
// and the balance to the sides at every half cube that a stem can give, so in a light weight there are fewer states, and they still fill the whole slider
const between = C => { const mix = (a, b, t) => { const o = {}; for (const i in a) o[i] = a[i] + (b[i] - a[i]) * t; return o; }, along = (f, x, step) => { const i = Math.floor(x / step + 1e-6), t = x / step - i; return t < 1e-6 ? f(i * step) : mix(f(i * step), f((i + 1) * step), t); };
  // con is the place of Contrast, for a law that has it (places: the step between its drawn states)
  const at = (n, k, q, W, h, con) => along(h => along(k => along(q => along(x => C.nums(n, k, q, x + 9, h, con), W - 9, 4), q, 1 / Math.max(1, C.stops(k))), k, 1), h, C.step || .5); return (n, k, q, W, h, con = 0) => C.places ? along(c => at(n, k, q, W, h, c), con, C.places) : at(n, k, q, W, h); };
const make = new Function(formula + ';return FORM')();
// The rules of one core as letters for a picture or a test: the outline, and the measures one asks for
const rules = core => { const C = core(make), state = between(C);
  const letter = (n, k, q = 0, W = 13, h = .5, con = 0) => { const z = state(n, k, q, W, h, con), [body, ...cut] = C.draw(n, z), o = { W: z.W, body, cut: cut.filter(Boolean), z };
    if ('חמםס'.includes(n)) return { ...o, stems: [z.l, z.W - z.x], turns: [z.up, z.lr, z.ll] }; if ('כנ'.includes(n)) return { ...o, stems: [z.r], h: z.y - z.R, base: 15 - z.y, turns: [z.c] };
    const t = (n === 'ת' ? z.W : z.end) - z.a, slit = { neck: t - z.d, deep: z.d, h: z.h }; return n === 'ת' ? { ...o, ...slit, stems: [z.L - z.out, t], base: 15 - z.y, gap: z.a - z.L, turns: [z.c, z.e] } : { ...o, ...slit, stems: [t], turns: [z.c] }; };
  return { ...C, state, letter }; };
module.exports = { ...rules(core), core, rules, between, formula: formula.trim(), ALL: 'חתסםמכנורד' };
