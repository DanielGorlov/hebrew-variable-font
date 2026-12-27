// The heights are the same in every balance to the sides and in every letter that shares a line, at every place of the balance of the height (27.12 15:47: the balance never moves a height, all the bases stand on one line). Run: node tests/one_line.js
// It asks the live sketch of the axes (tools/axes_demo.js) itself, without a browser, in the closed rules and in the proposal.
const { ways } = require('../tools/axes_demo'), bad = {}, ok = (c, rule, t) => c || (bad[rule] = bad[rule] || []).push(t);
const near = (a, b) => Math.abs(a - b) < 1e-6, Q = [0, .125, .25, .375, .5, .625, .75, .875, 1], H = Array.from({ length: 17 }, (_, i) => i / 16);
// the line under the white of a letter, from the top, and the end of its upper slit
const line = (n, z) => 'חמםס'.includes(n) ? 15 - z.f : z.y, slit = z => z.R + z.h;
let count = 0; for (const w in ways) for (const W of [7, 9, 11, 15]) for (let k = 1; k <= 9; k += .5) { let last = null; for (const h of H) { const at = `${w} ${k * 100} height ${h * 100} width ${W}`, one = {};
  for (const n of 'םסמתכנורד') { const v = Q.map(q => ways[w](n, k, q, W, h)), y = v.map(z => 'ורד'.includes(n) ? slit(z) : line(n, z)); count += Q.length; one[n] = y[0]; if (k > 1 || !'ורד'.includes(n)) ok(y.every(x => near(x, y[0])), 'the balance to the sides moves a height', `${n} ${at}: ${[...new Set(y.map(x => x.toFixed(2)))]}`); if (n === 'ת' && k > 1) one.slit = slit(v[0]);
    ok(n === 'מ' && k > 8 || v.every(z => near(z.R, 1 + h * (k - 1))), 'not under one roof', `${n} ${at}`); }
  // ס stops at a base of 2 at 800 and 900, or its round corners would tear from the thin stem
  for (const n of k <= 8 ? 'סמת' : 'סת') ok(near(one[n], one.ם) || n === 'ס' && k > 7 && h > .5 && one.ם - one.ס < 1 + 1e-6, 'not on the line of ם', `${n} ${at}: ${one[n].toFixed(2)}, ם ${one.ם.toFixed(2)}`);
  ok(near(one.כ, one.נ), 'כ and נ are not on one line', at); const d = one.ם - one.כ; ok(d > -1e-6, 'the white of כ ends under the line of ס', at); if (Number.isInteger(k)) ok(near(d, 0) || w === 'same' || d > 2 - 1e-6, 'the white of כ ends less than 2 cubes from the line of ס', `${at}: ${d.toFixed(2)}`);
  if (k >= 7) for (const n of ['ו', 'ר', 'ד', 'slit']) ok(w === 'now' ? near(one[n], one.כ) : near(one.כ - one[n], one.ם - one.כ), 'the upper slit is not on the line of כ', `${n} ${at}: ${one[n].toFixed(2)}, כ ${one.כ.toFixed(2)}`);
  // the slider of the height goes one way, by the same step everywhere
  if (last) for (const n of 'םכ') { ok(near(one[n] - last[n], (k - 1) / 16), 'the height does not go evenly', `${n} ${at}`); } last = one; } }
for (const r in bad) console.log(`${r}: ${bad[r].length}\n   ${bad[r].slice(0, +process.argv[2] || 6).join('\n   ')}`); console.log(count, 'states,', Object.keys(bad).length ? 'broken' : 'every height stands on its line'); process.exit(Object.keys(bad).length ? 1 : 0);
