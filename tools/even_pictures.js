// The pictures of the proposal of 27.12 17:38 (tools/even_rules.js: every white closes in equal steps), beside the closed rules, for the page of pictures. All ten letters in every row
// Usage, from the root of the repository: node tools/even_pictures.js, draws steps-weights.png and steps-more.png in build/pictures
const C = require('./closed_rules'), E = require('./even_rules'), { chromium } = require('playwright'), N = x => +x.toFixed(3);
const svg = (z, u) => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${15 * u}px"><path d="${z.body}" fill="#161616"/>${z.cut.map(d => `<path d="${d}" fill="#fff"/>`).join('')}</svg>`;
const line = (f, k, q, h, name) => `<div class="l"><div class="q">${name}</div><div class="r">${[...E.ALL].map(n => svg(f(n, k, q, 11, h), 7.6)).join('')}</div></div>`;
const col = (title, rows) => `<div class="c"><h2>${title}</h2>${rows.join('')}</div>`, all = (f, q, h) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => line(f, k, q, h, k + '00'));
const pair = (title, q, h) => `<section>${title ? `<h1>${title}</h1>` : ''}<div class="p">${col('היום', all(C.letter, q, h))}${col('הצעה', all(E.letter, q, h))}</div></section>`;
const PAGES = { 'steps-weights': pair('', 0, .5), 'steps-more': pair('איזון לרוחב 50', .5, .5) + pair('איזון לגובה 0', 0, 0) + pair('איזון לגובה 100', 0, 1) };
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([name, html]) => { const p = await b.newPage({ viewport: { width: 1920, height: 600 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:24px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:20px}svg{display:block}h1{font-size:34px;margin-bottom:8px}h2{font-size:27px}section+section{margin-top:52px}.p{display:flex;justify-content:space-between}.c{width:905px}.l{display:flex;justify-content:space-between;align-items:center;margin-top:16px}.q{color:#555;width:104px}.r{display:flex;gap:7px}</style>${html}`);
  await p.screenshot({ path: `build/pictures/${name}.png`, fullPage: true }); })); await b.close(); })();
