// The inner corner of ח as it is: every weight at five balances, with the radius under each letter.
// Usage, from the root of the repository: node tools/het_corner_now.js letters.json out.png
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), A = JSON.parse(fs.readFileSync(process.argv[2]));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const d = await p.evaluate(A => { for (const n in A) { M[n] = A[n]; tie(n); } const n = 'ח', up = M[n].kd.find(q => q[0] === 'up')[1], all = [];
    for (const q of [0, .25, .5, .75, 1]) all.push([q * 100, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const t = (k - 1) / 8, v = val(n, opt('font', n), t, snapB(t, bFor(q, t))); return { r: r1(radius(T[n], v, up)), s: `<svg viewBox="-.1 -.2 11.2 15.4">${ink(n, v)}</svg>` }; })]);
    return all; }, A);
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}html,body{height:auto!important;overflow:visible!important}body{direction:rtl;font:21px/1.35 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:1500px;padding:26px 30px}svg{display:block;height:172px;width:125px;margin:auto;overflow:visible}svg g,svg path{fill:#161616;stroke:#161616;stroke-width:.2}
    .g{display:grid;grid-template-columns:104px repeat(9,1fr);gap:26px 18px;align-items:center;text-align:center}.g>span{color:#555}.g b{text-align:right}.g em{display:block;font-style:normal;font-size:24px;margin-top:6px}</style><main><div class="g">
    <i></i>${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<span>${k}00</span>`).join('')}<span>900 ו-1000</span>${d.map(([q, l]) => `<b>איזון ${q}</b>${l.map(x => `<div>${x.s}<em>${x.r}</em></div>`).join('')}`).join('')}</div></main>`);
  await p.setViewportSize({ width: 1500, height: await p.evaluate(() => Math.ceil(document.querySelector('main').getBoundingClientRect().bottom) + 26) }); await p.screenshot({ path: process.argv[3] }); await b.close(); })();
