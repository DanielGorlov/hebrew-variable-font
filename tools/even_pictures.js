// The pictures of the proposal of 27.12 17:30 (tools/even_rules.js), for the page of pictures. All ten letters in every row
// Usage, from the root of the repository: node tools/even_pictures.js, draws law-now.png and law-weights.png in build/pictures
const { letter, oneHeight } = require('./closed_rules'), E = require('./even_rules'), { chromium } = require('playwright');
const now = (n, k, q, W, h) => { const o = oneHeight(h); return letter(n, k, q, W, { R: o.roof, base: o.base / 100 }); }, one = E.letter, N = x => +x.toFixed(3);
const svg = (z, u) => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${15 * u}px"><path d="${z.body}" fill="#161616"/>${z.cut.map(d => `<path d="${d}" fill="#fff"/>`).join('')}</svg>`;
const line = (f, k, h, name) => `<div class="l"><div class="q">${name}</div><div class="r">${[...E.ALL].map(n => svg(f(n, k, 0, 11, h), 7.6)).join('')}</div></div>`;
const col = (title, rows) => `<div class="c"><h2>${title}</h2>${rows.join('')}</div>`, pair = (title, a, b) => `<section><h1>${title}</h1><div class="p">${a}${b}</div></section>`;
const H = [[0, 'גובה 0'], [.25, 'גובה 25'], [.5, 'גובה 50'], [.75, 'גובה 75'], [1, 'גובה 100']], K = [1, 2, 3, 4, 5, 6, 7, 8, 9], by = (f, k) => H.map(([h, t]) => line(f, k, h, t)), all = (f, h) => K.map(k => line(f, k, h, k + '00'));
const PAGES = { 'law-weights': pair('גובה 50', col('היום', all(now, .5)), col('הצעה', all(one, .5))), 'law-now': [1, 4, 7, 9].map(k => pair(`משקל ${k}00`, col('היום', by(now, k)), col('הצעה', by(one, k)))).join('') };
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([name, html]) => { const p = await b.newPage({ viewport: { width: 1920, height: 600 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:24px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:20px}svg{display:block}h1{font-size:34px;margin-bottom:8px}h2{font-size:27px}section+section{margin-top:52px}.p{display:flex;justify-content:space-between}.c{width:905px}.l{display:flex;justify-content:space-between;align-items:center;margin-top:16px}.q{color:#555;width:104px}.r{display:flex;gap:7px}</style>${html}`);
  await p.screenshot({ path: `build/pictures/${name}.png`, fullPage: true }); })); await b.close(); })();
