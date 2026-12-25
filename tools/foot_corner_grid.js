// The proposal for the lower corner of מ in every weight and in five balances. Clean letters.
// Usage, from the root of the repository: node tools/foot_corner_grid.js letters.json out.png
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ALL = JSON.parse(fs.readFileSync(process.argv[2]));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const d = await p.evaluate(ALL => { const n = 'מ'; M[n] = ALL[n]; tie(n); const L = opt('font', n).L, lo = rowOf(n, 'lo')[0], up = rowOf(n, 'up')[0], slit = meas(n).find(m => m.id === 's');
    for (const s of L[3]) s.v = fix(T[n], lo.set(fix(T[n], slit.set(s.v, 2)), 3)); // the wider slit at 300, with the corner it had
    return [100, 75, 50, 25, 0].map(q => ({ q, row: [9, 8, 7, 6, 5, 4, 3, 2, 1].map(k => { const t = (k - 1) / 8, v = val(n, opt('font', n), t, snapB(t, bFor(q / 100, t))); return { k, svg: `<svg viewBox="-.2 -.2 11.4 15.4">${ink(n, v)}</svg>`, n: numsOf(n, v).map(r1).join('|'), c: [r1(up.get(v)), r1(lo.get(v)), r1(slit.get(v))].join('/') }; }) })); }, ALL);
  console.log('stems | upper corner / lower corner / slit'); for (const r of d) console.log(r.q, r.row.map(x => x.k + '00 ' + x.n + ' ' + x.c).join('   '));
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}html,body{height:auto!important;overflow:visible!important}body{direction:rtl;font:20px/1.4 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:1400px;padding:30px 34px}svg{display:block;width:100%}svg g,svg path{fill:#161616;stroke:#161616;stroke-width:.2}
    .g{display:grid;grid-template-columns:110px repeat(9,1fr);gap:18px;align-items:center;text-align:center}.g span{color:#555}.g b{text-align:right;font-weight:500}</style>
    <div class="g"><i></i>${d[0].row.map(x => `<span>${x.k}00</span>`).join('')}${d.map(r => `<b>איזון ${r.q}</b>` + r.row.map(x => x.svg).join('')).join('')}</div>`);
  await p.setViewportSize({ width: 1400, height: await p.evaluate(() => Math.ceil(document.querySelector('.g').getBoundingClientRect().bottom) + 30) }); await p.screenshot({ path: process.argv[3] }); await b.close(); })();
