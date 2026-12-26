// How dark ח מ ם ס are beside each other in the middle weights (Danny, 26.12 11:32: the ratio of ink to space), with the foot of today and with a foot that grows more slowly.
// Everything comes out of lab/src/formula.js. Under each letter: how much of its frame is ink, in percent. Nothing here is in the font.
// Usage, from the root of the repository: node tools/ink_foot.js outdir
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), out = process.argv[2];
const F = new Function(fs.readFileSync(path.join(__dirname, '../lab/src/formula.js'), 'utf8') + ';return FORMULA')(), SLOW = [1, 1, 2, 3, 4, 5, 7, 8, 8], WORD = ['מ', 'ח', 'ס', 'ם'], KS = [4, 5, 6];
const state = (n, k, slow) => F.shape(n, { k, W: 11, p: .5, R: 2, d: slow ? SLOW[k - 1] - F.FOOT[k - 1] : 0 });
const word = (k, slow) => `<svg viewBox="0 0 47 21" style="width:560px;display:block">${WORD.map((n, i) => { const o = state(n, k, slow), [body, ...cut] = F.paths(o), x = 36 - 12 * i; return `<g transform="translate(${x} 0)"><path d="${body}" fill="#161616"/>${cut.map(d => d && `<path d="${d}" fill="#fff"/>`).join('')}<text x="5.5" y="19" font-size="3" text-anchor="middle" fill="${n === 'ח' ? '#161616' : '#1f6feb'}" font-weight="700">${Math.round(F.ink(o))}%</text></g>`; }).join('')}</svg>`;
(async () => {
  for (const slow of [0, 1]) console.log(slow ? 'slow' : 'now ', KS.map(k => k + '00: ' + WORD.map(n => n + ' ' + Math.round(F.ink(state(n, k, slow)))).join(' ')).join('   '));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1240, height: 900 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;width:1240px;background:#fff;color:#161616;font:32px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:20px 24px}main{display:grid;grid-template-columns:1fr 1fr;gap:34px 72px}h3{font-size:36px}.k{grid-column:1/-1;color:#555;margin-bottom:-26px}</style><main><h3>היום</h3><h3>רגל שגדלה לאט יותר</h3>${KS.map(k => `<div class="k">${k}00</div><div>${word(k, 0)}</div><div>${word(k, 1)}</div>`).join('')}</main>`);
  await p.locator('main').screenshot({ path: path.join(out, 'ink-foot.png') }); await b.close();
})();
