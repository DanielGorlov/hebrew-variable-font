// The big round is 3 in every letter, and 1000 is read from the outline alone: מ has a slit at 900 and is full at 1000, with a round lower right corner. Only ח keeps its slit there.
const { chromium } = require('playwright'), path = require('path');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  await p.evaluate(() => { S.ol = 0; window.at = (n, t, b) => val(n, opt('font', n), t, b); window.white = (n, t, b, y) => { const f = inkTest(n, at(n, t, b)); let w = 0; for (let x = .0125; x < T[n].w; x += .0125) if (!f(x, y)) w += .0125; return +w.toFixed(3); };
    // how far the ink stands from a square lower corner, measured on the diagonal: 0 for a sharp one, r * (1 - √½) for a round one
    window.lower = (n, t, b, right) => { const f = inkTest(n, at(n, t, b)); let d = 0; while (d < 4 && !f(right ? T[n].w - d - .004 : d + .004, 15 - d - .004)) d += .004; return +(d / (1 - Math.SQRT1_2)).toFixed(1); };
    window.B = Array.from({ length: 17 }, (_, i) => i / 16); });

  // ---- one big round ----
  const near = (a, z, e = .11) => Math.abs(a - z) < e;
  const big = await p.evaluate(() => ({ row: MT.big, stray: Array.from({ length: 10 }, (_, k) => strays('big', k + 1)).flat(), of: [...'סכנא'].map(n => rowOf(n, 'big').map(m => m.get(at(n, .75, 0))).join()) }));
  ok(big.row.join() === '3,3,3,3,3,3,3,3,3,3', 'the big round is 3 in every weight', big.row); ok(big.of.join('|') === '3,3|3|3|3', '   ס כ נ א have it', big.of); ok(!big.stray.length, '   and there is no exception, a sharp corner is not one', big.stray);
  const low = await p.evaluate(() => [lower('ס', .75, 0, true), lower('ס', .75, 0, false), lower('כ', .75, 0, true), lower('נ', .75, 0, true), lower('ם', .75, 0, true)]); ok(low.every((x, i) => near(x, i < 4 ? 3 : 0)), '   it is also what the ink shows', low);

  // ---- 900 ----
  const nine = await p.evaluate(() => B.filter(b => [3, 5, 6.5].some(y => white('מ', 1, b, y) > .02 + (y < 5 ? white('ם', 1.125, b, y) : 0)) || Math.abs(white('מ', 1, b, 8) - 1) > .03 || Math.abs(white('מ', 1, b, 14.9) - 1) > .03 || Math.abs(white('ח', 1, b, 6) - 1) > .03)); ok(!nine.length, '900: the slit of מ is one cube wide from row 7 down and nothing is open above it, ח is open all the way, in every balance', nine);

  // ---- 1000 ----
  const ten = await p.evaluate(() => { const one = b => { const f = inkTest('מ', at('מ', 1.125, b)), o = []; for (let x = .06; x < 11; x += .11) for (let y = .06; y < 15; y += .11) o.push(f(x, y) ? 1 : 0); return o.join(''); }, a = one(0), full = B.filter(b => [6, 9, 11.5].some(y => white('מ', 1.125, b, y) > .02)); return { same: B.filter(b => one(b) !== a), full, r: [lower('מ', 1.125, 0, true), lower('מ', 1.125, .5, true), lower('מ', 1.125, 1, true), lower('מ', 1.125, .5, false)] }; });
  ok(!ten.full.length, '1000: מ is full in every balance', ten.full); ok(!ten.same.length, '   and it is one shape in all of them', ten.same); ok(near(ten.r[0], 3) && near(ten.r[1], 3) && near(ten.r[2], 3) && near(ten.r[3], 0), '   the lower right corner is round by 3, the left one is sharp', ten.r);
  const who = await p.evaluate(() => ['ם', 'מ', 'ס', 'ח'].map(n => [lower(n, 1.125, .25, false) > 1 ? 1 : 0, lower(n, 1.125, .25, true) > 1 ? 1 : 0, white(n, 1.125, .25, 9) > .02 ? 1 : 0].join(''))); ok(who.join() === '000,010,110,001', 'the lower corners tell ם מ ס apart, and only ח keeps a slit', who);

  // ---- on the way from 900 to 1000 ----
  const way = await p.evaluate(() => B.flatMap(b => { const w = [], r = []; for (let i = 0; i <= 16; i++) { const t = 1 + i / 128; w.push(white('מ', t, b, 11.5)); r.push(lower('מ', t, b, true)); } return w.some((x, i) => i && x > w[i - 1] + .015) || r.some((x, i) => i && x < r[i - 1] - .08) || Math.abs(w[8] - .5) > .05 || Math.abs(r[8] - 1.5) > .15 ? [[b, w, r]] : []; })); ok(!way.length, 'on the way the slit only closes and the corner only grows, evenly, in every balance', way.slice(0, 1));
  const eight = await p.evaluate(() => B.filter(b => { let w = 9; for (let i = 0; i <= 8; i++) { const x = white('מ', .875 + i / 64, b, 14.9); if (Math.abs(x - 1) > .03) return true; } return false; })); ok(!eight.length, 'between 800 and 900 the slit stands still', eight);

  // ---- in the shared table ----
  await p.evaluate(() => { S.n = 'מ'; S.want = [1.125, .5]; setT(1.125); window.was0 = JSON.stringify([M, MT]); setShared('big', 2); }); const t = await p.evaluate(() => [lower('מ', 1.125, .5, true), lower('מ', 1.125, 0, true), lower('מ', 1, .5, true), lower('ס', 1.125, 0, true), strays('big', 10).length]); ok(near(t[0], 2) && near(t[1], 2) && near(t[2], 0) && t[4] === 0, 'the corner follows the number of 1000 in the table, and 900 stays sharp', t);
  await p.evaluate(() => back(past, next)); ok(await p.evaluate(() => JSON.stringify([M, MT]) === was0), '   undo'); ok(await p.evaluate(() => !strays('slit', 10).some(x => x.n === 'מ')), 'a slit that has closed is not an exception');
  const txt = await p.evaluate(() => { S.n = 'מ'; S.want = [1.125, .5]; setT(1.125); return $('here').textContent; }); ok(!/חריץ/.test(txt) || !/אותו חריץ/.test(txt), 'the panel does not speak of a slit of מ at 1000', txt);

  // ---- one cube between two letters ----
  await p.click('[data-go=text]'); await p.waitForTimeout(100); const sp = await p.evaluate(() => { S.ol = 0; S.words = 'םם סח'; S.want = [.75, 0]; setT(.75); go(); return [...document.querySelectorAll('.row .w')].map(w => { const u = parseFloat(w.closest('.row').style.fontSize) / 15.9; const [a, z] = [...w.querySelectorAll('svg')].map(s => s.getBoundingClientRect()); return +(Math.max(a.left, z.left) - Math.min(a.right, z.right)) / u + .9; }); }); ok(sp.length > 1 && sp.every(x => near(x, 1, .06)), 'the space between two letters is one cube, from ink to ink', sp);
  ok(await p.inputValue('#gapI') === '1', '   and the slider stands on it');
  console.log('errors', er); await b.close(); process.exit(bad || er.length ? 1 : 0);
})();
