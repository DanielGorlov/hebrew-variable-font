// The letter from the formulas alone (lab/src/formula.js): ח מ ם ס come out as they are in the font, in every state, and the axes never contradict each other
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.resolve(__dirname, '../lab/index.html');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto(U); await p.waitForTimeout(300);

  // ---- the same as the font ----
  const same = await p.evaluate(() => { let n_ = 0; const off = []; for (const n of FORMULA.letters) for (let k = 1; k <= 10; k++) for (let i = 0; i <= 16; i++) { const a = { W: 11, k, p: i / 16, d: 0, R: 2 }, s = FORMULA.state(n, a); if (s.stop.p) continue; n_++; const e = FORMULA.off(n, a); if (e > .1) off.push([n, k, i / 16, e]); } return [n_, off]; });
  ok(same[0] > 300 && !same[1].length, `${same[0]} states come out of the formulas as they are in the font`, same[1].slice(0, 8));

  // ---- the numbers he approved ----
  // the way is even (26.12, 17:50): at every step of weight the space of ם and ס loses one cube across and one down, so it is always 3 higher than wide. From 800 to 900 only the width closes
  const even = await p.evaluate(() => [FORMULA.FOOT.join(), MT.foot.join(), ['ם', 'ס'].map(n => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const o = FORMULA.shape(n, { W: 11, k, p: .5, d: 0, R: 2 }); return o.x - o.l + 'x' + (o.end - o.top); }).join(' '))]);
  ok(even[0] === '1,2,3,4,5,6,7,8,8,8' && even[1] === even[0] && even[2].every(x => x === '9x12 8x11 7x10 6x9 5x8 4x7 3x6 2x5 1x5'), 'one cube across and one down at every step', even);
  // the lower left corner of ס: a sharp corner that would leave less than a cube to the round outside is 2, and so is the one beside it. On the way between two half cubes of balance no corner appears at once
  const corner = await p.evaluate(() => { const thin = [], cross = [], leap = []; let round = []; for (let k = 1; k <= 9; k++) for (let W = 8; W <= 14; W++) for (let i = 0; i <= 2 * (W - 3); i++) for (let d = -8; d <= 4; d++) { const a = { W, k, p: i / (2 * (W - 3)), d, R: 2 }, o = FORMULA.shape('ס', a), s = o.x - o.l; if (o.ll + o.lr > s + .01) cross.push([W, k, a.p, d]); if (s > 1 && !o.ll && o.l < 3 && o.f < 3 && 3 - Math.hypot(3 - o.l, 3 - o.f) < .99) thin.push([W, k, a.p, d]); if (W === 11 && !d && o.ll) round.push(k + '00 ' + o.l + ': ' + o.ll + '+' + o.lr); }
    for (const n of FORMULA.letters) for (let k = 1; k <= 9; k++) { let was = null; for (let x = 0; x <= 1 + 1e-9; x += 1 / 400) { const o = FORMULA.shape(n, { W: 11, k, p: Math.min(1, x), d: 0, R: 2 }, true); if (was) for (const q of ['up', 'lr', 'll', 'rx', 'ry', 'l', 'x']) if (Math.abs(o[q] - was[q]) > .2) leap.push([n, k, +x.toFixed(3), q]); was = o; } } return [thin, cross, [...new Set(round)], leap]; });
  ok(!corner[0].length && !corner[1].length && corner[2].join() === '100 1: 2+2,200 1: 2+2', 'the join of ס is never under one cube, and its two lower rounds never cross. In the font they are 2 and 2 at 100, and at 200 where the left stem is one cube', [corner[0].slice(0, 4), corner[1].slice(0, 4), corner[2]]); ok(!corner[3].length, 'the balance flows, no corner appears at once', corner[3].slice(0, 6));
  const sp = W => p.evaluate(W => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => FORMULA.state('ח', { W, k, p: .5, d: 0, R: 2 }).s).join(' '), W);
  ok(await sp(11) === '9 8 7 6 5 4 3 2 1' && await sp(14) === '12 11 9 8 7 5 4 2 1' && await sp(9) === '7 6 6 5 4 3 3 2 1', 'the space in the three widths, by the weight', [await sp(11), await sp(14), await sp(9)]);

  // ---- one owner for every line: an axis moves its own line and leaves the others ----
  const own = await p.evaluate(() => { const o = [], S0 = { W: 11, k: 6, p: .5, d: 0, R: 2 }, at = a => { const s = FORMULA.state('מ', a); return { l: s.l, r: s.r, s: s.s, f: s.f, R: s.R, W: s.W }; }, diff = a => { const x = at(S0), y = at({ ...S0, ...a }); return Object.keys(x).filter(k => x[k] !== y[k]).join(''); }; return { p: diff({ p: .75 }), d: diff({ d: 2 }), R: diff({ R: 3 }), k: diff({ k: 7 }), W: diff({ W: 13 }) }; });
  ok(own.p === 'lr' && own.d === 'f' && own.R === 'R', 'balance moves the stems only, a sub-axis moves its own line only', own); ok(/f/.test(own.k) && !/R|W/.test(own.k) && !/f|R/.test(own.W), 'weight moves the space, the stems and the foot. Width does not touch the foot', own);
  // the roof goes from 1 to 9 (spec, chapter 7). Up to 4 it leaves the foot alone, above that it takes it down where no space would be left between them
  const roof = await p.evaluate(() => { const o = {}; for (let R = 1; R <= 11; R++) for (const n of ['מ', 'ם', 'ס']) for (let k = 1; k <= 9; k++) for (let i = 0; i <= 16; i++) { const s = FORMULA.state(n, { W: 11, k, p: i / 16, d: 0, R }); if (s.f !== s.f0) o[s.R] = 1; } return [FORMULA.LIM.R.join(), Object.keys(o).join()]; });
  ok(roof[0] === '1,9' && roof[1] === '5,6,7,8,9', 'the roof goes from 1 to 9, and touches the foot only from 5', roof);
  // the left side of ס is its shoulder (down to R + 3) and its lower round (from 15 - bl): with a thicker roof they would cross
  const left = await p.evaluate(() => { const o = FORMULA.shape('ס', { W: 11, k: 1, p: .5, d: 0, R: 99 }); return [o.R + 3, 15 - o.bl]; }); ok(left[0] === left[1], 'at the thickest roof the shoulder of ס ends just where its lower round begins', left);
  // the order he moves them in does not matter, and coming back is coming back
  const back = await p.evaluate(() => { const a = { W: 11, k: 5, p: .5, d: 0, R: 2 }, f = x => JSON.stringify(FORMULA.shape('ס', x)), one = f({ ...a, d: 2, k: 7 }), two = f({ ...a, k: 7, d: 2 }); return one === two && f({ ...a, d: 0 }) === f(a) && FORMULA.state('ס', { ...a, d: 2, k: 7 }).f === 9; });
  ok(back, 'a shift stays when the weight moves, whatever the order');

  // ---- every state in every width is whole: no torn letter, no thin neck ----
  const torn = await p.evaluate(() => { const Z = 8, o = []; let seen = 0; const c = document.createElement('canvas'); c.width = 15 * Z; c.height = 16 * Z; const g = c.getContext('2d', { willReadFrequently: true });
    for (const n of FORMULA.letters) for (const W of [8, 9, 11, 14]) for (let k = 1; k <= 10; k += 1) for (const q of [0, .25, .5, .8125, 1]) for (const d of [-9, -3, 0, 3, 9]) for (const R of [1, 3, 6, 9]) { const a = { W, k, p: q, d, R }, s = FORMULA.state(n, a); if (n === 'ח' && d) continue; seen++; if (s.l < 1 || s.r < 1 || s.s < 1 || s.f < 1) { o.push([n, W, k, q, d, R, 'less than a cube']); continue; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.setTransform(Z, 0, 0, Z, 2, 2); FORMULA.paths(FORMULA.shape(n, a)).forEach((q, i) => { g.globalCompositeOperation = i ? 'destination-out' : 'source-over'; g.fill(new Path2D(q)); });
      const im = g.getImageData(0, 0, c.width, c.height).data, w = c.width, on = i => im[4 * i + 3] > 128, m = new Uint8Array(w * c.height); let parts = 0; for (let i = 0; i < m.length; i++) if (on(i) && !m[i]) { let size = 0; const st = [i]; m[i] = 1; while (st.length) { const j = st.pop(); size++; for (const e of [j - 1, j + 1, j - w, j + w]) if (on(e) && !m[e]) { m[e] = 1; st.push(e); } } if (size > 6) parts++; } if (parts !== 1) o.push([n, W, k, q, d, R, parts + ' pieces']); }
    return [seen, o]; });
  ok(torn[0] > 5000 && !torn[1].length, `${torn[0]} states, far ends too: always one piece, never less than a cube`, [torn[1].length, torn[1].slice(0, 8)]);

  // ---- between the whole weights it flows ----
  const flow = await p.evaluate(() => { const o = []; for (const n of FORMULA.letters) for (const q of [0, .5, .9375]) for (const [ax, from, to] of [['k', 1, 10], ['W', 8, 14]]) { let was = null, big = 0; for (let x = from; x <= to + 1e-9; x += .05) { const e = FORMULA.ink(FORMULA.shape(n, { W: 11, k: 6, p: q, d: 0, R: 2, [ax]: x }, true)); if (was !== null) big = Math.max(big, Math.abs(e - was)); was = e; } if (big > 2) o.push([n, q, ax, big]); } return o; });
  ok(!flow.length, 'between two weights, and between two widths, nothing jumps', flow);
  const inks = await p.evaluate(() => FORMULA.letters.map(n => { const v = val(n, opt('font', n), .75, 0), z = 20, c = document.createElement('canvas'); c.width = 11 * z; c.height = 15 * z; const g = c.getContext('2d'); g.scale(z, z); g.fillStyle = '#000'; paths(T[n], v).forEach((d, i) => { if (d) { g.globalCompositeOperation = T[n].white[i] ? 'destination-out' : 'source-over'; g.fill(new Path2D(d), 'evenodd'); } }); const im = g.getImageData(0, 0, c.width, c.height).data; let on = 0; for (let i = 3; i < im.length; i += 4) on += im[i] / 255; return [n, 100 * on / (c.width * c.height), FORMULA.ink(FORMULA.shape(n, { W: 11, k: 7, p: 0, d: 0, R: 2 }))]; }));
  ok(inks.every(([, a, c]) => Math.abs(a - c) < .5), 'the share of ink is what is really black', inks);
  ok(!er.length, 'no errors', er); await b.close(); console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
})();
