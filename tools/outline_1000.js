// A proposal of 25.12, 11:59: at 900 מ has only its slit, and at 1000 its lower right corner is round as well. Under it the two rules side by side in ח מ ס ם, the balances, and a word.
// ס and ם have no 900 yet, so theirs is drawn here: a space one cube wide down to row 7. Usage, from the root of the repository: node tools/outline_1000.js now.json with-slit-900.json out.png (the balance is 25)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), [A, Z] = process.argv.slice(2, 4).map(f => JSON.parse(fs.readFileSync(f)));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const d = await p.evaluate(([A, Z]) => { const Q = .25, h = 15.4, svg = (n, v, x = '') => `<svg viewBox="-.2 -.2 ${M[n].w + .4} ${h}" style="--w:${M[n].w + .4}">${ink(n, v)}${x}</svg>`, at = (n, k, q = Q) => { const t = (k - 1) / 8; return val(n, opt('font', n), t, snapB(t, bFor(q, Math.min(1, t)))); };
    for (const n in A) { M[n] = A[n]; tie(n); } const before = [7, 8, 9, 10].map(k => svg('מ', at('מ', k)));
    const old = Z['מ'].o.find(o => o.i === 'font').L[9], L = opt('font', 'מ').L; L[9] = JSON.parse(JSON.stringify(old)); tie('מ');
    // the round corner: as wide as the right stem, 4 at most (the big round of the shared table). Points 7 and 8 are the two ends of that corner, 9 is the inner side of the stem
    const round = v => { const w = v.slice(), r = Math.min(4, 11 - v[18]); w[15] = 15 - r; w[16] = 11 - r; return w; }, mem = (k, q) => k === 10 ? round(at('מ', 10, q)) : at('מ', k, q);
    const win = '<rect class="w" x="7.1" y="2.1" width=".8" height="4.8"/>', solid = n => at(n, 10), four = k => [['ח', svg('ח', at('ח', k))], ['מ', svg('מ', mem(k))], ['ס', svg('ס', solid('ס'), k === 9 ? win : '')], ['ם', svg('ם', solid('ם'), k === 9 ? win : '')]];
    const word = k => [...'מחסום'].map(c => { const f = four(k).find(x => x[0] === c); return f ? f[1] : svg(c, at(c, k)); });
    return { before, after: [7, 8, 9, 10].map(k => svg('מ', mem(k))), four: { 900: four(9), 1000: four(10) }, bal: [0, .25, .5, .75, 1].map(q => svg('מ', mem(10, q))), word: { 900: word(9), 1000: word(10) } }; }, [A, Z]);
  const row = (t, a) => `<b>${t}</b>${a.map(s => `<div>${s}</div>`).join('')}`, heads = a => `<i></i>${a.map(k => `<span>${k}</span>`).join('')}`;
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}html,body{height:auto!important;overflow:visible!important}body{direction:rtl;font:22px/1.4 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:980px;padding:30px 34px}svg{display:block;width:100%}svg g,svg path{fill:#161616;stroke:#161616;stroke-width:.2}.w{fill:#fff}
    .g{display:grid;grid-template-columns:90px repeat(4,1fr);gap:18px 44px;align-items:center;text-align:center}.g.five{grid-template-columns:90px repeat(5,1fr);gap:18px 32px}.g span{color:#555}.g b{text-align:right}h2{text-align:right;font-size:28px;margin:44px 0 18px}h2:first-of-type{margin-top:0}
    .t{display:flex;align-items:center;gap:34px;margin-bottom:22px}.t b{width:56px}.s{display:flex;gap:calc(var(--h)*.075)}.s svg{height:var(--h);width:calc(var(--h)*var(--w)/15.4)}</style><main>
    <h2>מ, לפני ואחרי</h2><div class="g">${heads([700, 800, 900, 1000])}${row('לפני', d.before)}${row('אחרי', d.after)}</div>
    <h2>ארבע האותיות יחד</h2><div class="g">${heads(['ח', 'מ', 'ס', 'ם'])}${[900, 1000].map(k => row(k, d.four[k].map(x => x[1]))).join('')}</div>
    <h2>מ ב-1000, בכל האיזונים</h2><div class="g five">${heads([0, 25, 50, 75, 100])}${row('', d.bal)}</div>
    <h2>במילה</h2>${[900, 1000].map(k => `<div class="t"><b>${k}</b>${[92, 46, 24].map(h => `<div class="s" style="--h:${h}px">${d.word[k].join('')}</div>`).join('')}</div>`).join('')}</main>`);
  await p.setViewportSize({ width: 980, height: await p.evaluate(() => Math.ceil(document.querySelector('main').getBoundingClientRect().bottom) + 30) }); await p.screenshot({ path: process.argv[4] }); await b.close(); })();
