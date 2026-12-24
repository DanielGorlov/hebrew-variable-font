// Options for a letter, side by side: in 700 every option is Danny's own letter, every setting gives a whole letter, and his letters and masters never change.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path');
const U = 'file://' + path.resolve(__dirname, '../../lab/old/lab-2026-12-24.html'), src = fs.readFileSync(path.join(__dirname, 'lab_axes_mode.js'), 'utf8');
const mk = eval(src.slice(src.indexOf('const mk=') + 9, src.indexOf('// Area of')).trim().replace(/;$/, ''));
const ver = n => JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../lab/versions', n), 'utf8')), his = ver('2026-12-24-het-axes-v8.json').ax, base = ver('2026-12-24-v7-axes-base.json');
(async () => {
  const b = await chromium.launch(), er = [];
  const open = async (o, name, store = {}) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => er.push(name + ' ' + e.message)); p.setDefaultTimeout(4000); await p.addInitScript(mk({ 'settings/axes2': his, ...store })); await p.goto(U); await p.waitForTimeout(700); return p; };
  const nums = p => p.$eval('#tBv', e => e.textContent.replace(/ /g, '')), wt = p => p.$eval('#tTv', e => +e.textContent), names = p => p.$$eval('#tCards b', x => x.map(e => e.textContent));
  const saved = p => p.evaluate(() => JSON.stringify([localStorage.getItem('hebfont-lab-v1'), localStorage.getItem('hebfont-lab-v1-outline')])), slide = (p, id, v) => p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
  await Promise.all([
    (async () => { // the shapes
      const p = await open({ viewport: { width: 1440, height: 900 } }, 'shapes');
      const d = await p.evaluate(async l => { // cubes of area between his letter and each option in 700
        const px = async s => { const i = new Image(); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-.5 -.5 12 16" width="360" height="480">${s.replace(/var\([^)]*\)/g, '#000')}</svg>`); await i.decode(); const c = document.createElement('canvas'); c.width = 360; c.height = 480; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 360, 480); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 360, 480).data; };
        const A = await px(ink(l, false)), o = {}; for (const v of TR0()) { const B = await px(trPath(trAt(v, .75, 0))); let n = 0; for (let i = 0; i < A.length; i += 4) n += Math.abs(A[i] - B[i]) > 128; o[v.n] = n / 900; } return o;
      }, base.find(l => l.n === 'מ'));
      for (const k in d) k.includes('עמוק') ? assert(d[k] > 1.5 && d[k] < 2.5, k + d[k]) : assert(d[k] < .05, k + ' ' + d[k]);
      // every setting, in every place on the axes: nothing thinner than a cube, no line crosses another, and the slot and the foot make up the white
      const bad = await p.evaluate(() => { const bad = []; let n = 0;
        for (let s = 1; s <= 7; s += .5) for (let f = 200; f <= 700; f += 100) for (const h of [1, 2]) for (const d of [0, 1]) for (const ci of [0, .5, 2, 3]) for (const co of [0, 1.5, 3]) for (const ca of [0, 1]) { if (!co && ca) continue; const v = trFull({ i: 'x', n: 'x', s, f, h, d, c: 0, ci, co, ca });
          for (const [t, q] of [[0, 0], [.125, .5], [.25, 0], [.375, 1], [.5, .3], [.625, .62], [.75, 1], [.8, .1], [.875, .9], [.94, .4], [1, .37], [1, 1]]) { n++; const p = trAt(v, t, q), a = p[22], x = p[14], slot = p[8] - a, foot = x - p[8], ro = p[4] - p[6];
            if (a < 1 - 1e-6 || 11 - x < 1 - 1e-6 || slot < 1 - 1e-6 || foot < -1e-6 || p[11] > 15 - Math.min(1, h) + 1e-6 || p[13] < p[15] - .01 || p[10] < p[8] - 1e-6 || p[20] > p[18] + 1e-6 || p[17] > p[15] + 1e-6 || ro > 11 - p[8] + 1e-6 || ro < -1e-6 || trThin(p) < .1) bad.push(JSON.stringify([v, t, q, p])); } }
        return [n, bad.length, bad.slice(0, 2)]; });
      assert(bad[0] > 1e4); assert.equal(bad[1], 0, bad[2].join('\n'));
    })(),
    (async () => { // the screen
      const p = await open({ viewport: { width: 1440, height: 900 } }, 'desktop'), S0 = await saved(p); await p.click('[data-md=trial]'); assert.equal(await p.isVisible('#stage'), false); assert.equal(await p.isVisible('#big'), false);
      assert.deepEqual(await names(p), ['1', '1+2', '1+2 עמוק', '2', '3']); assert.equal((await p.$$('#tAll .c')).length, 54); assert.equal((await p.$$('#tBal .c')).length, 20);
      // the weight goes by cubes and leaves the white centred; the balance goes by half cubes; there and back is the same place
      await slide(p, 'tT', 600); await slide(p, 'tB', 30); assert.equal(await nums(p), '4.5|4|2.5'); const up = []; for (let i = 0; i < 3; i++) { await p.click('[data-tm="t,1"]'); up.push(await nums(p)); } assert.deepEqual(up, ['5|3|3', '5.5|2|3.5', '6|1|4']);
      for (let i = 0; i < 3; i++) await p.click('[data-tm="t,-1"]'); assert.equal(await nums(p), '4.5|4|2.5'); await p.click('[data-tm="b,1"]'); assert.equal(await nums(p), '4|4|3'); await p.focus('#tB'); await p.keyboard.press('ArrowDown'); assert.equal(await nums(p), '4.5|4|2.5');
      await p.click('#tAll .hd[data-tw="0"]'); assert.equal(await wt(p), 100); assert(await p.$eval('#tB', e => e.disabled)); await p.click('#tBal .c >> nth=2'); assert.equal(await wt(p) + ' ' + await nums(p), '900 5|1|5');
      // a key of the editor does nothing behind this screen
      await p.click('#tAllH'); for (const k of ['Delete', 'ArrowLeft', ' ', 'Control+z', 'Control+d']) await p.keyboard.press(k); assert.equal(await saved(p), S0); assert.deepEqual(await p.evaluate(() => window.__w), [], 'only looking writes nothing');
      // a setting changes only the marked option, and can be taken back
      const pics = () => p.$$eval('#tCards svg', x => x.map(e => e.innerHTML)); await p.click('#tAll .hd[data-tw="0"]'); await p.click('#tCards [data-tv="2"]'); const a = await pics(); assert(!await p.isVisible('#tBack')); assert(await p.$eval('#tF', e => e.disabled));
      await slide(p, 'tS', 2); await p.click('[data-tk="h,2"]'); const c = await pics(); assert.deepEqual(a.map((x, i) => x !== c[i]), [false, false, false, true, false]); await p.click('#tBack'); assert.deepEqual(await pics(), a);
      // a copy, its own settings, and removing
      await p.click('#tDup'); await slide(p, 'tCo', 3); assert.deepEqual(await names(p), ['1', '1+2', '1+2 עמוק', '2', '2 ב', '3']); assert.notEqual((await pics())[4], (await pics())[3]); await p.waitForTimeout(700);
      assert.deepEqual(await p.evaluate(() => [...new Set(window.__w)]), ['settings/trial']); assert.equal(await saved(p), S0);
      await p.reload(); await p.waitForTimeout(700); assert.deepEqual(await names(p), ['1', '1+2', '1+2 עמוק', '2', '2 ב', '3'], 'after a reload'); assert.equal(await p.$eval('.tcard.on b', e => e.textContent), '2 ב');
      await p.click('#tDel'); await p.click('#tCards [data-tv="3"]'); await p.click('#tDel'); assert.deepEqual(await names(p), ['1', '1+2', '1+2 עמוק', '2']); await p.click('#tReset'); assert.equal((await names(p)).length, 5);
      for (let i = 0; i < 3; i++) await p.click('#tDup'); assert.equal((await names(p)).length, 8); assert(await p.$eval('#tDup', e => e.disabled)); assert.equal(new Set(await names(p)).size, 8);
      // the two lower right corners, each by itself: the outer one, only in the light weights or in all, and the inner one
      await p.click('#tCards [data-tv="1"]'); const at = async w => { await p.click(`#tAll .hd[data-tw="${w}"]`); return (await pics())[0]; }, w1 = await at(0), w7 = await at(.75); assert(!await p.isVisible('#tCa')); assert(!await p.isVisible('#tThin'));
      await slide(p, 'tCo', 2); assert.notEqual(await at(0), w1); assert.match(await p.textContent('#tThin'), /משקל 100: 1\.\d/); assert.equal(await at(.75), w7); await p.click('[data-tk="ca,1"]'); assert.notEqual(await at(.75), w7); const both = await at(0); await slide(p, 'tCi', 0); assert.notEqual(await at(0), both);
      await p.click('#tBack'); assert.equal(await at(0), w1); assert.equal(await at(.75), w7);
      // the outline is the lab's own, and what is seen in the slot follows it
      await p.click('#tCards [data-tv="2"]'); assert.match(await p.textContent('.tcard.on .now'), /חריץ 1, רואים 0\.6/); await p.click('#tPanel [data-ol="0"]'); assert.equal(await p.textContent('.tcard.on .now'), 'חריץ 1'); await p.click('#tPanel [data-ol="1"]');
      // back to the other two screens
      await p.click('[data-md=axes]'); assert(await p.isVisible('#axmap')); assert(!await p.isVisible('#trial')); await p.click('[data-md=trial]'); await p.click('[data-md=letters]'); assert(await p.isVisible('#canvas')); assert(await p.isVisible('#undo'));
      const A = JSON.parse(S0)[0], B = JSON.parse(await saved(p))[0]; for (const k of ['letters', 'gl']) assert.deepEqual(JSON.parse(B)[k], JSON.parse(A)[k]); assert.deepEqual(JSON.parse(B).ax.m, JSON.parse(A).ax.m);
    })(),
    (async () => { // what another device chose arrives, and a broken document does not
      const l = [{ i: 'c1', n: 'שלי', s: 2.5, f: 300, h: 2, d: 1, c: 2 }], p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, 'phone', { 'settings/trial': { v: 1, at: 5, l } }); await p.click('[data-md=trial]'); assert.deepEqual(await names(p), ['שלי']); assert(!await p.isVisible('#tDel'));
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('trial').scrollWidth <= innerWidth)); await p.click('#tReset'); assert.equal((await names(p)).length, 6);
      for (const x of [null, {}, { at: 1, l: [] }, { at: 1, l: [{ ...l[0], s: 9 }] }, { at: 1, l: [l[0], l[0]] }, { at: 1, l: [{ ...l[0], i: '"><' }] }, { at: 1, l: [{ ...l[0], c: '1' }] }, { at: 1, l: [{ ...l[0], co: 4 }] }, { at: 1, l: [{ ...l[0], ci: '1' }] }, { at: 1, l: [{ ...l[0], ca: 2 }] }]) assert.equal(await p.evaluate(x => cleanTR(x), x), null, JSON.stringify(x));
      // the setting from before the corners were apart is read as it looked then, and goes back to such a page in its own words
      assert.deepEqual(await p.evaluate(l => [0, 1, 2].map(c => { const v = cleanTR({ at: 1, l: [{ ...l, c }] }).l[0]; return [v.ci, v.co, v.ca, v.c]; }), l[0]), [[2, 0, 0, 0], [0, 0, 0, 1], [2, 3, 0, 2]]);
    })(),
  ]);
  await b.close(); assert.deepEqual(er, []); console.log('lab_trial ok');
})().catch(e => { console.error(String(e.stack).slice(0, 1500)); process.exit(1); });
