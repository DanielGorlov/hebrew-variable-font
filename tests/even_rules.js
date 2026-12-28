// The proposal of tools/even_rules.js: one law for the axis of the width. Run: node tests/even_rules.js
const E = require('../tools/even_rules'), C = require('../tools/closed_rules'), bad = [], near = (a, b, e = .01) => Math.abs(a - b) < e, flat = d => d.replace(/-?\d+(\.\d+)?/g, x => (+x).toFixed(2)); let n = 0; const ok = (c, t) => { n++; if (!c) bad.push(t); }, on = (x, u) => near(x * u, Math.round(x * u));
const WIDE = { ח: [9, 13, 17], ת: [10, 14, 18], ס: [9, 13, 17], ם: [9, 13, 17], מ: [9, 13, 17], כ: [7, 11, 15], נ: [6, 9, 12], ו: [4, 6, 8], ר: [7, 11, 15], ד: [8, 12, 16] };
for (const c of E.ALL) for (let k = 1; k <= 9; k++) for (let W = 9; W <= 17; W += .5) for (const h of [0, .5, 1]) for (const q of [0, .25, .5, 1]) { const z = E.letter(c, k, q, W, h), old = C.letter(c, k, q, W, h), at = `${c} ${k}00 side ${q * 100} width ${W} height ${h * 100}`, two = 'חמםס'.includes(c);
  ok(!/NaN|undefined|Infinity/.test([z.body, ...z.cut].join()), `${at}: a broken outline`); ok(z.stems.every(t => t > 1 - 1e-6), `${at}: a stem of ${z.stems}`);
  // the usual width is as it is closed, and no width moves a height
  if (W === 13) ok(flat([z.body, ...z.cut].join()) === flat([old.body, ...old.cut].join()), `${at}: changed`); ok(near(z.z.R, old.z.R) && near(z.base ?? 0, old.base ?? 0) && near(two ? z.z.f : 0, two ? old.z.f : 0), `${at}: another height`);
  // all the letters go in step
  const [a, , b] = WIDE[c]; ok(near(z.W, a + (b - a) * (W - 9) / 8), `${at}: ${z.W} wide`);
  // what one sees at the usual width one sees in every width: the slit is a whole cube, also between the drawn widths, and beside it stays a cube. The corner at 800 is a cube at least
  if ('ורדת'.includes(c) && k > 1) ok(z.deep > 1 - 1e-6 && z.neck > 1 - 1e-6 && z.h > 1 - 1e-6 && Math.max(...z.stems) > 2 - 1e-6, `${at}: a slit ${z.deep} deep and ${z.h} high, a neck of ${z.neck}`);
  if (two && k < 9) ok(z.turns[0] > 1 - 1e-6, `${at}: the upper corner is ${z.turns[0]}`); if (c === 'נ') ok(near(z.W - z.z.x0, E.letter('ו', k, q, W, h).W), `${at}: the roof is not as wide as ו`); if (c === 'ו') ok(near(z.stems[0], E.letter('ד', k, q, W, h).stems[0]), `${at}: the stem is not that of ד`); if (c === 'ד') ok(near(z.W - z.z.end, 2), `${at}: the roof goes ${z.W - z.z.end} past the stem`); }
// the numbers of the drawn widths at balance 0, and each stem grows with the weight and with the width
for (const [i, W] of [[0, 9], [1, 13], [2, 17]]) for (const c of E.ALL) for (let k = 1; k <= 9; k++) { const z = E.letter(c, k, 0, W), t = Math.max(...z.stems), at = `${c} ${k}00 width ${W}`; ok('ורד'.includes(c) ? on(t, 4) : 'כנ'.includes(c) || on(t, 2), `${at}: a stem of ${t}`); if ('כנ'.includes(c)) continue; if (k > 1) ok(t > Math.max(...E.letter(c, k - 1, 0, W).stems) + .2, `${at}: the stem does not grow with the weight`); if (i && k > 1) ok(t >= Math.max(...E.letter(c, k, 0, W - 4).stems) - 1e-6, `${at}: the stem shrinks in a wider letter`);
  if ('חת'.includes(c)) for (const q of [0, .5, 1]) { const y = E.letter(c, k, q, W); ok(near(c === 'ח' ? W - y.stems[0] - y.stems[1] : y.gap, E.WHITE[W][k - 1]), `${at}: a white of another width`); } }
// ת at 50 has its white in the middle of the whole letter, in every drawn width
for (const W of [9, 13, 17]) for (let k = 2; k <= 9; k++) { const z = E.letter('ת', k, .5, W); ok(near(1 + z.stems[0] + z.gap / 2, z.W / 2), `ת ${k}00 width ${W}: the white is not in the middle`); }
console.log(bad.length ? [...new Set(bad)].slice(0, 25).join('\n') + `\n${bad.length} broken of ${n}` : `the proposal holds, ${n} checks`); process.exit(bad.length ? 1 : 0);
