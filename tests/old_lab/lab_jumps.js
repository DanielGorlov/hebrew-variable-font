// The axes jump along the grid (spec ch. 7): the weight by whole cubes, the balance by half cubes, and the exact middle is always a stop. Alt moves freely, and looking around changes no letter.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path');
const U = 'file://' + path.resolve(__dirname, '../../lab/old/lab-2026-12-24.html'), src = fs.readFileSync(path.join(__dirname, 'lab_axes_mode.js'), 'utf8');
const mk = eval(src.slice(src.indexOf('const mk=') + 9, src.indexOf('// Area of')).trim().replace(/;$/, ''));
const his = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../lab/versions', process.argv[2] || '2026-12-24-het-axes-v8.json'), 'utf8')).ax;
(async () => {
  const b = await chromium.launch(), er = [];
  await Promise.all([['drafts', null], ['his ח', his]].map(async ([name, ax]) => {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(); p.on('pageerror', e => er.push(name + ' ' + e.message)); p.setDefaultTimeout(3000);
    await p.addInitScript(mk(ax ? { 'settings/axes2': ax } : {})); await p.goto(U); await p.click('[data-md=axes]'); await p.waitForTimeout(ax ? 1300 : 300);
    const num = async () => (await p.textContent('#axnum')).replace(/ /g, ''), at = () => p.evaluate(() => { const o = JSON.parse(localStorage.getItem('hebfont-lab-v1-axes')); return [o.t, o.b]; }), S = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax));
    const slide = (id, v) => p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
    const all0 = await S(), ok = /^\d+(\.5)?\|\d+\|\d+(\.5)?$/; // the white on whole cubes, the stems on half cubes
    // every weight: the buttons walk through all the half cubes, there and back, and the numbers are exact
    for (let w = 1; w <= 9; w++) {
      const want = Array.from({ length: 2 * (9 - w) + 1 }, (_, i) => `${10 - w - i / 2}|${w}|${1 + i / 2}`); if (w < 9) assert(want.includes(`${(11 - w) / 2}|${w}|${(11 - w) / 2}`)); await slide('axT', 1000 - 100 * w); await slide('axB', 0); const o = [await num()];
      for (let i = 1; i < want.length; i++) { await p.click('[data-axd="b,1"]'); o.push(await num()); } assert.deepEqual(o, want, name); if (w < 9) { await p.click('[data-axd="b,1"]'); assert.equal(await num(), want.at(-1)); }
      for (let i = want.length - 2; i >= 0; i--) { await p.click('[data-axd="b,-1"]'); assert.equal(await num(), want[i]); }
      const exact = await p.evaluate(t => stopsOf(t).o.map(b => runs(inst(t, b))).flat().every(v => Math.abs(2 * v - Math.round(2 * v)) < .012), (9 - w) / 8); assert(exact, `${name} ${w}`);
    }
    // the sliders, wherever they are dragged, stop only on the grid
    for (let i = 0; i < 40; i++) { await slide('axT', 100 + 25 * (i * 7 % 33)); await slide('axB', i * 13.7 % 100); assert.match(await num(), ok); }
    // a change of weight keeps the balance that was asked for
    await slide('axT', 800); await slide('axB', 57); assert.equal(await num(), '4|2|5'); await slide('axT', 100); await slide('axT', 800); assert.equal(await num(), '4|2|5'); for (let i = 0; i < 3; i++) await p.click('[data-axd="t,-1"]'); for (let i = 0; i < 3; i++) await p.click('[data-axd="t,1"]'); assert.equal(await num(), '4|2|5');
    // from every stop of every weight: a change of weight takes the same from both stems, until one of them is at 1, and the way back ends at the start
    const walk = await p.evaluate(() => {
      const now = () => document.getElementById('axnum').textContent.replace(/ /g, '').split('|').map(Number), bad = []; let n = 0;
      for (let w = 1; w <= 8; w++) for (const q of stopsOf((9 - w) / 8).o) {
        const T = (9 - w) / 8; if (w % 3 && q > 0 && q < 1 && n % 2) { n++; continue; } setAx(T, q); const s = now(), edge = q === 0 || q === 1;
        for (const d of [1, -1]) {
          const k = d > 0 ? w - 1 : 9 - w; let o = s;
          for (let i = 0; i < k; i++) {
            axStep('t', d); const v = now(), a = d * (v[0] - o[0]), c = d * (v[2] - o[2]);
            const same = Math.abs(a - .5) < .02 && Math.abs(c - .5) < .02, side = Math.abs(a - 1) < .02 && v[2] === 1 && o[2] <= 1.5 || Math.abs(c - 1) < .02 && v[0] === 1 && o[0] <= 1.5;
            if (Math.abs(v[1] - o[1] + d) > .02 || !(edge ? side : same || d < 0 && side)) bad.push(s.join('|') + ': ' + o.join('|') + ' > ' + v.join('|')); o = v;
          }
          for (let i = 0; i < k; i++) axStep('t', -d); if (now().join() !== s.join()) bad.push(s.join('|') + ' came back as ' + now().join('|'));
        }
        n++;
      }
      return [n, bad];
    });
    assert(walk[0] > 60); assert.deepEqual(walk[1].slice(0, 6), [], name);
    // a balanced letter stays balanced in every weight, up and down, also through the light end; another balance does not turn into it
    await slide('axT', 900); await slide('axB', 50); for (const [n, from] of [['-1', 9], ['1', 1]]) for (let i = 0; i < 8; i++) { await p.click(`[data-axd="t,${n}"]`); const w = 10 - (n === "1" ? from + i + 1 : from - i - 1), h = (11 - w) / 2; assert.equal(await num(), `${h}|${w}|${h}`); }
    await slide('axT', 100); await slide('axT', 800); assert.equal(await num(), '4.5|2|4.5'); await p.click('[data-axd="b,1"]'); await p.keyboard.press('Escape'); assert.equal(await num(), '4|2|5'); await slide('axT', 100); await slide('axT', 800); assert.equal(await num(), '4|2|5');
    await slide('axB', 50); await p.reload(); await p.waitForTimeout(ax ? 1300 : 300); assert.equal(await num(), '4.5|2|4.5'); await slide('axT', 600); assert.equal(await num(), '3.5|4|3.5'); await slide('axT', 800); await slide('axB', 57);
    // the arrow keys on a slider go half a cube, and with Alt one small step
    await p.focus('#axB'); await p.keyboard.press('ArrowUp'); assert.equal(await num(), '3.5|2|5.5'); await p.keyboard.press('ArrowRight'); assert.equal(await num(), '4|2|5'); await p.keyboard.press('ArrowLeft'); assert.equal(await num(), '3.5|2|5.5'); await p.keyboard.press('ArrowDown');
    await p.keyboard.press('Alt+ArrowUp'); assert.deepEqual(await at(), [.875, .6]); await p.focus('#axT'); await p.keyboard.press('Alt+ArrowUp'); { const [t, q] = await at(); assert.equal(t, .90625); assert(Math.abs(t * (1 - 2 * q) + .175) < .002, 'Alt too leaves the white centred'); } await p.keyboard.press('ArrowDown'); assert.equal((await num()).split('|')[1], '2'); assert.match(await num(), ok);
    await p.keyboard.down('Alt'); await slide('axT', 850); await slide('axB', 55); await p.keyboard.up('Alt'); assert.deepEqual(await at(), [.9375, .55]); assert.equal(await num(), '4.4|1.5|5.1');
    await p.click('[data-axd="b,1"]'); assert.equal((await num()).split('|')[2], '5.5'); await p.click('[data-axd="t,-1"]'); assert.match(await num(), ok); assert.equal((await num()).split('|')[1], '2'); await p.click('[data-axd="b,1"]', { modifiers: ['Alt'] }); assert(!ok.test(await num()));
    // the map, away from the masters: whole cubes, and freely with Alt
    const XY = (t, q) => p.evaluate(([t, q]) => { const m = document.getElementById('axmap'), x = 132 + (1 - 2 * q) * t * 100, y = 36 + (1 - t) * 116, c = m.getScreenCTM(); return [x * c.a + c.e, y * c.d + c.f]; }, [t, q]);
    await p.mouse.click(...await XY(.68, .37)); assert.match(await num(), ok); await p.keyboard.down('Alt'); await p.mouse.click(...await XY(.68, .37)); await p.keyboard.up('Alt'); assert(!ok.test(await num()));
    // the big table has all nine weights, each on the grid, and a press on it goes to that very state
    const cells = await p.$$eval('.axgrid g[data-tb] > text', x => x.map(e => e.textContent.replace(/ /g, ''))); assert.equal(cells.length, 45); for (const v of cells) assert.match(v, ok); assert.deepEqual(await p.$$eval('.axgrid > text', x => x.map(e => e.textContent.replace(/\D/g, ''))), ['900', '800', '700', '600', '500', '400', '300', '200', '100']);
    for (const i of [2, 7, 17, 33]) { await p.evaluate(i => document.querySelectorAll('.axgrid g[data-tb]')[i].dispatchEvent(new MouseEvent('click', { bubbles: true })), i); assert.equal(await num(), cells[i]); assert.equal(await p.$$eval('.axgrid g[data-tb] > rect', (x, i) => x[i].getAttribute('fill') !== 'transparent', i), true); }
    assert.equal(await S(), all0, name + ': looking around changed something');
    // a master added at a stop sits exactly there, also after a reload, and a new weight in its field keeps its balance
    await slide('axT', 800); await slide('axB', 43); assert.equal(await num(), '5|2|4'); const [t, q] = await at(); await p.click('#mAdd'); const m = JSON.parse(await S()).m, id = Object.keys(m).find(k => !m[k].g && m[k].t === t && m[k].b === q); assert(id); assert.equal(await num(), '5|2|4');
    const back = await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax; return JSON.stringify(cleanAx(o).m) === JSON.stringify(o.m); }); assert(back, 'saved places move on load');
    await p.keyboard.press('Escape'); await p.evaluate(() => document.activeElement.blur());
    // where the stems stand on half cubes a new master keeps them
    await slide('axT', 900); await slide('axB', 31); assert.equal(await num(), '6.5|1|3.5'); await p.click('#mAdd'); assert.equal(await num(), '6.5|1|3.5'); await p.keyboard.press('Control+z');
    await slide('axT', 600); await slide('axB', 50); assert.equal(await num(), '3.5|4|3.5'); await p.click('#mAdd'); assert.equal(await num(), '3.5|4|3.5'); assert.match(await p.textContent('#axname'), /^מאסטר, /); await p.keyboard.press('Control+z'); await slide('axT', 800); await slide('axB', 43); assert.equal(await num(), '5|2|4');
    await p.fill('#mT', '750'); await p.keyboard.press('Enter'); await p.waitForTimeout(50); const m2 = JSON.parse(await S()).m[id]; assert.deepEqual([m2.t, m2.b], [.8125, q]); await p.keyboard.press('Escape');
    await p.screenshot({ path: `/tmp/jumps-${ax ? 'his' : 'draft'}.png` }); console.log(name, 'ok'); await c.close();
  }));
  assert.deepEqual(er, []); await b.close();
})().catch(e => { console.log(String(e.stack).slice(0, 900)); process.exit(1); });
