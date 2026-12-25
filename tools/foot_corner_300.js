// Why מ at 300 looked better before: the corner under the right stem and the slit, each on its own, and the proposal in all the weights.
// Proposal: the lower corner is as round as the upper one across the space, as long as the foot is thick enough for it. 100 stays sharp.
// Usage, from the root of the repository: node tools/foot_corner_300.js letters.json out.png
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ALL = JSON.parse(fs.readFileSync(process.argv[2]));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1240, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const d = await p.evaluate(ALL => { const n = 'מ'; M[n] = ALL[n]; tie(n); const L = opt('font', n).L, lo = rowOf(n, 'lo')[0], up = rowOf(n, 'up')[0], slit = meas(n).find(m => m.id === 's'), foot = meas(n).find(m => m.id === 'f'), pic = v => `<svg viewBox="-.2 -.2 11.4 15.4">${ink(n, v)}</svg>`, at = k => val(n, opt('font', n), (k - 1) / 8, 0), put = (v, c, g) => { v = g ? fix(T[n], slit.set(v, g)) : v; return fix(T[n], lo.set(v, c)); };
    const big = [[3, 1], [2, 2], [3, 2]].map(([c, g]) => pic(put(at(3), c, g)));
    // the proposal: only 300 gets the wider slit, and 400 and 500 fill in by themselves
    const off = []; for (const k in L) for (const s of L[k]) { const q = +k === 1 ? 0 : Math.min(3, foot.get(s.v), up.get(L[k][0].v)); if (Math.abs(q - lo.get(s.v)) > .01) off.push([k, s.b, lo.get(s.v), q]); }
    for (const s of L[3]) s.v = put(s.v, 3, 2); return { big, off, row: [9, 8, 7, 6, 5, 4, 3, 2, 1].map(k => ({ k, svg: pic(at(k)), t: [lo.get(at(k)), slit.get(at(k))] })) }; }, ALL);
  console.log('not as the rule:', JSON.stringify(d.off)); console.log(d.row.map(x => x.k + '00 ' + x.t.join('|')).join(', '));
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}html,body{height:auto!important;overflow:visible!important}body{direction:rtl;font:20px/1.4 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:1240px;padding:30px 34px}svg{display:block;width:100%}svg g,svg path{fill:#161616;stroke:#161616;stroke-width:.2}
    .z{display:grid;grid-template-columns:repeat(3,250px);justify-content:center;gap:12px 90px;text-align:center}.z b{font-size:23px}.z span{color:#555}h2{font-size:23px;margin:38px 0 16px;border-top:1px solid #d5d5d1;padding-top:24px}.g{display:grid;grid-template-columns:repeat(9,1fr);gap:12px 18px;text-align:center}.g span{color:#555}</style>
    <div class="z"><b>300 לפני</b><b>300 אחרי</b><b>300 הצעה</b>${d.big.join('')}<span>פינה 3, חריץ 1</span><span>פינה 2, חריץ 2</span><span>פינה 3, חריץ 2</span></div>
    <h2>ההצעה בכל המשקלים</h2><div class="g">${d.row.map(x => `<span>${x.k}00</span>`).join('')}${d.row.map(x => x.svg).join('')}</div>`);
  await p.setViewportSize({ width: 1240, height: await p.evaluate(() => Math.ceil(document.querySelector('.g').getBoundingClientRect().bottom) + 30) }); await p.screenshot({ path: process.argv[3] }); await b.close(); })();
