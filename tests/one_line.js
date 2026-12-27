// The heights are the same in every balance and in every letter that shares a line, with every roof and every base (27.12 15:47: the balance never moves a height, all the bases stand on one line). Run: node tests/one_line.js
// It asks the live sketch of the axes (tools/axes_demo.js) itself, without a browser: everything above its page is pure calculation.
const S = new Function(require('../tools/axes_demo').pure)(), bad = {}, ok = (c, rule, t) => c || (bad[rule] = bad[rule] || []).push(t);
const near = (a, b) => Math.abs(a - b) < 1e-6, Q = [0, .125, .25, .375, .5, .625, .75, .875, 1], ROOF = [1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9], T = [0, .25, .5, .75, 1];
// the line under the white of a letter, from the top, and the end of its upper slit
const line = (n, z) => 'חמםס'.includes(n) ? 15 - z.f : z.y, slit = z => z.R + z.h;
let count = 0; for (const W of [7, 11, 15]) for (let k = 1; k <= 9; k++) for (const R of ROOF) for (const t of T) { const at = `${k}00 roof ${R} base ${t * 100} width ${W}`, one = {};
  for (const n of 'ם' + 'סמתכנורד') { const v = Q.map(q => S.state(n, k, q, W, R, t)), h = v.map(z => 'ורד'.includes(n) ? slit(z) : line(n, z)); count += Q.length; one[n] = h[0]; if (k > 1 || !'ורד'.includes(n)) ok(h.every(x => near(x, h[0])), 'the balance moves a height', `${n} ${at}: ${[...new Set(h.map(x => x.toFixed(2)))]}`); if (n === 'ת' && k > 1) one.slit = slit(v[0]); }
  for (const n of k < 9 ? 'סמת' : 'סת') ok(near(one[n], one.ם), 'not on the line of ם', `${n} ${at}: ${one[n].toFixed(2)}, ם ${one.ם.toFixed(2)}`);
  ok(near(one.כ, one.נ), 'כ and נ are not on one line', at); const d = one.ם - one.כ; if ([0, .5, 1].includes(t)) ok(near(d, 0) || d > 2 - 1e-6, 'the white of כ ends less than 2 cubes from the line of ס', `${at}: ${d.toFixed(2)}`);
  if (k > 6) for (const n of ['ו', 'ר', 'ד', 'slit']) ok(near(one[n], one.כ), 'the upper slit is not on the line of כ', `${n} ${at}: ${one[n].toFixed(2)}, כ ${one.כ.toFixed(2)}`); }
// a slider goes one way: more base is never a lower base, more roof is never a higher one
for (let k = 1; k <= 9; k++) for (const n of 'סכ') { for (const R of ROOF) T.slice(1).forEach((t, i) => ok(line(n, S.state(n, k, 0, 11, R, t)) < line(n, S.state(n, k, 0, 11, R, T[i])) + 1e-6, 'more base gives a lower base', `${n} ${k}00 roof ${R} base ${T[i] * 100} to ${t * 100}`));
  for (const t of T) ROOF.slice(1).forEach((R, i) => ok(line(n, S.state(n, k, 0, 11, R, t)) > line(n, S.state(n, k, 0, 11, ROOF[i], t)) - 1e-6, 'more roof gives a higher base', `${n} ${k}00 base ${t * 100} roof ${ROOF[i]} to ${R}`)); }
for (const r in bad) console.log(`${r}: ${bad[r].length}\n   ${bad[r].slice(0, +process.argv[2] || 6).join('\n   ')}`); console.log(count, 'states,', Object.keys(bad).length ? 'broken' : 'every height stands on its line'); process.exit(Object.keys(bad).length ? 1 : 0);
