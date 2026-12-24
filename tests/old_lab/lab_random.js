// Random edits of every kind on random masters: nothing may throw, all masters keep the same points,
// lines stay straight and take turns, and undo returns to the start.
const { chromium } = require('playwright');
// Usage: node tests/lab_random.js <seed> [solo] [cubes]   solo: points move alone, so slanted lines are allowed. cubes: with a master at every cube
const seed = +process.argv[2] || 11, solo = process.argv.includes('solo'), cubes = process.argv.includes('cubes');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const er = [];
  p.on('pageerror', e => er.push('PAGE ' + e.message));
  p.setDefaultTimeout(1500);
  await p.goto('file://'+require('path').resolve(__dirname,'../../lab/old/lab-2026-12-24.html'));
  await p.click('[data-md=axes]');
  await p.waitForTimeout(300);
  await p.click(`.solo [data-so="${solo ? 1 : 0}"]`);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax);
  const s0 = await S(); if (cubes) await p.click('[data-mg="1"]'); // undo goes back past the switch too
  const log = {}, T = Date.now();
  let r = seed;
  const R = n => (r = (r * 16807) % 2147483647) % n;
  const ops = ['pick', 'pick', 'key', 'key', 'key', 'drag', 'split', 'round', 'drop', 'arc', 'arc', 'add', 'del', 'go', 'map', 'pen', 'pen', 'pen', 'rnd', 'rnd', 'bk', 'bk', 'turn', 'box', 'box', 'xs', 'xs', 'free'];
  const vis = async q => {
    const v = [];
    for (const x of await p.$$(q)) if (await x.isVisible()) v.push(x);
    return v.length ? v[R(v.length)] : null;
  };
  const ctm = () => p.evaluate(() => { const c = document.getElementById('canvas').getScreenCTM(); return [c.a, c.e, c.d, c.f]; });
  const isLive = () => p.$('.app.livev');
  let i = 0;
  for (; i < 200 && Date.now() - T < 38000; i++) {
    const o = ops[R(ops.length)];
    log[o] = (log[o] || 0) + 1;
    try {
      const m = await ctm(), at = (x, y) => [x * m[0] + m[1], y * m[2] + m[3]];
      const a = await S(), mm = Object.values(a.m)[R(Object.keys(a.m).length)], me = R(3) && a.x.length ? mm.x[R(a.x.length)] : mm.c, n = me.length / 2;
      const node = () => { const j = R(n); return at(me[2 * j], me[2 * j + 1]); };
      if (o === 'pick') await p.mouse.click(...node());
      else if (o === 'key') await p.keyboard.press((R(4) === 0 ? 'Alt+' : '') + ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'][R(4)]);
      else if (o === 'drag' || o === 'rnd') {
        await p.keyboard.press(o === 'rnd' ? 'KeyC' : 'KeyV');
        const g = node();
        await p.mouse.move(...g); await p.mouse.down();
        await p.mouse.move(g[0] + R(240) - 120, g[1] + R(240) - 120, { steps: 3 }); await p.mouse.up();
        await p.keyboard.press('KeyV');
      } else if (o === 'pen') {
        await p.keyboard.press('KeyP');
        await p.mouse.click(...node());
        for (let z = 0; z < 1 + R(3); z++) await p.mouse.click(...at(R(14) - 1, R(16)));
        await p.mouse.click(...node());
        await p.keyboard.press('Escape'); await p.keyboard.press('KeyV');
      } else if (o === 'box') {
        await p.keyboard.press('KeyM'); const x = R(12), y = R(13);
        await p.mouse.move(...at(x, y)); await p.mouse.down(); await p.mouse.move(...at(x + 1 + R(4), y + 1 + R(5)), { steps: 3 }); await p.mouse.up(); await p.keyboard.press('KeyV');
      } else if (o === 'free') {
        await p.keyboard.press('KeyP'); const x = R(11), y = R(12);
        for (const [a, b] of [[0, 0], [2 + R(2), 0], [2 + R(2), 3], [0, 0]]) await p.mouse.click(...at(x + a, y + b));
        await p.keyboard.press('Escape'); await p.keyboard.press('KeyV');
      } else if (o === 'xs') { const e = await vis(['[data-sh]', '[data-xa=hide]', '[data-xa=show]', '[data-xa=flip]', '[data-xa=dropx]', '[data-xa=parts]', '[data-wd]'][R(7)]); if (e) await e.click();
      } else if (o === 'turn') await p.keyboard.press('KeyF');
      else if (o === 'bk') await p.keyboard.press('Delete');
      else if (o === 'arc') { const e = (await isLive()) ? null : await vis('[data-ar]'); if (e) await e.click(); }
      else if (o === 'split' || o === 'round' || o === 'drop') { const e = await vis(`[data-xa=${o}]`); if (e) await e.click(); }
      else if (o === 'add') { const e = await vis('#mAdd'); if (e) await e.click(); }
      else if (o === 'del') { if (R(3) === 0) { const e = await vis('#mDel'); if (e) await e.click(); } }
      else if (o === 'go') { const e = await vis('#glyphs [data-m]'); if (e) await e.click(); }
      else if (o === 'map') {
        const q = await p.$eval('#axmap', e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width / 264]; });
        await p.click(`[data-mm="${R(2)}"]`);
        await p.mouse.move(q[0] + (60 + R(150)) * q[2], q[1] + (30 + R(120)) * q[2]); await p.mouse.down();
        await p.mouse.move(q[0] + (60 + R(150)) * q[2], q[1] + (30 + R(120)) * q[2], { steps: 3 }); await p.mouse.up();
      }
    } catch (e) { er.push(o + ': ' + String(e.message).slice(0, 160)); }
    const a = await S(), size = c => Math.abs(c.reduce((s, _, j) => j % 2 ? s : s + c[j] * c[(j + 3) % c.length] - c[(j + 2) % c.length] * c[j + 1], 0)) > 1e-6;
    // The main outline and every extra shape keep the same rules; the ink starts at 0
    const sets = [[a.k, l => l.c, 'main'], ...a.x.map((s, j) => [s.k, l => l.x[j], 'shape ' + j])];
    for (const [k, l] of Object.entries(a.m)) {
      const xs = [l.c, ...l.x].filter((c, j) => (!j || a.x[j - 1].q === 'ink') && size(c)).flatMap(c => c.filter((_, j) => j % 2 === 0));
      if (xs.length && Math.min(...xs) !== 0 || l.x.length !== a.x.length) er.push(`start ${k} after ${o} ${i}`);
    }
    for (const [K, get, name] of sets) {
      const n = K.length;
      for (const [k, l] of Object.entries(a.m)) {
        const c = get(l), ys = c.filter((_, j) => j % 2);
        if (c.length !== 2 * n || !c.every(Number.isFinite) || Math.min(...ys) < 0 || Math.max(...ys) > 15) er.push(`bad ${name} ${k} after ${o} ${i} ${c.join(",")} | ${K.join(" ")}`);
        K.forEach((t, j) => {
          const h = (j + n - 1) % n, ax = t === 'v' ? 0 : 1;
          if (!solo && t.length === 1 && Math.abs(c[2 * j + ax] - c[2 * h + ax]) > 1e-6) er.push(`slanted ${name} ${k} ${j} after ${o} ${i} ${K.join(' ')}`);
        });
      }
      K.forEach((t, j) => {
        const q = K[(j + n - 1) % n], w = K[(j + 1) % n];
        if (t.length > 1 ? q !== (t[0] === 'H' ? 'h' : 'v') || w !== (t[0] === 'H' ? 'v' : 'h') : q === t) er.push(`order ${name} ${j} after ${o} ${i} ${K.join(' ')}`);
      });
    }
    if (er.length > 3) break;
  }
  const u = await p.evaluate(() => { let n = 0; const e = document.getElementById('undo'); while (!e.disabled && n++ < 400) e.click(); return n; });
  const z = await S(); z.at = s0.at;
  console.log(seed, 'steps', i, 'undos', u, 'back to start', JSON.stringify(z) === JSON.stringify(s0), JSON.stringify(log));
  console.log(er.slice(0, 4));
  await b.close();
  process.exit(er.length ? 1 : 0);
})();
