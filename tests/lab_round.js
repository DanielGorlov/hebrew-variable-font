// A measure lands on the number that was asked for, in every balance of the weight, also where the balances had different numbers before.
const { chromium } = require('playwright'), path = require('path');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  // מ at 300: the foot corner is 3 where the white is on the right and 2.5 where it is on the left, the slit 1 and 2
  const seed = await p.evaluate(() => JSON.stringify(M['מ']));
  const begin = (oneB = false, t = .25, bal = .25) => p.evaluate(([j, oneB, t, bal]) => {
    document.activeElement?.blur(); M['מ'] = JSON.parse(j); tie('מ'); S.n = 'מ'; S.o = 'font'; S.place = 'letter'; S.view = 'one'; S.allW = false; S.oneB = false; S.t = .25; S.b = 0; S.want = [.25, 0]; S.sel = null; S.open.meas = 1; S.open.sel = 1;
    const m = id => meas().find(m => m.id === id), L = opt().L; L[3] = [{ b: 0, v: val('מ', opt(), .25, 0) }, { b: 1, v: val('מ', opt(), .25, 1) }].map(s => ({ b: s.b, v: neat(T['מ'], s.v) }));
    L[3].forEach((s, i) => { s.v = m('s').set(s.v, i ? 2 : 1); s.v = m('r7').set(s.v, i ? 2.5 : 3); }); S.oneB = oneB; S.t = t; S.b = bal; S.want = [t, bal]; go();
  }, [seed, oneB, t, bal]);
  const read = id => p.evaluate(id => { const m = meas().find(m => m.id === id), all = []; for (let h = 0; h <= 4; h++) all.push(num(m.get(val('מ', opt(), .25, h / 4)))); return { now: num(m.get(now())), all }; }, id);
  const type = async (id, x) => { await p.fill(`#n-${id}`, String(x)); await p.press(`#n-${id}`, 'Enter'); }, press = (id, d) => p.click(`[data-m="${id}"] [data-st="${d}"]`);
  const slide = (id, x) => p.evaluate(([id, x]) => { const r = document.querySelector(`[data-m="${id}"] [type=range]`); r.value = x; r.dispatchEvent(new Event('input', { bubbles: true })); }, [id, x]);
  await begin(); let r = await read('r7'); ok(r.now === 2.875 && String(r.all) === '3,2.875,2.75,2.625,2.5', 'before: the corner fills in between the two ends', r);
  for (const [name, f, want] of [['typing 3', () => type('r7', 3), 3], ['typing 2.5', () => type('r7', 2.5), 2.5], ['the slider at 3', () => slide('r7', 3), 3], ['plus goes to the next step', () => press('r7', 1), 3], ['minus goes to the step before', () => press('r7', -1), 2.5]]) {
    await begin(); await f(); r = await read('r7'); ok(r.now === want && r.all.every(x => x === want), `corner: ${name}, in every balance`, r); }
  for (const [name, f, want] of [['typing 1', () => type('s', 1), 1], ['plus', () => press('s', 1), 2], ['minus', () => press('s', -1), 1]]) {
    await begin(); await f(); r = await read('s'); ok(r.now === want && r.all.every(x => x === want), `slit: ${name}, in every balance`, r); }
  await begin(true); await type('r7', 3); r = await read('r7'); ok(r.now === 3 && r.all[0] === 3 && r.all[4] === 2.5, 'only this balance: typing 3 lands here and leaves the ends', r);
  await begin(); await p.evaluate(() => { S.view = 'one'; S.tool = 'move'; const st = T['מ']; S.sel = { t: 'c', i: M['מ'].ix[7] }; S.on = true; go(); }); await type('mc', 3); r = await read('r7'); ok(r.all.every(x => x === 3), 'the marked corner: typing 3', r);
  // dragging the corner itself
  await begin(); const at = (x, y) => p.evaluate(([x, y]) => { const q = new DOMPoint(x, y).matrixTransform(document.querySelector('.bd.on>svg').getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  const c = await p.evaluate(() => { const v = now(), st = T['מ'], i = M['מ'].ix[7], q = cornerOf(st, v, i), r = radius(st, v, i), k = r * (1 - Math.SQRT1_2); return [q[0] - k, q[1] - k]; });
  const A = await at(...c), B = await at(c[0] + .35, c[1] + .35); await p.mouse.move(...A); await p.mouse.down(); await p.mouse.move((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); await p.mouse.move(...B); await p.mouse.up(); r = await read('r7'); ok(r.now < 2.875 && r.now * 2 % 1 === 0 && r.all.every(x => x === r.now), 'dragging the corner lands on half cubes, in every balance', r);
  // stems are different in every balance, so they still move together
  await begin(); await press('l', 1); r = await read('l'); ok(String(r.all) === '4,3.5,3,2.5,2', 'the left stem still moves by a cube in every balance', r);
  // the shoulder, where the outline comes back on itself under the roof
  await begin(); await press('r15', -1); r = await read('r15'); ok(r.all.every(x => x === 2.5), 'the shoulder of מ goes down by one step', r); await press('r15', 1); await press('r15', 1); r = await read('r15'); ok(r.all.every(x => x === 3.5), '   and up', r); await type('r15', 0); await type('r15', 3); r = await read('r15'); ok(r.all.every(x => x === 3), '   and back from a sharp one', r);
  // the upper inner corner may not cut a thin stem off the roof
  await begin(); await type('r11', 2); r = await read('r11'); ok(String(r.all) === '2,2,2,2.5,3', 'the upper corner stays round enough to hold a thin stem', r);
  await begin(true, .25, 1); await type('r11', 2); r = await read('r11'); ok(r.all[4] === 2, '   but only this balance can be set to anything', r);
  ok(!er.length, 'no errors', er); console.log(bad ? bad + ' bad' : 'all good'); await b.close(); process.exit(bad ? 1 : 0);
})();
