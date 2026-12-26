// The inner corner of the foot of מ: what the right stem and the foot have above one cube, together, and never more than the upper corner across the space.
// It has no number of its own in the table. It follows its stem, its foot and the corner above, and a corner that was changed by hand stays.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 1000 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300); const table0 = await p.evaluate(() => JSON.stringify(MT));
  const begin = (k, q = 0, allW = false, oneB = false) => p.evaluate(([k, q, t, allW, oneB]) => { document.activeElement?.blur(); for (const c in DATA) { M[c] = sound(copy(DATA[c])); tie(c); } MT = JSON.parse(t); past.length = next.length = 0; lastKey = ''; S.n = 'מ'; S.o = 'font'; S.view = 'one'; S.place = 'letter'; S.allW = allW; S.oneB = oneB; S.sel = null; S.shp = -1; S.open.table = S.open.sel = S.open.meas = 1; S.want = [(k - 1) / 8, q]; setT((k - 1) / 8); }, [k, q, table0, allW, oneB]);
  // stem, foot, slit and the corner, in one state. h is the place of the space between its two ends
  const at = (k, h) => p.evaluate(([k, h]) => { const n = 'מ', v = val(n, opt('font', n), (k - 1) / 8, h), g = i => r1(meas(n).find(m => m.id === i).get(v)); return { l: g('l'), r: g('r'), f: g('f'), s: g('s'), c: g('r7'), up: MT.up[k - 1] }; }, [k, h]);
  const rule = q => Math.max(0, Math.min(q.up, q.r + q.f - 2)), press = (id, d) => p.click(`[data-m="${id}"] [data-st="${d}"]`), exc = () => p.evaluate(() => strays('heel', K()).map(e => e.n + e.x.join('/'))), all = () => p.evaluate(() => JSON.stringify([M, MT]));
  await begin(3);

  // ---- the letter as it is ----
  const wrong = [], slits = [], thin = [], thick = []; for (let k = 1; k <= 9; k++) { const m = 2 * Math.min(8, k - 1); for (let i = 0; i <= m; i++) { const q = await at(k, m ? i / m : 0); if (Math.abs(q.c - rule(q)) > .01) wrong.push([k, i, q]); if (i === 0) thin.push(q.c); if (i === m) thick.push(q.c); if (k < 9) slits.push(q.s === Math.max(1, 5 - q.l - q.r) ? 1 : [k, i, q]); } }
  ok(!wrong.length, 'every weight and every half cube of balance: the corner is stem + foot - 2, at most the corner above', wrong.slice(0, 4));
  ok(String(thin) === '0,0,1,2,3,3,2,1,0' && String(thick) === '0,1,3,3,3,3,2,1,0', '   the numbers of the spec, with a thin and with a thick right stem', [thin, thick]);
  ok(slits.every(x => x === 1), 'the slit is 3 less what the two stems have above one cube, never under one', slits.filter(x => x !== 1).slice(0, 4));
  ok(await p.evaluate(() => WTS.every(k => !strays('heel', k).length && !strays('slit', k).length)), 'nothing in מ is an exception');

  // ---- in the panel ----
  ok(await p.evaluate(() => [...document.querySelectorAll('[data-m="t-heel"] .nine button')].sort((a, b) => a.dataset.t - b.dataset.t).slice(0, 9).map(b => b.textContent).join()) === '0,0,1,2,3,3,2,1,0' && await p.locator('[data-m="t-heel"] input, [data-m="t-heel"] .sq').count() === 0, 'its row in the shared measures shows the numbers and has nothing to drag', await p.textContent('[data-m="t-heel"]').catch(() => 'no row'));
  await begin(3, 1); ok(await p.evaluate(() => [...document.querySelectorAll('[data-m="t-heel"] .nine button')].sort((a, b) => a.dataset.t - b.dataset.t).slice(0, 9).map(b => b.textContent).join()) === '0,1,3,3,3,3,2,1,0', '   by the balance on the screen', await p.textContent('[data-m="t-heel"]').catch(() => ''));
  await p.evaluate(() => { S.n = 'ח'; go(); }); ok(await p.locator('[data-m="t-heel"]').count() === 0, 'a letter without a foot has no such row'); await p.evaluate(() => { const k = M['ח'].ix[10]; S.sel = { t: 'c', i: k }; S.on = true; go(); }); ok(await p.locator('#kindI option[value=heel]').count() === 0, '   and its corners cannot take that kind');

  // ---- it follows ----
  await begin(4); let a0 = await all(); await press('f', -1); let q = [await at(4, 0), await at(4, 1 / 3), await at(4, 1)]; ok(String(q.map(x => x.f)) === '2,2,2' && String(q.map(x => x.c)) === '1,2,3', 'a lower foot takes a cube off the corner, in every balance', q); await press('f', 1); ok(String([(await at(4, 0)).c, (await at(4, 1 / 3)).c, (await at(4, 1)).c]) === '2,3,3', '   and back', [await at(4, 0), await at(4, 1 / 3), await at(4, 1)]);
  await begin(3); await press('r', 1); q = await at(3, 0); ok(q.r === 2 && q.c === 2, 'a thicker right stem adds a cube to the corner', q);
  await begin(3); await press('l', 1); q = await at(3, 0); ok(q.l === 4 && q.r === 1 && q.c === 1, '   the left stem does not', q);
  await begin(5); a0 = await all(); await press('t-foot', -1); await press('t-foot', -1); q = await at(5, 0); ok(q.f === 2 && q.c === 1, 'the foot of the shared table', q); await press('t-foot', 1); await press('t-foot', 1); ok(await all() === a0, '   and back');
  await begin(6); await p.fill('#n-t-up', '2'); await p.press('#n-t-up', 'Enter'); q = [await at(6, 0), await at(6, 1)]; ok(q.every(x => x.c === 2), 'the corner above is its limit', q); await p.fill('#n-t-up', '3'); await p.press('#n-t-up', 'Enter'); ok((await at(6, 0)).c === 3, '   and back');
  await begin(9); a0 = await all(); await press('t-up', 1); ok((await at(9, 0)).c === 0 && (await at(9, 1)).c === 0 && await p.evaluate(() => ![0, .5, 1].some(h => { const v = val('מ', opt(), 1, h); return T['מ'].rings.some(g => nodes(T['מ'], v, g).some((q, i, a) => { const z = a.at(i - 1); return !q.a && Math.abs(z.x - q.x) > 1e-6 && Math.abs(z.y - q.y) > 1e-6; })); })), 'at 900 the slit is all the space, so the foot has no room for a corner, and no line goes askew', [await at(9, 0), await at(9, 1)]); await press('t-up', -1); ok(await all() === a0, '   and back');
  await begin(7); a0 = await all(); await press('t-slit', 1); ok((await at(7, 0)).c === 1 && !(await exc()).length, 'a wider slit leaves less room for the corner', await at(7, 0)); await press('t-slit', -1); ok(await all() === a0, '   and back');
  await begin(6); await p.fill('#n-t-lo', '1'); await p.press('#n-t-lo', 'Enter'); ok((await at(6, 0)).c === 3, 'the lower corner of the other letters does not move it');
  await begin(5, 0, true); await press('f', -1); ok((await at(3, 0)).c === 0 && (await at(4, 0)).c === 1 && (await at(5, 0)).c === 2, 'in all the weights together', [await at(3, 0), await at(4, 0), await at(5, 0)]);

  // ---- by hand ----
  await begin(4); a0 = await all(); await press('r7', 1); ok((await at(4, 0)).c === 2.5 && (await exc()).length === 1, 'a corner changed by hand stays and is an exception', [await at(4, 0), await exc()]); ok(/2.5/.test(await p.textContent('[data-m="t-heel"] .exc')), '   written under its row', await p.textContent('[data-m="t-heel"]'));
  await press('f', 1); ok((await at(4, 0)).c === 2.5, '   and does not follow any more', await at(4, 0)); await press('f', -1);
  await p.click('[data-m="t-heel"] .exc button'); ok(await p.inputValue('#kindI') === 'heel', '   a press on it marks the corner, and says which kind it is'); ok(/2$/.test((await p.textContent('[data-act=table]')).trim()), '   the button says the number of this state', await p.textContent('[data-act=table]')); await p.click('[data-act=table]'); ok(!(await exc()).length && String([(await at(4, 0)).c, (await at(4, .5)).c, (await at(4, 1)).c]) === '2,3,3', '   and puts every balance on its own number', [await exc(), await at(4, 0), await at(4, 1)]);
  await begin(3, 0, false, true); await press('r7', 1); ok((await at(3, 0)).c === 1.5 && (await at(3, 1)).c === 3, 'by hand in one balance only'); await p.keyboard.press('Control+z'); ok((await at(3, 0)).c === 1, '   undo');
  await begin(4); a0 = await all(); await p.evaluate(() => { S.sel = { t: 'c', i: M['מ'].ix[7] }; S.on = true; go(); }); await p.selectOption('#kindI', ''); await press('f', -1); ok((await at(4, 0)).c === 2, 'a corner that was let go does not follow', await at(4, 0)); await press('f', 1); await p.selectOption('#kindI', 'heel'); await press('f', -1); ok((await at(4, 0)).c === 1, '   and follows again with its kind', await at(4, 0));
  await begin(3); ok(await p.evaluate(() => { M['מ'].ix[7] = -1; tie('מ'); S.sel = { t: 'c', i: M['מ'].kd.find(q => q[0] === 'heel')[1] }; S.on = true; go(); nudge(shared().find(m => m.r === 'foot'), -1); return !document.querySelector('[data-m="t-heel"]'); }), 'a letter whose foot was taken apart has no rule, and nothing breaks');
  // an old saved letter keeps its old kind and its look
  const old = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../lab/versions/2026-12-25-lab2-before-foot-corner.json')))['מ']; ok(await p.evaluate(l => { M['מ'] = sound(l); tie('מ'); go(); return JSON.stringify(M['מ'].kd) === JSON.stringify(l.kd) && !T['מ'].follow; }, old), 'a letter that was saved before the rule stays as it was');
  console.log('errors', er); await b.close(); process.exit(bad || er.length ? 1 : 0);
})();
