// Several shapes in one letter: ink that merges, white that cuts, size 0 in the masters that do not use them.
const { chromium } = require('playwright'), assert = require('assert'), U = 'file://' + require('path').resolve(__dirname, '../lab/index.html');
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
  assert.deepEqual(s0.x, []); assert(await p.$eval('#axsh', e => e.hidden));

  // a rectangle over the white: ink that merges, here only
  await p.keyboard.press('KeyM'); await drag([6, 8], [11, 10]);
  let a = await S(); assert.equal(a.x[0].q, 'ink'); assert.deepEqual(a.m.m.x[0], [6, 8, 11, 8, 11, 10, 6, 10]);
  assert(await ink('m', 8.5, 9)); assert(!await ink('m', 8.5, 12)); await same(); assert.match(await panel(), /צורה 1, דיו/);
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
  // a phone: the tool is within reach, and a finger draws
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage(); q.on('pageerror', e => er.push('phone ' + e.message)); q.setDefaultTimeout(3000);
  await q.goto(U); await q.tap('[data-md=axes]'); await q.waitForTimeout(300); await q.tap('#tabs [data-tab=part]'); await q.waitForTimeout(100); await q.tap('.axtp [data-to=rect]');
  const box = await q.$eval('.axtp', e => [e.scrollWidth, e.clientWidth, e.getBoundingClientRect().right]); assert(box[0] <= box[1] + 1 && box[2] <= 390, 'tools overflow ' + box);
  await q.evaluate(() => newShape([[6, 8], [11, 8], [11, 10], [6, 10]]) && draw()); await q.waitForTimeout(100); await q.screenshot({ path: '/tmp/s4.png' });
  assert.equal(await q.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(er, []); console.log('shapes ok'); await b.close();
})().catch(e => { console.log(String(e.stack).slice(0, 900)); process.exit(1); });
