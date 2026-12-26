// The page of the axes: every axis is a slider and a line on the letter, they never contradict each other, and nothing here touches the font
const { chromium, devices } = require('playwright'), path = require('path'), U = 'file://' + path.resolve(__dirname, '../lab/index.html');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message + ' ' + (e.stack || '').split('\n')[1])); process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 700), er); process.exit(1); });
  const shot = async (n, q = p) => process.env.SHOTS && q.screenshot({ path: `${process.env.SHOTS}/${n}.png` }), rest = (q = p) => q.waitForTimeout(260);
  await p.goto(U); await p.waitForTimeout(300); const font0 = await p.evaluate(() => JSON.stringify([M, MT, past.length]));
  const st = (q = p) => q.evaluate(() => { const s = FORMULA.state(S.ax.n, S.ax); return { k: S.ax.k, W: S.ax.W, l: s.l, s: s.s, r: s.r, f: s.f, R: s.R, d: S.ax.d, n: S.ax.n }; }), is = (x, y) => Object.keys(y).every(k => x[k] === y[k]), slide = async (id, v) => { await p.locator('#' + id).fill(String(v)); await rest(); }, txt = s => p.textContent(s);
  // a place on the letter, in its own cubes, as a place on the screen
  const at = (x, y, q = p) => q.evaluate(([x, y]) => { const g = document.querySelector('#axL .let'), m = g.getScreenCTM(); return [m.a * x + m.e, m.d * y + m.f]; }, [x, y]);
  const drag = async (from, to) => { const a = await at(...from), z = await at(...to); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, { steps: 4 }); await p.mouse.move(...z, { steps: 4 }); const hot = await p.evaluate(() => [...document.querySelectorAll('.axr.hot')].map(e => e.dataset.r).join()); await p.mouse.up(); await rest(); return hot; };

  // ---- a clean page ----
  await p.click('[data-go=axes]'); await rest(); ok(await p.isVisible('#axv') && !await p.isVisible('#letters') && !await p.isVisible('#panel') && !await p.isVisible('#draw') && !await p.isVisible('#sub') && !await p.isVisible('#undo'), 'a page of its own, with no other panel on it');
  ok(await p.locator('#axN button').count() === 4 && is(await st(), { n: 'מ', k: 7, W: 11, l: 4, s: 3, r: 4, f: 7, R: 2 }), 'it opens on מ, 700, with two equal stems', await st()); await shot('axes');
  ok(/בדיוק האות שבפונט/.test(await txt('#axS')), 'and says that this is the letter of the font', await txt('#axS'));

  // ---- the sliders ----
  await slide('axK', 900); ok(is(await st(), { k: 9, s: 1, l: 5, r: 5, f: 8 }) && await p.inputValue('#axF') === '8', 'the weight: the space, the stems, and the foot goes along', await st());
  await slide('axK', 700); await slide('axF', 9); ok(is(await st(), { d: 2, f: 9, l: 4, s: 3, r: 4, k: 7 }), 'the foot moves alone', await st()); ok(/7/.test(await txt('.axr[data-r=d] .say')) && /2/.test(await txt('.axr[data-r=d] .say')), '   and it says what the weight gave and what was added', await txt('.axr[data-r=d] .say'));
  await slide('axK', 800); ok(is(await st(), { f: 10, d: 2 }), 'the shift stays when the weight moves'); ok(/רק בדף הזה/.test(await txt('#axS')), '   and this is not a letter of the font', await txt('#axS'));
  await slide('axK', 700); await slide('axP', 25); ok(is(await st(), { l: 2, s: 3, r: 6, f: 9 }), 'the balance moves only the space', await st()); await slide('axR', 3); await slide('axW', 14); ok(is(await st(), { R: 3, W: 14, s: 4 }), 'the roof and the width', await st());
  await p.click('#axZ'); await rest(); ok(is(await st(), { k: 7, W: 11, l: 4, f: 7, R: 2, d: 0, n: 'מ' }), 'one button takes everything back', await st());

  // ---- the same axes, on the letter itself ----
  let hot = await drag([5, 8], [5, 6]); ok(is(await st(), { f: 9, d: 2, l: 4, s: 3 }) && hot === 'd', 'the orange line is pulled up two cubes', [await st(), hot]);
  hot = await drag([5, 2], [5, 3]); ok(is(await st(), { R: 3, f: 9 }) && hot === 'R', 'the line of the roof', [await st(), hot]); await p.click('#axZ'); await rest();
  hot = await drag([4, 11], [5, 11]); ok(is(await st(), { k: 8, l: 5, s: 2, r: 4 }) && hot === 'k,p', 'the line of the left stem: the weight and the balance move together, and the right stem stays', [await st(), hot]);
  hot = await drag([7, 11], [8, 11]); ok(is(await st(), { k: 7, l: 5, s: 3, r: 3 }), 'the line of the right stem', [await st(), hot]);
  hot = await drag([6.5, 16.4], [4.5, 16.4]); ok(is(await st(), { k: 7, l: 3, s: 3, r: 5 }) && hot === 'p', 'the line of the balance', [await st(), hot]);
  hot = await drag([11, 10], [12, 10]); ok(is(await st(), { W: 13, k: 7 }) && hot === 'W', 'the edge of the frame', [await st(), hot]); await p.click('#axZ'); await rest();
  await p.keyboard.press('3'); await rest(); ok((await st()).k === 3, 'the numbers are weights here too'); await p.keyboard.press('7'); await rest();

  // ---- it says when an axis does nothing, or came to its end ----
  await p.click('[data-axn=ח]'); await rest(); ok(await p.isDisabled('#axF') && /אין רגל/.test(await txt('.axr[data-r=d] .say')), 'ח has no foot', await txt('.axr[data-r=d] .say')); await slide('axK', 100); ok(/ברוחב קובייה/.test(await txt('.axr[data-r=p] .say')), 'at 100 the balance has nothing to move', await txt('.axr[data-r=p] .say'));
  await p.click('[data-axn=ס]'); await rest(); await slide('axK', 1000); ok(/ממלא את האות/.test(await txt('#axC')), 'at 1000 the letter is full', await txt('#axC')); ok((await p.locator('#axL .hd').count()) < 6, '   and the lines of the space are gone'); await p.click('#axZ'); await rest();
await slide('axF', await p.getAttribute('#axF', 'max')); const top = await st(); await slide('axR', 3); const low = await st(); ok(top.f === 11 && low.f === 10 && /נעצר/.test(await txt('.axr[data-r=d] .say')) && /הקו הכתום נעצר/.test(await txt('#axC')), 'the foot stops below the roof, and it is said', [top, low, await txt('.axr[data-r=d] .say')]); await slide('axR', 2); ok((await st()).f === 11, '   and when there is room again it is back'); await p.click('#axZ'); await rest();

  // ---- the chain, with the numbers of this state ----
  const c = await txt('#axC'); ok((await p.locator('#axC li').count()) === 6 && /11/.test(c) && /700/.test(c) && /שמאל 4/.test(c) && /ימין 4/.test(c), 'the six steps, with the numbers', c); ok(/%/.test(await txt('#axI')), 'how much ink', await txt('#axI'));

  // ---- playing one axis ----
  await p.click('[data-axp=k]'); await p.waitForTimeout(700); const mid = await p.inputValue('#axK'); ok(+mid !== 700, 'the weight plays', mid); await p.click('[data-axp=k]'); await rest(); ok((await st()).k === 7 && await p.inputValue('#axK') === '700', '   and stops where it began', await st());

  // ---- nothing here touches the font, and the page is remembered ----
  ok(await p.evaluate(() => JSON.stringify([M, MT, past.length])) === font0, 'the font is as it was'); await slide('axK', 500); await p.reload(); await p.waitForTimeout(300); await p.click('[data-go=axes]'); await rest(); ok((await st()).k === 5, 'the state is remembered');
  ok(await p.evaluate(() => { const o = opt('font', S.ax.n), v = o.L[7][0].v; v[13] += 3; tie(S.ax.n); S.ax = { ...S.ax, k: 7, p: 0 }; go(); return $('axS').textContent; }).then(t => /שונה/.test(t)), 'a letter that was changed by hand is said to be different');
  await p.click('[data-go=letter]'); ok(await p.isVisible('#letters') && await p.isVisible('#panel') && await p.isVisible('#boards') && !await p.isVisible('#axv'), 'back at the letter everything is in its place');

  // ---- the phone ----
  for (const [d, w] of [['iPhone 13', 390], ['iPhone SE', 320]]) { const c = await b.newContext({ ...devices[d], ...(w === 320 ? { viewport: { width: 320, height: 568 }, screen: { width: 320, height: 568 } } : {}) }), q = await c.newPage(); q.setDefaultTimeout(4000); q.on('pageerror', e => er.push('phone ' + e.message)); await q.goto(U); await q.waitForTimeout(300); const cdp = await c.newCDPSession(q);
    const topOk = () => q.evaluate(() => { const t = document.querySelector('.top'); return t.scrollWidth <= t.clientWidth && [...t.querySelectorAll('button')].filter(e => e.offsetParent).every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }); }); ok(await topOk(), `phone ${w}: the top bar holds the four places`); await q.tap('[data-go=axes]'); await rest(q); await shot('axes-phone-' + w, q);
    ok(await topOk() && await q.evaluate(() => $('axv').scrollWidth <= $('axv').clientWidth), '   and nothing is wider than the screen'); const f0 = (await st(q)).f, a = await at(-1.7, 15 - f0, q), z = await at(-1.7, 15 - f0 - 2, q), t = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x: x[0], y: x[1] }] : [] }); await t('touchStart', a); await t('touchMove', [a[0], (a[1] + z[1]) / 2]); await t('touchMove', z); await t('touchEnd'); await rest(q); ok((await st(q)).f === f0 + 2, '   a finger pulls the orange line', await st(q));
    const see = await q.evaluate(() => { const l = $('axL').getBoundingClientRect(), k = $('axK').getBoundingClientRect(); return [l.top >= 0, k.bottom <= innerHeight, l.height]; }); ok(see[0] && see[1], '   the letter and the first slider are seen together', see); await c.close(); }
  // ---- only the letter: the lines and the grid go away, each by itself ----
  { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), q = await c.newPage(); q.on('pageerror', e => er.push(e.message)); await q.goto(U); await q.waitForTimeout(300); await q.click('[data-go=axes]'); await rest(q);
    const seen = () => q.evaluate(() => ({ lines: document.querySelectorAll('#axL .hd').length, nums: document.querySelectorAll('#axL text').length, grid: !!document.querySelector('#axL .grd'), paths: document.querySelectorAll('#axL path').length, words: getComputedStyle($('axS')).visibility, box: $('axL').getAttribute('viewBox') })), was = await seen(); ok(was.lines === 6 && was.nums === 3 && was.grid, 'it opens with the lines and the grid', was);
    await q.click('[data-axs=grid]'); let v = await seen(); ok(!v.grid && v.lines === 6, 'the grid goes away by itself', v); await q.click('[data-axs=lines]'); v = await seen(); ok(!v.grid && !v.lines && !v.nums && v.paths === 3 && v.words === 'hidden' && v.box === was.box, '   and with the lines only the letter is left, in the same place', v); await shot('axes-only', q);
    const s0 = await st(q), m = await at(5.5, 8, q); await q.mouse.move(...m); await q.mouse.down(); await q.mouse.move(m[0] + 90, m[1]); await q.mouse.up(); await rest(q); ok(is(await st(q), s0), '   a line that is not seen cannot be pulled', await st(q)); await q.locator('#axK').fill('900'); await rest(q); ok((await st(q)).k === 9 && !(await seen()).lines, '   the sliders go on working');
    await q.click('#axZ'); await rest(q); ok(!(await seen()).lines, '   taking the axes back does not bring the lines'); await q.reload(); await q.waitForTimeout(400); await q.click('[data-go=axes]'); await rest(q); ok(!(await seen()).lines && !(await seen()).grid, '   it is remembered', await seen()); await q.keyboard.press('g'); await q.keyboard.press('h'); await rest(q); v = await seen(); ok(v.grid && v.lines === 6 && await q.getAttribute('[data-axs=grid]', 'aria-pressed') === 'true', '   and the keys G and H bring them back', v); await c.close(); }
  await p.click('[data-go=axes]'); await rest(); await p.click('#axZ'); await rest(); await slide('axR', 9); ok((await st()).R === 9 && await p.getAttribute('#axR', 'max') === '9', 'the roof goes up to 9', await st()); await slide('axK', 900); ok((await st()).f === 4 && /הגג/.test(await txt('.axr[data-r=d] .say')), '   at 900 it takes the foot down, and it is said', [await st(), await txt('.axr[data-r=d] .say')]); await p.click('#axZ'); await rest();
  ok(!er.length, 'no errors', er); await b.close(); console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
})();
