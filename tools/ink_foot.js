// How dark ח מ ם ס are beside each other, in all the weights of the font (Danny, 26.12 11:32: the ratio of ink to space). Under each letter: how much of its frame is ink, in percent.
// Everything comes out of lab/src/formula.js, which gives the same letters as the font (tests/lab_formula.js). The foot is even, one cube more at every weight (26.12, 17:50), so מ ם ס are up to 15 points darker than ח at 400 to 600.
// Usage, from the root of the repository: node tools/ink_foot.js outdir
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), out = process.argv[2];
const F = new Function(fs.readFileSync(path.join(__dirname, '../lab/src/formula.js'), 'utf8') + ';return FORMULA')(), WORD = ['מ', 'ח', 'ס', 'ם'], KS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const state = (n, k) => F.shape(n, { k, W: 11, p: .5, R: 2, d: 0 });
const word = k => `<svg viewBox="0 0 47 21" style="width:360px;display:block">${WORD.map((n, i) => { const o = state(n, k), [body, ...cut] = F.paths(o); return `<g transform="translate(${36 - 12 * i} 0)"><path d="${body}" fill="#161616"/>${cut.map(d => d && `<path d="${d}" fill="#fff"/>`).join('')}<text x="5.5" y="19.4" font-size="3.4" text-anchor="middle" fill="${n === 'ח' ? '#161616' : '#1f6feb'}" font-weight="700">${Math.round(F.ink(o))}%</text></g>`; }).join('')}</svg>`;
(async () => {
  for (const n of WORD) console.log(n, KS.map(k => Math.round(F.ink(state(n, k)))).join(' '));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1240, height: 900 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;width:1240px;background:#fff;color:#555;font:28px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:20px 24px}main{display:grid;grid-template-columns:repeat(3,360px);justify-content:space-between;gap:30px 0}</style><main>${KS.map(k => `<div>${k}00${word(k)}</div>`).join('')}</main>`);
  await p.locator('main').screenshot({ path: path.join(out, 'ink-foot.png') }); await b.close();
})();
