// Several shapes in one letter: ink that merges, white that cuts, size 0 in the masters that do not use them.
const { chromium } = require('playwright'), assert = require('assert'), U = 'file://' + require('path').resolve(__dirname, '../../lab/old/lab-2026-12-24.html');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), er = [];
  p.on('pageerror', e => er.push(e.message)); p.setDefaultTimeout(3000);
  await p.goto(U); await p.click('[data-md=axes]'); await p.waitForTimeout(300);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax);
  const X = (x, y) => p.evaluate(([x, y]) => { const c = document.getElementById('canvas').getScreenCTM(); return [x * c.a + c.e, y * c.d + c.f]; }, [x, y]);
  const cl = async (x, y) => p.mouse.click(...await X(x, y));
  const drag = async (f, g) => { const A = await X(...f), B = await X(...g); await p.mouse.move(...A); await p.mouse.down(); await p.mouse.move(...B, { steps: 5 }); await p.mouse.up(); };
  const ink = (k, x, y) => p.evaluate(([k, x, y]) => { const v = document.querySelector(`#glyphs [data-m=${k}] svg path`), q = v.ownerSVGElement.createSVGPoint(); q.x = x; q.y = y; return v.isPointInFill(q); }, [k, x, y]);
  const shapes = () => p.$$eval('#glyphs [data-m]:not([data-m=live])', g => Object.fromEntries(g.map(e => [e.dataset.m, e.querySelector('svg path').getAttribute('d')])));
  const note = () => p.textContent('#axw'), panel = () => p.textContent('#axsel');
  const s0 = await S(), g0 = await shapes(), same = async () => { const g = await shapes(); for (const k in g0) if (k !== 'm') assert.equal(g[k], g0[k], 'master changed: ' + k); };
  assert.deepEqual(s0.x, []); assert.equal(await p.textContent('#axshapes .arow'), 'צורה 1, דיו');

  // a rectangle over the white: ink that merges, here only
  await p.keyboard.press('KeyM'); await drag([6, 8], [11, 10]);
  let a = await S(); assert.equal(a.x[0].q, 'ink'); assert.deepEqual(a.m.m.x[0], [6, 8, 11, 8, 11, 10, 6, 10]);
  assert(await ink('m', 8.5, 9)); assert(!await ink('m', 8.5, 12)); await same(); assert.match(await panel(), /צורה 2, דיו/);
  await p.screenshot({ path: '/tmp/s1.png' });
  // after drawing the hand is back to moving: the inside drags the whole shape
  await drag([8.5, 9], [8.5, 11]); assert.deepEqual((await S()).m.m.x[0], [6, 10, 11, 10, 11, 12, 6, 12]);
  // and it stops at the bottom of the letter
  await drag([8.5, 11], [8.5, 17]); assert.deepEqual((await S()).m.m.x[0], [6, 13, 11, 13, 11, 15, 6, 15]); await p.keyboard.press('Control+z');
  // its own edges and corners, with the same tools
  await p.click('.solo [data-so="0"]'); await drag([8.5, 10], [8.5, 9]); assert.equal((await S()).m.m.x[0][1], 9);
  await p.keyboard.press('KeyC'); await cl(11, 9); await p.keyboard.press('KeyV'); a = await S(); assert.equal(a.x[0].k.length, 5); await same(); assert.equal(a.k.length, s0.k.length);
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await p.click('.solo [data-so="1"]');
  // hidden here, then back as it is in another master
  await p.click('[data-m=h]'); await p.click('[data-sh="0"]'); assert.match(await panel(), /לא מופיעה/); await p.click('[data-xa=show]');
  a = await S(); assert.deepEqual(a.m.h.x[0], a.m.m.x[0]); assert(await ink('h', 9.5, 11)); await p.click('[data-xa=hide]'); assert.equal((await shapes()).h, g0.h);
  // between the masters it grows, and stays in one piece with the letter
  assert(await p.evaluate(() => { const l = inst(.9, 0), c = l.x[0]; return c.length === 8 && c.every(Number.isFinite) && !health(l).bad; }));
  // white and ink trade places
  await p.click('[data-m=m]'); await cl(3, 13); await p.click('[data-sh="0"]'); await p.click('[data-xa=flip]'); a = await S(); assert.equal(a.x[0].q, 'cut'); assert.match(await note(), /ייצא שחור/);
  await p.click('[data-xa=dropx]'); a = await S(); assert.deepEqual(a.x, []); assert.deepEqual(a.m, s0.m); assert.deepEqual(await shapes(), g0);

  // drawn inside the ink it is white, and a font shows it as white
  await p.keyboard.press('KeyM'); await drag([2, 7], [5, 11]); a = await S(); assert.equal(a.x[0].q, 'cut'); assert(!await ink('m', 3.5, 9)); assert(await ink('m', 1, 9)); await same();
  assert.doesNotMatch(await note(), /ייצא שחור/); await p.screenshot({ path: '/tmp/s2.png' });
  await drag([3.5, 9], [6.5, 9]); assert.match(await note(), /ייצא שחור/);
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); assert.deepEqual((await S()).m, s0.m);

  // the pen: away from the lines it closes a shape of its own, on a line it still edits the outline
  await p.keyboard.press('KeyP'); await cl(12, 6); await cl(14, 6); await cl(14, 10); await cl(13, 10); await cl(13, 8); await cl(12, 8); await p.screenshot({ path: '/tmp/s3.png' }); await cl(12, 6);
  a = await S(); assert.equal(a.x.length, 1); assert.deepEqual(a.m.m.x[0], [12, 6, 14, 6, 14, 10, 13, 10, 13, 8, 12, 8]); assert.equal(a.m.m.w, 14); assert.match(await note(), /מתנתק/); await same();
  await drag([13.5, 7], [11.5, 7]); a = await S(); assert.equal(a.m.m.w, 12); assert.doesNotMatch(await note(), /מתנתק/);
  // past the left side the whole letter moves over and still starts at 0
  await drag([11.5, 7], [-0.5, 7]); a = await S(); assert.equal(a.m.m.x[0][0], 0); assert.equal(a.m.m.c[0], 2); assert.equal(a.m.m.w, 13); await p.keyboard.press('Control+z');
  // a pen path on an extra shape changes that shape only
  await p.keyboard.press('KeyP'); await cl(10, 7); assert.match(await panel(), /בחזרה על הקו/); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  // the Delete key removes the marked shape; loading keeps everything
  a = await S(); await p.reload(); await p.waitForTimeout(300); const r = await S(); assert.deepEqual([r.k, r.x, r.m], [a.k, a.x, a.m]);
  await p.click('[data-sh="0"]'); await p.keyboard.press('Delete'); assert.deepEqual((await S()).x, []); assert.deepEqual((await S()).m, s0.m);
  // a new master takes the shapes along
  await p.keyboard.press('KeyM'); await drag([6, 8], [11, 10]); await p.evaluate(() => setAx(.5, 0)); await p.click('#mAdd'); a = await S(); assert(Object.values(a.m).every(m => m.x.length === 1 && m.x[0].length === 8));
  await p.click('#axResetAll'); a = await S(); assert.deepEqual(a.x, []); assert.deepEqual(a.m, s0.m);
  // the letter comes apart into a roof and two stems and looks the same in every master
  await p.click('[data-m=m]');
  const dots = () => p.$$eval('#glyphs [data-m]:not([data-m=live]) svg path', g => g.map(v => { const q = v.ownerSVGElement.createSVGPoint(); let o = ''; for (q.y = .1; q.y < 15; q.y += .3) for (q.x = .1; q.x < 11; q.x += .3) o += +v.isPointInFill(q); return o; }));
  const d0 = await dots(); await p.click('[data-xa=parts]'); a = await S(); assert.equal(a.x.length, 2); assert.deepEqual(a.m.m.c, [0, 0, 11, 0, 11, 2, 0, 2]); assert.deepEqual(a.m.m.x[0], [10, 2, 11, 2, 11, 15, 10, 15, 10, 2]);
  assert.deepEqual(await dots(), d0); assert.equal(await p.$('[data-xa=parts]'), null); await p.screenshot({ path: '/tmp/s5.png' });
  // each part moves alone, its curve with it; a stem hidden here comes back
  await cl(3, 13); assert.match(await panel(), /צורה 3/); await p.click('[data-xa=hide]'); assert(!await ink('m', 3, 13)); assert(await ink('h', 3, 13)); await p.click('[data-xa=show]'); assert(await ink('m', 3, 13));
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z');
  // the first shape can go as well, and so can everything
  await p.click('[data-sh="-1"]'); await p.keyboard.press('Delete'); a = await S(); assert.equal(a.x.length, 1); assert(!await ink('m', 5, 1)); assert(await ink('m', 10.5, 9));
  for (let i = 0; i < 2; i++) { await p.click('[data-sh="-1"]'); await p.click('[data-xa=dropx]'); }
  a = await S(); assert.deepEqual(a.x, []); assert.match(await note(), /אין דיו/); assert.match(await p.textContent('#axshapes'), /האות ריקה/); assert(Object.values(a.m).every(m => m.w > 0)); await p.screenshot({ path: '/tmp/s6.png' });
  // built again from nothing: the shapes appear in all the masters
  await p.keyboard.press('KeyM'); await drag([0, 0], [11, 2]); await p.keyboard.press('KeyM'); await drag([10, 1], [11, 15]); a = await S(); assert.equal(a.x.length, 1); for (const k in a.m) assert(await ink(k, 10.5, 12) && await ink(k, 2, 1), 'shape missing in ' + k);
  await p.click('[data-wd="0"]'); await p.keyboard.press('KeyM'); await drag([0, 1], [7, 15]); assert(await ink('m', 3, 12)); assert(!await ink('h', 3, 12)); assert.doesNotMatch(await note(), /מתנתק/);
  // after a reload an empty first shape is still fine
  await p.click('#axResetAll'); await p.click('[data-sh="-1"]'); await p.keyboard.press('Delete'); await p.reload(); await p.waitForTimeout(300); assert.match(await note(), /אין דיו/); await p.click('#axResetAll'); assert.deepEqual((await S()).m, s0.m);
  // also from a flipped master with a curve that was turned over, and next to a shape that was added before
  {
    const c = (a, b, ...m) => [0, 0, 11, 0, 11, 15, b, 15, ...m, a, 15, 0, 15, 0, 5, 3, 2, 0, 2], wait = [6, 6, 6, 6, 6, 6, 6, 6];
    const ax = { v: 3, at: 5, k: ['v', 'h', 'v', 'h', 'v', 'h', 'H--~', 'v', 'h', 'H++', 'v', 'h', 'v', 'V++', 'h'], x: [{ q: 'ink', k: ['v', 'h', 'v', 'h'] }], m: {
      f: { t: 1, b: 1, w: 11, c: c(1, 2, 2, 5, 2, 5, 5, 2, 5, 2, 5, 2, 1, 5), x: [wait] }, h: { t: 1, b: 0, w: 11, c: c(9, 10, 10, 5, 10, 5, 10, 5, 10, 2, 9, 2, 9, 2), x: [wait] }, l: { t: 0, b: 0, w: 11, c: c(1, 10, 10, 2, 10, 2, 10, 2, 10, 2, 5, 2, 1, 5), x: [[0, 4, 11, 4, 11, 6, 0, 6]] } } };
    await p.evaluate(ax => { const k = 'hebfont-lab-v1', s = JSON.parse(localStorage.getItem(k)); s.ax = ax; window.__s = JSON.stringify(s); }, ax);
    const st = await p.evaluate(() => window.__s), n = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); n.on('pageerror', e => er.push(e.message)); n.setDefaultTimeout(3000);
    await n.addInitScript(t => { if (!localStorage.getItem('x')) { localStorage.setItem('hebfont-lab-v1', t); localStorage.setItem('x', '1'); } }, st); await n.goto(U); await n.click('[data-md=axes]'); await n.click('[data-m=f]');
    const see = () => n.$$eval('#glyphs [data-m]:not([data-m=live]) svg path', g => g.map(v => { const q = v.ownerSVGElement.createSVGPoint(); let o = ''; for (q.y = .1; q.y < 15; q.y += .3) for (q.x = .1; q.x < 11; q.x += .3) o += +v.isPointInFill(q); return o; }));
    const v0 = await see(); await n.click('[data-xa=parts]'); assert.deepEqual(await see(), v0); assert.equal(await n.$$eval('[data-sh]', x => x.length), 4);
  }
  { // the letter in three parts: the inner corner of the left stem can grow along the roof, and the masters of one side do not pull the other
    const n = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); n.on('pageerror', e => er.push('sides ' + e.message)); n.setDefaultTimeout(3000);
    const roof = [0, 0, 11, 0, 11, 2, 0, 2], m = (n, t, b, right, left) => ({ n, t, b, w: 11, p: [], c: roof, x: [right, left] }), thin = [4, 2, 1, 5, 1, 15, 0, 15, 0, 5, 3, 2], one = [10, 2, 11, 2, 11, 15, 10, 15, 10, 2];
    const ax = { v: 3, at: 1, g: false, k: ['v', 'h', 'v', 'h'], x: [{ q: 'ink', k: ['V++', 'h', 'v', 'h', 'v'] }, { q: 'ink', k: ['h', 'H++', 'v', 'h', 'v', 'V++'] }], m: {
      l: m('a', 0, 0, one, thin), h: m('b', 1, 0, one, [9, 2, 9, 2, 9, 15, 0, 15, 0, 5, 3, 2]), x2: m('c', .75, 0, one, [9, 2, 7, 4, 7, 15, 0, 15, 0, 5, 3, 2]),
      f: m('d', 1, 1, [4, 2, 11, 2, 11, 15, 2, 15, 2, 5], thin), x1: m('e', .875, 1, [6, 2, 11, 2, 11, 15, 3, 15, 3, 5], thin) } };
    await n.goto(U); await n.click('[data-md=axes]'); await n.waitForTimeout(300);
    const st = JSON.parse(await n.evaluate(() => localStorage.getItem('hebfont-lab-v1'))); st.ax = ax;
    const o = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); o.on('pageerror', e => er.push('sides ' + e.message)); o.setDefaultTimeout(3000);
    await o.addInitScript(t => localStorage.setItem('hebfont-lab-v1', t), JSON.stringify(st)); await o.goto(U); await o.click('[data-md=axes]');
    const at = (t, b) => o.evaluate(([t, b]) => { const l = inst(t, b), [r, s] = l.x; return [s[2], r[6], s[0] - s[2], s[3] - 2].map(v => +v.toFixed(3)); }, [t, b]);
    for (let i = 0; i <= 24; i++) { const t = i / 24, [left, right, rx, ry] = await at(t, 1); assert.deepEqual([left, rx, ry], [1, 3, 3], 'the flipped side moves at ' + t); assert(Math.abs(right - (10 - 8 * t)) < .01); }
    for (let i = 0; i <= 20; i++) { const [, , rx, ry] = await at(1, i / 20); assert(Math.abs(rx - .15 * i) < .01 && Math.abs(ry - .15 * i) < .01, 'the usual side pulls the heavy letter at balance ' + i / 20); }
    for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const [left, right] = await at(i / 10, j / 10); assert(Math.abs(left - (1 + .8 * i * (1 - j / 10))) < .01 && Math.abs(right - (10 - .08 * i * j)) < .01, `stems at ${i} ${j}`); }
    // a weight with masters at both ends of the balance is worked out from them only: a sharp heavy master between them does not pull it
    const rows = await o.evaluate(() => { const m = (t, b, right, left) => ({ t, b, v: [...right, ...left] }), one = [10, 2, 11, 2, 11, 15, 10, 15, 10, 2], thin = [4, 2, 1, 5, 1, 15, 0, 15, 0, 5, 3, 2];
      const f = between([m(0, 0, one, thin), m(1, 0, one, [9, 2, 9, 2, 9, 15, 0, 15, 0, 5, 3, 2]), m(.75, 0, one, [9, 2, 7, 4, 7, 15, 0, 15, 0, 5, 3, 2]), m(1, 1, [4, 2, 11, 2, 11, 15, 2, 15, 2, 5], thin), m(.75, 1, [4, 2, 11, 2, 11, 15, 4, 15, 4, 2], thin), m(1, .625, [5, 2, 11, 2, 11, 15, 5, 15, 5, 2], [4, 2, 4, 2, 4, 15, 0, 15, 0, 5, 3, 2])]);
      const at = (t, b) => { const p = f(t, b); return [p[10] - p[12], p[0] - p[8]]; }, o = { row: [], low: 9, high: 0, right: 9 }; for (let i = 0; i <= 20; i++) o.row.push(+at(.75, i / 20)[0].toFixed(3)); for (let i = 0; i <= 24; i++) for (let j = 0; j <= 40; j++) { const [a, c] = at(i / 24, j / 40); o.low = Math.min(o.low, a); o.high = Math.max(o.high, a); o.right = Math.min(o.right, c); } return o; });
    rows.row.forEach((r, i) => assert(Math.abs(r - (2 + i / 20)) < .002, 'weight 700 is pulled at balance ' + 5 * i + ': ' + r)); assert(rows.low > -.01 && rows.high < 3.01 && rows.right > -.01, 'a curve goes beyond the masters ' + JSON.stringify([rows.low, rows.high, rows.right]));
    const val = () => o.$eval('#axarcs input', e => e.value); for (const k of ['x2', 'l']) { await o.click(`[data-m=${k}]`); await o.click('[data-sh="1"]'); const v = +await val(); await o.click('#axarcs [data-ar="1,0.5"]'); assert.equal(+await val(), v + .5, 'the inner corner cannot grow in ' + k); }
  }
  // a phone: the tool is within reach, and a finger draws
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage(); q.on('pageerror', e => er.push('phone ' + e.message)); q.setDefaultTimeout(3000);
  await q.goto(U); await q.tap('[data-md=axes]'); await q.waitForTimeout(300); await q.tap('#tabs [data-tab=part]'); await q.waitForTimeout(100); await q.tap('.axtp [data-to=rect]');
  const box = await q.$eval('.axtp', e => [e.scrollWidth, e.clientWidth, e.getBoundingClientRect().right]); assert(box[0] <= box[1] + 1 && box[2] <= 390, 'tools overflow ' + box);
  await q.evaluate(() => newShape([[6, 8], [11, 8], [11, 10], [6, 10]]) && draw()); await q.waitForTimeout(100); await q.screenshot({ path: '/tmp/s4.png' });
  assert.equal(await q.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(er, []); console.log('shapes ok'); await b.close();
})().catch(e => { console.log(String(e.stack).slice(0, 900)); process.exit(1); });
