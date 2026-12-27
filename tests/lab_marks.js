// What shows while a letter is edited (spec, chapter 9; his words, 27.12, 10:08: "everything is too big and thick, it should look more like Glyphs, Illustrator, Affinity"): thin marks of one size on the screen, exactly on the shape
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.resolve(__dirname, '../lab/index.html');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message)); process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto(U); await p.waitForTimeout(300);
  const stand = (n, k, q, sel = null, tool = 'move') => p.evaluate(([n, k, q, sel, tool]) => { S.n = n; S.o = 'font'; S.view = 'one'; S.place = 'letter'; S.tool = tool; S.t = (k - 1) / 8; S.b = q; S.want = [S.t, S.b]; S.on = !!sel || tool !== 'move'; S.shp = -1; S.sel = sel && { t: sel[0], i: sel[1] }; go(); }, [n, k, q, sel, tool]);
  const at = (x, y) => p.evaluate(([x, y]) => { const q = new DOMPoint(x, y).matrixTransform(document.querySelector('.bd.on>svg').getScreenCTM()); return [q.x, q.y]; }, [x, y]);

  // ---- the marked curve lies on the ink, also where it is wider than high (ח at 900, balance 100) ----
  const off = await p.evaluate(() => { const o = [], el = document.createElementNS('http://www.w3.org/2000/svg', 'path'), draw = d => { el.setAttribute('d', d); const l = el.getTotalLength(); return Array.from({ length: 41 }, (_, i) => { const q = el.getPointAtLength(l * i / 40); return [q.x, q.y]; }); }; let n_ = 0;
    for (const n in T) for (let k = 1; k <= 10; k++) for (const q of [0, .5, 1]) { const st = T[n], v = val(n, opt('font', n), (k - 1) / 8, q); for (const i in st.arc) { if (!isRound(st, v, +i)) continue; n_++; const [a, u] = dirs(st, v, +i), c = cornerOf(st, v, +i), [x, y] = reach(st, v, +i); // the quarter of an ellipse whose centre is across from the corner
      const far = Math.max(...draw(curveOf(st, v, +i)).map(z => { const s = 1 + ((z[0] - c[0]) * a[0] + (z[1] - c[1]) * a[1]) / x, t = 1 - ((z[0] - c[0]) * u[0] + (z[1] - c[1]) * u[1]) / y; return Math.abs(Math.hypot(s, t) - 1); })); if (far > .02) o.push([n, k, q, i, far]); } } return [n_, o]; });
  ok(off[0] > 200 && !off[1].length, `the marked curve is the curve of the ink, in ${off[0]} corners`, off[1].slice(0, 5));

  // ---- one size on the screen ----
  const sizes = () => p.evaluate(() => { const s = document.querySelector('.bd.on>svg'), z = s.getScreenCTM().a, pts = [...s.querySelectorAll('.pt')].map(e => { const q = e.getBoundingClientRect(); return [q.width + parseFloat(e.getAttribute('stroke-width')) * z, q.x + q.width / 2, q.y + q.height / 2]; }); return { z, w: [...new Set(pts.map(q => q[0].toFixed(1)))], c: pts.map(q => [q[1], q[2]]), line: [...new Set([...s.querySelectorAll('.edge path,.mk')].map(e => getComputedStyle(e).strokeWidth + ' ' + getComputedStyle(e).vectorEffect))] }; });
  await stand('ח', 9, 1, ['p', 0]); const big = await sizes(); await p.setViewportSize({ width: 1440, height: 640 }); await p.waitForTimeout(150); const less = await sizes(); await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(150);
  ok(big.z > less.z * 1.3 && String(big.w) === String(less.w) && big.w.every(x => x <= 8), 'a point is as big on a small letter as on a large one, and never over 8 pixels', [big.z, less.z, big.w, less.w]);
  ok(Math.abs(big.z - Math.round(big.z)) < .01 && Math.abs(less.z - Math.round(less.z)) < .01, 'a cube is a whole number of pixels, so the straight sides are sharp', [big.z, less.z]);
  ok(big.line.length && big.line.every(x => parseFloat(x) <= 2 && x.endsWith('non-scaling-stroke')), 'the lines are one or two pixels', big.line);
  const near = await p.evaluate(c => { const s = document.querySelector('.bd.on>svg'), m = s.getScreenCTM().inverse(), st = T[S.n], v = now(), on = Array.from({ length: st.N }, (_, i) => [X(v, i), Y(v, i)]); return Math.max(...c.map(q => { const a = new DOMPoint(...q).matrixTransform(m); return Math.min(...on.map(o => Math.hypot(o[0] - a.x, o[1] - a.y))) / m.a; })); }, (await sizes()).c);
  ok(near < .75, 'a point stands on its place, less than a pixel away', near);
  ok(await p.evaluate(() => { const g = document.querySelectorAll('.bd.on>svg path[fill="var(--glyph)"]'); return g.length > 0 && [...g].every(e => !e.getAttribute('stroke')); }), 'the ink ends exactly where the points are: what the outline adds is away while he edits');

  // ---- a square on a corner, a circle where a straight line turns into a curve ----
  const kind = await p.evaluate(() => { const m = document.querySelector('.bd.on>svg').getScreenCTM(), z = [...document.querySelectorAll('.bd.on>svg .pt')].map(e => { const q = e.getBoundingClientRect(), a = new DOMPoint(q.x + q.width / 2, q.y + q.height / 2).matrixTransform(m.inverse()); return Math.round(a.x) + ',' + Math.round(a.y) + (+e.getAttribute('rx') ? ' o' : ' x'); }); return [z.length, [...new Set(z)].sort()]; });
  ok(kind[1].includes('0,0 x') && kind[1].includes('11,15 x') && kind[1].includes('0,5 o') && kind[1].includes('1,5 o') && kind[1].includes('2,5 o') && kind[0] === kind[1].length, 'squares on corners, circles where a curve begins, and one mark on each place', kind);

  // ---- the mouse shows what a press will take, before the press ----
  const hov = () => p.evaluate(() => [document.querySelector('#hv')?.children.length || 0, getComputedStyle(document.querySelector('.bd.on>svg')).cursor]), to = async (x, y) => { await p.mouse.move(...await at(x, y)); await p.waitForTimeout(30); return hov(); };
  let h = await to(11, 9); ok(h[0] === 1 && h[1] === 'ew-resize', 'over an upright line: the line, and the cursor of sideways', h); h = await to(4, 0); ok(h[0] === 1 && h[1] === 'ns-resize', 'over a level line: up and down', h); h = await to(11, 15); ok(h[0] === 1 && h[1] === 'move', 'over a point', h);
  h = await to(7, 9); ok(h[0] === 0 && h[1] === 'default', 'inside the ink there is nothing', h); h = await to(7, 2); ok(h[0] === 0, '   also not a line that the ink covers', h);
  const curve = await p.evaluate(() => { const st = T.ח, v = now(), i = Object.keys(st.arc).map(Number).find(i => { const [a, b] = reach(st, v, i); return Math.abs(a - b) > .5; }), c = cornerOf(st, v, i), [p, q] = reach(st, v, i), a = st.arc[i], t = .35; return [i, c[0] - a.i[0] * p * (1 - Math.sin(t)) + a.u[0] * q * (1 - Math.cos(t)), c[1] - a.i[1] * p * (1 - Math.sin(t)) + a.u[1] * q * (1 - Math.cos(t))]; });
  h = await to(curve[1], curve[2]); ok(h[0] === 1 && h[1] === 'pointer', 'over any part of a curve, not only its middle', h); await p.mouse.click(...await at(curve[1], curve[2])); ok(await p.evaluate(i => S.sel?.t === 'c' && S.sel.i === i, curve[0]), '   and a press takes that curve', await p.evaluate(() => S.sel));
  ok(await p.evaluate(() => document.querySelectorAll('.bd.on>svg .pt.on').length) === 2, '   its two ends are full', await p.evaluate(() => document.querySelectorAll('.bd.on>svg .pt.on').length));
  await to(11, 9); await p.mouse.move(5, 5); await p.waitForTimeout(30); ok((await hov())[0] === 0, 'away from the letter it goes');
  await stand('ח', 9, 1); h = await to(11, 9); ok(h[0] === 0 && await p.locator('#boards .pt,#boards .edge').count() === 0, 'at rest the letter is clean, also under the mouse', h);
  await stand('ח', 7, .5, null, 'pen'); h = await to(7, 9); ok(h[1] === 'crosshair', 'the pen has a cross', h);
  ok(!er.length, 'no errors', er); await b.close(); console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
})();
