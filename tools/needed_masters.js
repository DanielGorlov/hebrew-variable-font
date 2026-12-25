// Which masters of a letter does the font need? Each is taken out on a copy, and all the states are compared with today's.
// Usage, from the root of the repository: node tools/needed_masters.js מ
const { chromium } = require('playwright'), path = require('path'), n = process.argv[2] || 'מ';
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(n => {
    const o = DATA[n].o[0], L0 = o.L, st = T[n], P = 16, c = new OffscreenCanvas(12 * P, 16 * P), g = c.getContext('2d', { willReadFrequently: true });
    const px = v => { g.setTransform(P, 0, 0, P, P / 2, P / 2); g.clearRect(-1, -1, 14, 18); paths(st, v).forEach((d, i) => { g.globalCompositeOperation = st.white[i] ? 'destination-out' : 'source-over'; g.fill(new Path2D(d)); }); const d = g.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(d.length / 4); for (let i = 0; i < a.length; i++) a[i] = d[4 * i + 3] > 127 ? 1 : 0; return a; };
    // the stops of the lab: every weight, the balance by half cubes. And between them, for the font itself
    const stops = [], between = []; for (let k = 1; k <= 10; k++) { const m = Math.min(8, k - 1) * 2; for (let i = 0; i <= m; i++) stops.push([(k - 1) / 8, m ? i / m : 0]); } for (let k = 1; k < 9; k++) for (let i = 0; i <= 8; i++) between.push([(k - .5) / 8, i / 8]);
    const all = [...stops, ...between], base = all.map(([t, q]) => px(val(n, o, t, q)));
    const far = L => { let worst = [0], cnt = 0, where = []; all.forEach(([t, q], i) => { const a = px(shape(st, L, t, q)); let d = 0; for (let j = 0; j < a.length; j++) if (a[j] !== base[i][j]) d++; d /= P * P; if (d > .06) { cnt++; where.push([Math.round(100 * (1 + 8 * t)), Math.round(100 * q), +d.toFixed(2)]); } if (d > worst[0]) worst = [+d.toFixed(2), Math.round(100 * (1 + 8 * t)), Math.round(100 * q)]; }); return { worst, cnt, where }; };
    const cp = L => JSON.parse(JSON.stringify(L)), out = [], drop = (L, k, b) => { const M = cp(L); M[k] = M[k].filter(s => s.b !== b); if (!M[k].length) delete M[k]; return M; }, ids = []; for (const k in L0) for (const s of L0[k]) ids.push([k, s.b]);
    for (const [k, b] of ids) { const f = far(drop(L0, k, b)); out.push([k + '00', Math.round(b * 100), numsOf(n, L0[k].find(s => s.b === b).v)?.map(r1).join('|'), f.worst, f.cnt, f.where.slice(0, 6)]); }
    // taking out one after another, as long as nothing changes at all. Middle weights first
    let L = cp(L0); const gone = []; for (const [k, b] of [...ids].sort((x, y) => Math.abs(x[0] - 5) - Math.abs(y[0] - 5) || Math.abs(x[1] - .5) - Math.abs(y[1] - .5))) { const M = drop(L, k, b); if (Object.keys(M).length && !far(M).cnt) { L = M; gone.push([k + '00', Math.round(b * 100)]); } }
    const whole = Object.keys(L0).map(k => { const M = cp(L0); delete M[k]; return [k + '00', far(M).worst, far(M).cnt]; });
    // and whole weights after them, the same way
    const goneW = []; for (const k of Object.keys(L).sort((x, y) => Math.abs(x - 5) - Math.abs(y - 5))) { const M = cp(L); delete M[k]; if (!far(M).cnt) { L = M; goneW.push(k + '00'); } }
    const total = far(L), nine = {}; for (const k in L0) { const M = cp(L); delete M[k]; if (L[k]) nine[k + '00'] = far(M).where.filter(w => w[0] % 100 === 0).slice(0, 12); }
    return { goneW, total, nine, states: all.length, out, gone, left: Object.keys(L).map(k => [k + '00', L[k].map(s => Math.round(s.b * 100))]), whole };
  }, n);
  console.log(n, 'states', r.states); for (const x of r.out) console.log(JSON.stringify(x)); console.log('can all go together:', JSON.stringify(r.gone)); console.log('then whole weights:', JSON.stringify(r.goneW), 'and what changed in all:', JSON.stringify(r.total)); for (const k in r.nine) console.log('  without all of', k, JSON.stringify(r.nine[k])); console.log('left:', JSON.stringify(r.left)); console.log('a whole weight taken out:'); for (const x of r.whole) console.log(JSON.stringify(x)); await b.close();
})();
