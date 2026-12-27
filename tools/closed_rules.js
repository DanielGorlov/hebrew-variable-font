// The ten letters that are closed from 100 to 900 (27.12.2026), drawn from the rules of the spec alone, before they are built into the lab: ח מ ם ס כ נ ו ר ד ת.
// Every number here stands in the spec, chapters 4, 5 and 7. letter() gives one letter as a path, facts() gives its measures, so that a tool can check them.
// k the weight in hundreds, q the balance 0 to 1, W the width of ח (11 is the usual one; the width is still open).
// Two things may be turned for a question. deep200: how ר ד ת look where their stem is under 2 cubes ('now', 'two', 'none'). vav 'two': ו has the slit from 200 as well, in a stem of 2. line: how far the axis of the foot moves the lines, and slitMoves, whether the upper slit goes with נ כ.
// up is an idea of 27.12 14:02, a balance of top and bottom: the white goes that many cubes down, the roof gains them and the base loses them. roof is the roof alone
const fs = require('fs'), path = require('path');
const BASE = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], OPEN = [12, 11.5, 9, 7, 5.5, 4, 3, 2, 1], SLIT = [2, 2, 2, 2, 2, 2, 3, 2, 1], TURN = [2, 2, 2, 2, 2, 2, 2, 1, 0], LOW = [2, 2.5, 3, 3, 3, 3, 2, 1, 0];
const WIDE = { כ: 9, נ: 7, ו: 4, ר: 9, ד: 10, ת: 12 }, PACE = { כ: .75, נ: .5 }, LEG = { ו: 3 / 8, ר: 5 / 6, ד: 2 / 3 }, NECK = { ו: 'נ', ר: 'כ', ד: 'כ', ת: 'כ' };
const src = fs.readFileSync(path.join(__dirname, '../lab/src/formula.js'), 'utf8'), make = foot => new Function(src.replace(/FOOT=\[[^\]]*\]/, `FOOT=[${foot}]`) + ';return FORMULA')();
const F = make([...BASE, 5]), N = x => +x.toFixed(4), turn = (r, x, y) => r > .001 ? `A${N(r)} ${N(r)} 0 0 0 ${N(x)} ${N(y)}` : '', whole = r => r < 1 - 1e-6 ? 0 : r;
const heavy = (k, q) => F.state('ח', { k, W: 11, p: q, d: 0, R: 2 }), thin = (n, k, q) => { const s = heavy(k, q); return 1 + PACE[n] * (Math.min(s.l, s.r) - 1); };
// the axis of the foot. From 700 up נ כ move one cube at most, and no opening goes under one cube
const opening = (k, o) => { const m = o.line || 0; return Math.max(1, OPEN[k - 1] - (k < 7 ? m : Math.max(-1, Math.min(1, m)))); };
const roof = o => 2 + (o.up || 0) + (o.roof || 0);
const upper = (k, o) => k > 6 && o.slitMoves ? opening(k, o) : SLIT[k - 1];

// the base goes into the formula itself with the shift in it, or a shift of half a cube would be the way between two whole ones and leave rounds under a cube
const made = {}, moved = o => o.up ? made[o.up] = made[o.up] || make([...BASE, 5].map(b => Math.max(1, b - o.up))) : F;
function stems(n, k, q, W, o) { const d = (n === 'מ' && k === 9 ? 3 : 0) + (o.line || 0), s = moved(o).shape(n, { k, W, p: q, d, R: roof(o) }), [body, ...cut] = F.paths(s); return { W, body, cut: cut.filter(Boolean), s, stems: [s.l, W - s.x], turns: [s.up, s.lr, s.ll] }; }
function open(n, k, q, w, o) { const W = 1 + (WIDE[n] - 1) * w, r = 1 + (thin(n, k, q) - 1) * w, h = opening(k, o), R = roof(o), x0 = n === 'נ' ? W - 1 - 3 * w : 0, y = R + h, c = Math.max(0, Math.min(LOW[k - 1], h - 1, W - r - 1));
  return { W, stems: [r], base: 15 - R - h, h, turns: [c], body: `M${N(x0)} 0H${N(W)}V12A3 3 0 0 1 ${N(W - 3)} 15H0V${N(y)}H${N(W - r - c)}${turn(c, W - r, y - c)}V${N(R)}H${N(x0)}Z`, cut: [] }; }
// how thick the stem of ו ר ד is. ו has no upper slit up to 300, and there it is as thick as the stem of נ
function leg(n, k, q, o) { if (n === 'ו' && k < 4) return o.vav === 'two' && k > 1 ? 2 : thin('נ', k, q); const t = 1 + LEG[n] * (k - 1); return n !== 'ו' && t < 2 && k > 1 ? o.deep200 === 'two' ? 2 : o.deep200 === 'none' ? thin('כ', k, q) : t : t; }
// the upper slit: beside it stays a neck as thick as the thin stem of its model, and it is a cube deep at least, as long as the neck keeps a cube
const deepOf = (t, neck, none) => none ? 0 : Math.max(Math.min(1, t - 1), t - neck);
function one(n, k, q, w, o) { const over = n === 'ד' ? 1 + w : 0, W = 1 + (WIDE[n] - 1) * w, t11 = leg(n, k, q, o), t = 1 + (t11 - 1) * w, neck = 1 + (thin(NECK[n], k, q) - 1) * w, R = roof(o), d = deepOf(t, neck, n === 'ו' && k < 4 && (o.vav !== 'two' || k < 2) || n !== 'ו' && o.deep200 === 'none' && 1 + LEG[n] * (k - 1) < 2), h = d > .001 ? upper(k, o) : 0, end = W - over, a = end - t, c = Math.min(TURN[k - 1], d, h);
  return { W, stems: [t], neck: t - d, deep: d, h, turns: [c], body: `M0 0H${N(W)}V${N(R)}H${N(end)}V15H${N(a)}${d > .001 ? `V${N(R + h)}H${N(a + d - c)}${turn(c, a + d, R + h - c)}` : ''}V${N(R)}H0Z`, cut: [] }; }
function tav(k, q, w, o) { const X = x => 1 + (x - 1) * w, W = X(12), out = 2 * w, l = X(thin('כ', k, q)), L = out + l, foot = F.state('ם', { k, W: 11, p: 0, d: (o.line || 0) - (o.up || 0), R: roof(o) }).f, R = roof(o), need = o.deep200 === 'two' && k > 1 ? X(2) : 1, a = Math.min(L + Math.max(1, X(9 - k)), W - need), t = W - a, d = deepOf(t, l, o.deep200 === 'none' && t < 2 - 1e-6), h = d > .001 ? upper(k, o) : 0, c = Math.min(TURN[k - 1], d, h), e = whole(Math.min(TURN[k - 1], foot + l - 2, out)), y = 15 - foot;
  return { W, stems: [l, t], neck: t - d, deep: d, h, base: foot, gap: a - L, turns: [c, e], body: `M${N(w)} 0H${N(W)}V15H${N(a)}${d > .001 ? `V${N(R + h)}H${N(a + d - c)}${turn(c, a + d, R + h - c)}` : ''}V${N(R)}H${N(L)}V15H0V${N(y)}H${N(out - e)}${turn(e, out, y - e)}V${N(R)}H${N(w)}Z`, cut: [] }; }
function letter(n, k, q = 0, W = 11, o = {}) { const w = (W - 3) / 8; return 'חמםס'.includes(n) ? stems(n, k, q, W, o) : 'כנ'.includes(n) ? open(n, k, q, w, o) : n === 'ת' ? tav(k, q, w, o) : one(n, k, q, w, o); }
module.exports = { letter, thin, leg, BASE, OPEN, SLIT, ALL: 'חתסםמכנורד', F, make };
