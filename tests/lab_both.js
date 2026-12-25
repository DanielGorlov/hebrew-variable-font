// The animation in which the weight and the balance change together, in one even movement: in the letter and in the comparison
const { chromium, devices } = require('playwright'), path = require('path'), U = 'file://' + path.resolve(__dirname, '../lab/index.html');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
// what a row of places [weight, balance] looks like: how long only one of the two moved, the largest step, and which ends it reached
const read = f => { let one = 0, still = 0, jump = 0; for (let i = 6; i < f.length; i++) { const a = f[i - 6], z = f[i], w = Math.abs(z[0] - a[0]) > .004, q = Math.abs(z[1] - a[1]) > .004; if (w !== q) one++; if (!w && !q) still++; } for (let i = 1; i < f.length; i++) jump = Math.max(jump, Math.abs(f[i][0] - f[i - 1][0]), f[i][0] > .05 ? Math.abs(f[i][1] - f[i - 1][1]) : 0); const near = (t, b) => f.some(x => Math.abs(x[0] - t) < .03 && (b === undefined || Math.abs(x[1] - b) < .03)); return { n: f.length, one: one / f.length, still: still / f.length, jump, right: near(1.125, 0), left: near(1.125, 1), light: near(0) }; };
(async () => {
  const b = await chromium.launch(), er = []; process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }), p = await c.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message + ' ' + (e.stack || '').split('\n')[1])); await p.goto(U); await p.waitForTimeout(300); return p; };
  const film = (p, ms, big) => p.evaluate(([ms, big]) => new Promise(r => { const o = [], t = performance.now(), f = () => { o.push(big ? anAt() : [S.t, S.b]); performance.now() - t < ms ? requestAnimationFrame(f) : r(o); }; f(); }), [ms, big]), all = p => p.evaluate(() => JSON.stringify([M, S.t, S.b]));
  await Promise.all([(async () => {
    // under the letter
    const p = await open(), j = await all(p); await p.click('[data-set=tab][data-v=a]'); ok((await p.locator('[data-an=way]').allTextContents()).join() === 'יחד,זה אחר זה,רק המשקל,רק האיזון', 'four ways to move', await p.locator('[data-an=way]').allTextContents());
    await p.click('[data-an=speed][data-v="2"]'); await p.click('[data-an=way][data-v=d]'); const r = read(await film(p, 8600, true)); ok(r.one < .12, 'the two change together. Only at the ends does one of them rest for a moment', r); ok(r.still < .06 && r.jump < .12, '   without stops and without jumps', r); ok(r.right && r.left && r.light, '   and it reaches heavy on both sides, and light', r);
    ok(await p.evaluate(() => (document.querySelector('#anM path:nth-of-type(2)').getAttribute('d').match(/L/g) || []).length > 40), 'the way is drawn on the small map'); ok(await all(p) === j, 'it changes no letter and no place');
    await p.click('[data-an=way][data-v=all]'); const q = read(await film(p, 5000, true)); ok(q.one > .5, 'one after the other is still there', q);
  })(), (async () => {
    // in the comparison
    const p = await open(), j = await p.evaluate(() => JSON.stringify(M)); await p.click('[data-go=cmp]'); await p.click('[data-an=speed][data-v="2"]'); await p.click('[data-an=way][data-v=d]'); await p.click('[data-film]'); const f0 = await film(p, 60); await p.waitForTimeout(1200); const r = read(await film(p, 8600)); ok(r.one < .12 && r.still < .06 && r.jump < .12 && r.right && r.left && r.light, 'all the letters, the sliders and the map move the same way', [f0[0], r]);
    const w = await p.evaluate(() => [+$('wtv').value, Math.round(100 + 800 * S.t)]); ok(Math.abs(w[0] - w[1]) <= 1, '   the number beside the slider follows', w); await p.click('[data-film]'); ok(await p.evaluate(() => !S.play && Number.isInteger(S.t * 8) && Math.abs(S.b - snapB(S.t, S.b)) < 1e-9), '   it stops on a whole step', await p.evaluate(() => [S.t, S.b]));
    // it starts from where he stands
    await p.evaluate(() => { S.want = [.5, 0]; setT(.5); }); await p.click('[data-film]'); const g = await film(p, 1500), z = read(g); ok(Math.abs(g[0][0] - .5) < .06 && z.jump < .12, '   and starts from where he stands, without a jump', [g[0], z]); ok(await p.evaluate(() => JSON.stringify(M)) === j, '   and changes no letter');
  })(), (async () => {
    const p = await open({ ...devices['iPhone 13'] }); await p.tap('[data-go=cmp]'); await p.tap('[data-an=way][data-v=d]'); await p.tap('[data-film]'); await p.waitForTimeout(300); const r = await p.evaluate(() => { const s = $('sub'), q = [...document.querySelectorAll('[data-an],[data-film]')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect()); return [document.documentElement.scrollWidth <= innerWidth, s.scrollWidth <= s.clientWidth, q.every(x => x.left >= 0 && x.right <= innerWidth && x.top >= 0 && x.bottom <= innerHeight), !!S.play]; }); ok(r.every(Boolean), 'phone: the four ways fit on the screen', r); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/both-phone.png' });
  })()]);
  console.log('errors', er); await b.close(); process.exit(bad || er.length ? 1 : 0);
})();
