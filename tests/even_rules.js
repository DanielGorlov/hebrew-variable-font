// The proposal of tools/even_rules.js: from 200 a heavy stem is 2 cubes at least in every width, so the upper slit of ו ר ד ת never fades out. Run: node tests/even_rules.js
const E = require('../tools/even_rules'), C = require('../tools/closed_rules'), bad = [], near = (a, b, e = .01) => Math.abs(a - b) < e, flat = d => d.replace(/-?\d+(\.\d+)?/g, x => (+x).toFixed(2)); let n = 0; const ok = (c, t) => { n++; if (!c) bad.push(t); };
for (const c of E.ALL) for (let k = 1; k <= 9; k++) for (let W = 9; W <= 17; W += .5) for (const h of [0, .5, 1]) for (const q of [0, .25, .5, 1]) { const z = E.letter(c, k, q, W, h), old = C.letter(c, k, q, W, h), at = `${c} ${k}00 side ${q * 100} width ${W} height ${h * 100}`;
  ok(!/NaN|undefined|Infinity/.test([z.body, ...z.cut].join()), `${at}: a broken outline`); ok(z.stems.every(t => t > 1 - 1e-6), `${at}: a stem of ${z.stems}`);
  // only 200 in the widths under the usual one changes, and there no height
  if (k !== 2 || W >= 13) ok(flat([z.body, ...z.cut].join()) === flat([old.body, ...old.cut].join()), `${at}: changed`); else ok(near(z.z.R, old.z.R) && near(z.W, old.W) && near(z.base ?? 0, old.base ?? 0), `${at}: another roof, width or base`);
  // the slit is a whole cube in every width, also between the drawn ones, and beside it stays a cube
  if ('ורדת'.includes(c) && k > 1) ok(z.deep > 1 - 1e-6 && z.neck > 1 - 1e-6 && z.h > 1 - 1e-6 && Math.max(...z.stems) > 2 - 1e-6, `${at}: a slit ${z.deep} deep and ${z.h} high, a neck of ${z.neck}`);
  if (k === 2 && W < 13 && 'חמםס'.includes(c)) ok(near(z.stems[0], 2 - q) && near(z.stems[1], 1 + q), `${at}: stems of ${z.stems}`); if (k === 2 && W < 13 && 'ורד'.includes(c)) ok(near(z.stems[0], 2), `${at}: a stem of ${z.stems}`); }
console.log(bad.length ? [...new Set(bad)].slice(0, 20).join('\n') + `\n${bad.length} broken of ${n}` : `the proposal holds, ${n} checks`); process.exit(bad.length ? 1 : 0);
