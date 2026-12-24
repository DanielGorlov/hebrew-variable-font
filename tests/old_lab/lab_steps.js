// A master at every cube: worked out from the drawn ones, following them, and turning into a drawn one when it is changed.
const { chromium } = require('playwright'), assert = require('assert'), U = 'file://' + require('path').resolve(__dirname, '../../lab/old/lab-2026-12-24.html');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), er = [];
  p.on('pageerror', e => er.push(e.message)); p.setDefaultTimeout(3000);
  await p.goto(U); await p.click('[data-md=axes]'); await p.waitForTimeout(300);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax);
  const go = (t, b) => p.evaluate(([t, b]) => setAx(t, b), [t, b]), num = () => p.textContent('#axnum');
  const stems = l => p.evaluate(l => runs(l).join(), l), count = (a, g) => Object.values(a.m).filter(m => !!m.g === g).length;
  // how far the stems and the white are from plain straight functions, anywhere on the map
  const off = () => p.evaluate(() => { let o = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const t = i / 20, b = j / 20, [L, , R] = runs(inst(t, b)); o = Math.max(o, Math.abs(L - (1 + 8 * t * (1 - b))), Math.abs(R - (1 + 8 * t * b))); } return o; });
  const s0 = await S(), hand = Object.keys(s0.m).length;
  // switched on: every step of the weight, of the balance and of the flipped side has a master on whole cubes; the drawn ones stay as they were
  await p.click('[data-mg="1"]'); let a = await S(); assert.equal(Object.keys(a.m).length, 24); assert.equal(count(a, false), hand); for (const k in s0.m) assert.deepEqual(a.m[k], s0.m[k]);
  for (const m of Object.values(a.m).filter(m => m.g)) { const l = 1 + 8 * m.t * (1 - m.b), w = 9 - 8 * m.t; assert.equal(await stems(m), [l, w, 11 - l - w].join()); assert(m.c.every(v => Number.isInteger(2 * v))); }
  await go(.25, 0); assert.equal(await p.$$eval('#glyphs [data-m^=g]', x => x.length), 1); await p.screenshot({ path: '/tmp/steps.png' }); // only the computed one on screen is in the strip
  assert(await off() < .02);
  for (let w = 1; w <= 9; w++) for (let l = 1; l <= 10 - w; l++) { const t = (9 - w) / 8, h = await p.evaluate(([t, b]) => { const l = inst(t, b), h = health(l); return [h.bad, runs(l).map(v => +v.toFixed(2)).join()]; }, [t, t ? (10 - w - l) / (8 * t) : 0]); assert.equal(h[1], [l, w, 11 - l - w].join()); assert(!h[0], `${l}|${w}: ${h[0]}`); }
  // the buttons go from cube to cube: along the weight, and along the balance of the heavy letter, two half cubes at a time
  const walk = async (k, n) => { const o = [await num()]; for (let i = 0; i < 9; i++) { for (let j = 0; j < (k === 'b' ? 2 : 1); j++) await p.click(`[data-axd="${k},${n}"]`); o.push(await num()); } return o.map(v => v.replace(/ /g, '')).join(' '); };
  await go(1, 0); assert.equal(await walk('b', 1), '9|1|1 8|1|2 7|1|3 6|1|4 5|1|5 4|1|6 3|1|7 2|1|8 1|1|9 1|1|9'); await go(1, 0); assert.equal(await walk('t', -1), '9|1|1 8|2|1 7|3|1 6|4|1 5|5|1 4|6|1 3|7|1 2|8|1 1|9|1 1|9|1');
  await go(1, 1); assert.equal(await walk('t', -1), '1|1|9 1|2|8 1|3|7 1|4|6 1|5|5 1|6|4 1|7|3 1|8|2 1|9|1 1|9|1'); await go(.7, 0); await p.click('[data-axd="t,1"]'); assert.equal(await num(), '7 | 3 | 1');
  // the scale is 100 to 900, and a cube of white is 100
  for (let w = 1; w <= 9; w++) { await go((9 - w) / 8, 0); assert.equal(await p.textContent('#axTv'), String(1000 - 100 * w)); assert.equal((await num()).split(' | ')[1], String(w)); }
  // a computed master follows a drawn one, and what Danny changes becomes his
  await go(.5, 0); assert.equal(await num(), '5 | 5 | 1'); assert.match(await p.textContent('#axname'), /מחושב/);
  const mid = () => S().then(a => a.m.gw4 && a.m.gw4.c.join()), w0 = await mid(), arc = await p.evaluate(() => [...document.querySelectorAll('#axarcs [data-arc]')].map(e => +e.dataset.arc));
  const less = i => p.click(`#axarcs [data-ar="${i},-0.5"]`);
  await p.click('[data-m=l]'); for (const i of [...arc, ...arc]) await less(i); a = await S(); const w1 = await mid(); assert.notEqual(w1, w0); assert.equal(count(a, false), hand);
  await go(.5, 0); await less(arc[0]); a = await S(); assert(!a.m.gw4); assert(Object.values(a.m).find(m => !m.g && m.t === .5 && m.b === 0)); assert.equal(Object.keys(a.m).length, 24); assert.match(await p.textContent('#axname'), /^מאסטר, /);
  await p.click('#mDel'); a = await S(); assert(a.m.gw4.g); assert.equal(await mid(), w1); await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); assert.equal(await mid(), w1);
  // looking, pressing and going around change nothing
  const q0 = JSON.stringify((await S()).m); await go(.25, 0); const X = await p.evaluate(() => { const c = document.getElementById('canvas').getScreenCTM(); return [2 * c.a + c.e, 9 * c.d + c.f]; }); await p.mouse.click(...X); await p.keyboard.press('Escape'); await go(1, .5); await go(.6, .4); assert.equal(JSON.stringify((await S()).m), q0);
  // a drag on a computed master makes it his in the same movement, and one undo brings it back
  await go(.25, 0); const Y = await p.evaluate(() => { const c = document.getElementById('canvas').getScreenCTM(); return [3 * c.a + c.e, 11 * c.d + c.f, c.a]; });
  await p.mouse.click(...X); await p.mouse.move(Y[0], Y[1]); await p.mouse.down(); await p.mouse.move(Y[0] + Y[2], Y[1], { steps: 6 }); await p.mouse.move(Y[0] + 2 * Y[2], Y[1], { steps: 6 }); await p.mouse.up();
  a = await S(); assert(!a.m.gw2); assert.equal(count(a, false), hand + 1); assert.equal(await num(), '5 | 5 | 1'); await p.keyboard.press('Control+z'); assert.equal(JSON.stringify((await S()).m), q0);
  // a new shape goes to all of them, and they still follow
  await p.click('[data-m=h]'); await p.evaluate(() => { newShape([[3, 6], [6, 6], [6, 9], [3, 9]]); draw(); }); a = await S(); assert.equal(a.x.length, 1); assert(Object.values(a.m).every(m => m.x.length === 1)); assert.equal(count(a, true), 24 - hand);
  await p.keyboard.press('Control+z'); a = await S(); assert.equal(JSON.stringify(a.m), q0);
  // a master of his in the middle of the map: the stems stay straight functions around it
  await go(.5, .5); await p.click('#mAdd'); a = await S(); assert.equal(count(a, false), hand + 1); assert(await off() < .02, 'stems off beside a master in the middle'); await p.keyboard.press('Control+z');
  // loading keeps them, and switching off leaves the drawn ones only
  a = await S(); await p.reload(); await p.waitForTimeout(300); assert.deepEqual((await S()).m, a.m);
  const ms = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 20; i++) draw(); return (performance.now() - t) / 20; }); console.log('draw', ms.toFixed(1), 'ms');
  await p.click('[data-mg="0"]'); a = await S(); assert(!a.g); assert.equal(count(a, true), 0); assert.equal(count(a, false), hand);
  // a letter saved before the switch existed gets them by itself, nothing is written, and the drawn ones stay
  a = await S(); delete a.g; const c = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); c.on('pageerror', e => er.push('saved ' + e.message)); c.setDefaultTimeout(3000);
  await c.addInitScript(o => { if (!localStorage.getItem('x')) { localStorage.setItem('hebfont-lab-v1', o); localStorage.setItem('x', '1'); } }, await p.evaluate(a => { const s = JSON.parse(localStorage.getItem('hebfont-lab-v1')); s.ax = a; return JSON.stringify(s); }, a)); await c.goto(U); await c.click('[data-md=axes]'); await c.waitForTimeout(300);
  const r = await c.evaluate(() => JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax); assert.equal(count(r, false), hand); assert.equal(Object.keys(r.m).length, 24); assert.equal(r.at, a.at); for (const k in a.m) assert.deepEqual(r.m[k], a.m[k]);
  await c.click('[data-mg="0"]'); await c.evaluate(() => localStorage.setItem('probe', '1')); await c.reload(); await c.waitForTimeout(300);
  // over file:// the browser sometimes drops the whole storage on a reload; then there is nothing to check here
  if (await c.evaluate(() => localStorage.getItem('probe'))) assert.equal(Object.keys((await c.evaluate(() => JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax)).m).length, hand); else console.log('storage lost, not checked');
  // a phone: the switch is within reach
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage(); q.on('pageerror', e => er.push('phone ' + e.message)); q.setDefaultTimeout(3000);
  await q.goto(U); await q.tap('[data-md=axes]'); await q.waitForTimeout(300); await q.tap('[data-mg="1"]'); await q.waitForTimeout(200); await q.screenshot({ path: '/tmp/stepsm.png' }); assert.equal(await q.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(er, []); console.log('steps ok'); await b.close();
})().catch(e => { console.log(String(e.stack).slice(0, 900)); process.exit(1); });
