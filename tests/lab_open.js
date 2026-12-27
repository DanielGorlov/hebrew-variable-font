// נ and כ, the letters whose space is open to the side (spec, chapters 4 to 6): the weight closes the opening, one stem stays one cube, and the blue line goes with the weight
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.resolve(__dirname, '../lab/index.html');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
const OPEN = '12 11 10 7 5.5 4 3 2 1', LOW = '2 2.5 3 3 3 3 2 1 0', HIS = { 'נ': [3, 0, 7, 0, 7, 2, 3, 2, 6, 2, 7, 2, 7, 12, 4, 15, 0, 15, 0, 5, 4, 5, 6, 3], 'כ': [0, 0, 9, 0, 9, 2, 0, 2, 8, 2, 9, 2, 9, 12, 6, 15, 0, 15, 0, 5, 6, 5, 8, 3] };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 1000 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message)); process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto(U); await p.waitForTimeout(300);
  await p.evaluate(() => {
    // read from the ink: the opening down the column of x 1, the white across its first row, the base, and the round of the inner corner
    window.seeIt = (n, k) => { const o = opt('font', n), v = val(n, o, (k - 1) / 8, 0), on = inkTest(n, v), w = T[n].w, D = .05; let up = 0, base = 0, y = 15 - D / 2; const x = 1, roof = MT.roof[k - 1]; while (y > roof && on(x, y)) { y -= D; base += D; } while (y > roof && !on(x, y)) { y -= D; up += D; } let across = 0; for (let q = 0; q < w; q += D) if (!on(q + D / 2, roof + .2)) across += D; const c = M[n].kd.find(q => q[0] === 'lo')[1]; return { open: +up.toFixed(1), base: +base.toFixed(1), across: +across.toFixed(1), low: r1(radius(T[n], v, c)), w }; };
  });
  const row = (n, f) => p.evaluate(([n, f]) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => seeIt(n, k)[f]).join(' '), [n, f]);

  // ---- the letters in the font ----
  for (const [n, w, a] of [['נ', 7, 6], ['כ', 9, 8]]) {
    ok(await p.evaluate(n => Object.keys(opt('font', n).L).join(), n) === '1,2,3,4,5,6,7,8,9', `${n} is there in nine weights`, await p.evaluate(n => Object.keys(opt('font', n).L), n));
    ok(await row(n, 'open') === OPEN, '   the opening (27.12, 11:13): a cube a step to 300, on the line of ס, then 3 cubes at once, 1.5 to 600 and a cube', await row(n, 'open')); ok((await row(n, 'across')).split(' ').every(x => +x === a) && (await row(n, 'w')).split(' ').every(x => +x === w), '   the stem is one cube and the width stays, in every weight', [await row(n, 'across'), await row(n, 'w')]);
    ok(await row(n, 'low') === LOW, '   the inner corner is the one of the shared table', await row(n, 'low')); ok(await p.evaluate(([n, v]) => [opt('font', n).L[7][0], opt('font', n).L[7].at(-1)].every(s => s.v.slice(0, 24).join() === v), [n, HIS[n].join()]), '   and 700 is his drawing at both ends of the balance, נ one cube wider (27.12, 10:51)');
    if (n === 'נ') ok(await p.evaluate(() => { const roof = (n, k) => { const on = inkTest(n, val(n, opt('font', n), (k - 1) / 8, 0)); let r = 0; for (let x = .025; x < T[n].w; x += .05) if (on(x, 1)) r += .05; return +r.toFixed(1); }; return [1, 2, 3, 4, 5, 6, 7, 8, 9].every(k => roof('נ', k) === 4 && roof('ו', k) === 4); }), '   its roof is 4 in every weight, exactly as the roof of ו');
    ok(await p.evaluate(n => String(val(n, opt('font', n), 1.125, 0)) === String(val(n, opt('font', n), 1, 0)), n), '   1000 is not decided, so it stays as 900');
  }
  ok(await p.evaluate(() => [1, 2, 3, 4, 5, 6, 7, 8, 9].every(k => !strays('lo', k).some(e => 'נכ'.includes(e.n)) && !strays('big', k).some(e => 'נכ'.includes(e.n)))), 'and none of them is an exception to the table');

  // ---- the shared table: a row for the opening ----
  const begin = k => p.evaluate(k => { document.activeElement?.blur(); for (const c in DATA) { M[c] = sound(copy(DATA[c])); tie(c); } MT = JSON.parse(window.T0 ??= JSON.stringify(MT)); past.length = next.length = 0; lastKey = ''; S.n = 'נ'; S.o = 'font'; S.view = 'one'; S.place = 'letter'; S.allW = S.oneB = false; S.sel = null; S.open.table = 1; S.want = [(k - 1) / 8, 0]; setT((k - 1) / 8); go(); }, k);
  const press = (id, d) => p.click(`[data-m="t-${id}"] [data-st="${d}"]`), all = () => p.evaluate(() => JSON.stringify([M, MT])), was = {}; const moved = a => p.evaluate(a => { const [m] = JSON.parse(a); return Object.keys(M).filter(n => JSON.stringify(M[n].o) !== JSON.stringify(m[n].o)).join(''); }, a), at = k => p.evaluate(k => [seeIt('נ', k), seeIt('כ', k)], k);
  await begin(5); ok(await p.evaluate(() => MT.open?.join(' ')) === OPEN + ' 1', 'the table has the row', await p.evaluate(() => MT.open)); let a0 = await all(); await press('open', 1); let q = await at(5); ok(q.every(x => x.open === 6 && x.base === 7) && [...await moved(a0)].sort().join('') === 'כנ', 'half a cube more at 500 opens נ and כ, and only them', [q, await moved(a0)]);
  ok((await at(4))[0].open === 7 && (await at(6))[0].open === 4, '   the other weights stay'); await press('open', -1); ok(await all() === a0, '   and back');
  await begin(1); a0 = await all(); await press('foot', 1); ok(!/[נכ]/.test(await moved(a0)) && /ס/.test(await moved(a0)), 'at 100 the foot stands on the same row, and does not take them along', await moved(a0)); await press('foot', -1); ok(await all() === a0, '   and back');
  await begin(7); a0 = await all(); await press('roof', 1); q = await at(7); ok(q.every(x => x.base === 9 && x.open === 3), 'a thicker roof takes the blue line down with it, so the opening stays 3', q); await press('roof', -1); ok(await all() === a0, '   and back');

  // ---- the blue guide line ----
  const line = k => p.evaluate(k => { S.guides = true; S.want = [(k - 1) / 8, 0]; setT((k - 1) / 8); go(); const y = +document.querySelector('.bd.on path[stroke="var(--mid)"]').getAttribute('d').match(/ ([\d.]+)H/)[1]; S.guides = false; go(); return y; }, k);
  const ys = []; for (let k = 1; k <= 9; k++) ys.push(await line(k)); ok(ys.join(' ') === OPEN.split(' ').map(x => 2 + +x).join(' '), 'the blue line stands under the opening in every weight', ys);

  // ---- his rule of 27.12, 10:21: under 2 cubes apart looks like a mistake ----
  const gap = await p.evaluate(() => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => lineAt(k) - openLine(k))); ok(gap.every(d => d === 0 || d >= 2) && gap.slice(0, 3).every(d => d === 0), 'the white of נ כ ends on the line of ס, or 2 cubes and more above it', gap);

  // ---- the balance as a mirror (27.12, 10:42): the right stem is as thick as the thinner stem of ח, one cube at both ends, thickest at 50. In נ never over 3, so that the roof goes past it by a cube at least ----
  const bal = await p.evaluate(() => { const o = { thin: [], mirror: [], still: [], top: {} }; for (const [n, most] of [['כ', 9], ['נ', 3]]) { const w = T[n].w, L = opt('font', n), H = opt('font', 'ח'), stem = v => { const on = inkTest(n, v); let r = 0; for (let x = w - .0125; x > 0 && on(x, 2.3); x -= .025) r += .025; return r; }; o.top[n] = [];
    for (let k = 1; k <= 9; k++) { const t = (k - 1) / 8; for (let i = 0; i <= 16; i++) { const b = bFor(i / 16, t), v = val(n, L, t, b), h = stemsOf('ח', val('ח', H, t, b)), r = stem(v), thin = Math.min(most, h[1], h[3]); if (Math.abs(r - thin) > .06) o.thin.push([n, k, i * 6.25, r, thin]); if (paths(T[n], v).join() !== paths(T[n], val(n, L, t, bFor(1 - i / 16, t))).join()) o.mirror.push([n, k, i]); const a0 = val(n, L, t, 0), at = v => [v[19], v[21], v[23], radius(T[n], v, 11)]; if (at(v).some((y, j) => Math.abs(y - at(a0)[j]) > .001)) o.still.push([n, k, i]); if (i === 8) o.top[n].push(+r.toFixed(1)); } } } return o; });
  ok(!bal.thin.length, 'the stem of כ and נ is the thinner stem of ח, in every weight and balance', [bal.thin.length, bal.thin.slice(0, 4)]); ok(!bal.mirror.length, '   100 is as 0, and 75 as 25', bal.mirror.slice(0, 4)); ok(!bal.still.length, '   the roof, the base, the opening and its corner do not move', bal.still.slice(0, 4));
  ok(bal.top['כ'].join(' ') === '1 1.5 2 2.5 3 3.5 4 4.5 5' && bal.top['נ'].join(' ') === '1 1.5 2 2.5 3 3 3 3 3', '   at 50 it is thickest, and in נ it stops at 3', bal.top);

  // ---- between the weights ----
  const flow = await p.evaluate(() => ['נ', 'כ'].flatMap(n => { const o = []; let was = null; for (let t = 0; t <= 1.0001; t += 1 / 80) { const v = val(n, opt('font', n), Math.min(1, t), 0), y = v[19]; if (was !== null && (y > was + 1e-6 || was - y > .31)) o.push([n, t, was, y]); was = y; } return o; })); ok(!flow.length, 'between the weights the opening only closes, and never faster than 3 cubes a weight', flow.slice(0, 4));
  ok(!er.length, 'no errors', er); await b.close(); console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
})();
