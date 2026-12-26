// The letters that exist in every weight, as they are in the font: ח מ ם ס נ כ, 100 to 900, balance 50. The blue line is the one under the opening of נ and כ, the orange one stands on the foot of מ ם ס.
// It is the figure of chapter 5 of the spec. Usage, from the root of the repository, after python3 lab/build.py: node tools/six_letters.js out.png [letters]
const path = require('path'), { chromium } = require('playwright'), [, , out, only = ''] = process.argv;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const rows = await p.evaluate(only => FORMULA.letters.filter(n => !only || only.includes(n)).map(n => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const t = (k - 1) / 8, w = T[n].w, side = FORMULA.SIDE[n], y = side ? openLine(k) : lineAt(k); return `<svg viewBox="-.8 -.4 ${w + 1.6} 15.8" style="height:150px">${ink(n, val(n, opt('font', n), t, bFor(.5, t)), '#161616')}${n === 'ח' ? '' : `<path d="M-.8 ${y}H${w + .8}" stroke="${side ? '#1c9bd8' : '#f08c00'}" stroke-width=".22"/>`}</svg>`; })), only);
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:1500px;background:#fff;color:#161616;direction:rtl;font:600 24px/1.2 Heebo,'Noto Sans Hebrew',sans-serif}main{padding:24px 28px;display:grid;grid-template-columns:repeat(9,1fr);gap:22px 6px;justify-items:center}svg{display:block}</style><main>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<div>${k}00</div>`).join('')}${rows.flat().join('')}</main>`);
  await p.locator('main').screenshot({ path: out }); await b.close();
})();
