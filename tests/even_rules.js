// The proposal of tools/even_rules.js (28.12 08:25): ו is 5 cubes wide, its stem grows by half a cube in every weight, and its slit begins where the stem has room for it. Run: node tests/even_rules.js
const E = require('../tools/even_rules'), C = require('../tools/closed_rules'), bad = [], near = (a, b, e = .01) => Math.abs(a - b) < e; let n = 0; const ok = (c, t) => { n++; if (!c) bad.push(t); };
for (let k = 1; k <= 9; k++) for (const h of [0, .5, 1]) for (let i = 0; i <= 2 * k - 2; i++) { const q = k > 1 ? i / (2 * k - 2) : 0, z = E.letter('ו', k, q, 11, h), at = `ו ${k}00 side ${q * 100} height ${h * 100}`;
  ok(near(z.W, 5), `${at}: ${z.W} wide`); ok(near(z.stems[0], (k + 1) / 2), `${at}: a stem of ${z.stems[0]}`); ok(z.neck > 1 - 1e-6, `${at}: a neck of ${z.neck}`);
  ok(k < 3 ? !z.deep && !z.h : z.deep > 1 - 1e-6 && near(z.h, [1, 1.5, 1.5, 1.5, 1.5, 1, 1][k - 3]), `${at}: a slit ${z.deep} deep and ${z.h} high`); ok(near(z.turns[0], k > 8 ? 0 : Math.min(z.deep, z.h)), `${at}: a round of ${z.turns[0]}`); }
// in the usual width no other letter changes
for (const c of E.ALL) if (c !== 'ו') for (let k = 1; k <= 9; k += .5) for (const q of [0, .3, .5, 1]) for (const h of [0, .5, 1]) { const a = E.letter(c, k, q, 11, h), b = C.letter(c, k, q, 11, h); ok(a.body === b.body && a.cut.join() === b.cut.join(), `${c} ${k} ${q} ${h}: another letter changed`); }
// in every width the slit is a whole cube, or is not there, in the drawn states
for (const W of [7, 11, 15]) for (let k = 1; k <= 9; k++) for (const c of 'ורדת') { const z = E.letter(c, k, 0, W); ok(z.deep < .001 || z.deep > 1 - 1e-6, `${c} ${k}00 width ${W}: a slit ${z.deep} deep`); }
console.log(bad.length ? [...new Set(bad)].slice(0, 20).join('\n') + `\n${bad.length} broken of ${n}` : `the proposal holds, ${n} checks`); process.exit(bad.length ? 1 : 0);
