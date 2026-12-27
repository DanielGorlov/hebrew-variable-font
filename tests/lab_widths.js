// The width of every letter in the font (spec, chapter 6; Daniel, 26.12, 22:20: ר 9, ת 12, ג 7; 27.12, 10:51: נ 7), read from the ink at 700 in balance 0, as he drew them: the parts of the letter from left to right, in cubes
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.resolve(__dirname, '../lab/index.html');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
const WIDE = { א: 11, ג: 7, ד: 10, ו: 4, ח: 11, כ: 9, מ: 11, ם: 11, נ: 7, ס: 11, ר: 9, ת: 12 };
// black and white along the last row and along the row under the roof, from the left
const ROWS = { ר: ['-3 6', '-5 4'], ת: ['3 -1 8', '-2 1 -3 6'], ג: ['5 -1 1', '-6 1'], נ: ['4.4 -2.6', '-6 1'] };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); await p.goto(U); await p.waitForTimeout(300);
  const seen = await p.evaluate(() => { const o = {}; for (const n in M) { const v = val(n, opt('font', n), .75, 0), on = inkTest(n, v), w = T[n].w, D = .05, row = y => { const r = []; for (let x = D / 2; x < w; x += D) { const s = on(x, y) ? 1 : -1; if (r.length && Math.sign(r.at(-1)) === s) r[r.length - 1] += s * D; else r.push(s * D); } return r.map(x => +x.toFixed(1)).join(' '); }; o[n] = { w, right: Math.max(...v.filter((_, i) => i % 2 === 0)), rows: [row(14.97), row(2.03)] }; } return o; });
  for (const n in WIDE) ok(seen[n].w === WIDE[n] && seen[n].right === WIDE[n], `${n} is ${WIDE[n]} wide, and its ink ends there`, seen[n]);
  for (const n in ROWS) ok(seen[n].rows.every((r, i) => i ? r.split(' ').every((x, j) => Math.abs(x - ROWS[n][i].split(' ')[j]) <= .4) : r === ROWS[n][i]), `   ${n}: its parts stand where the table says`, seen[n].rows);
  const kinds = await p.evaluate(() => Object.fromEntries(['ר', 'ת', 'ג'].map(n => [n, M[n].kd.map(q => [q[0], q[0] === 'slit' ? 0 : r1(radius(T[n], val(n, opt('font', n), .75, .5), q[1]))].join(' ')).join(', ')])));
  ok(kinds.ר === 'leg 2' && kinds.ת === 'leg 2, leg 2, slit 0' && kinds.ג === 'sh 3, up 2', '   and all the rounds are as he drew them', kinds);
  ok(!er.length, 'no errors', er); await b.close(); console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
})();
