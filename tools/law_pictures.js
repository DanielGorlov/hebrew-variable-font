// How the sliders work, for the page of pictures and the spec: law-ways.png, each of Contrast, Balance and Gravity in three places. right-way.png and right-weights.png, the proposal that Balance goes to both sides. point-low.png, what is still open at Contrast 100
// Usage, from the root of the repository: node tools/law_pictures.js outdir
const { letter, ALL } = require('./even_rules'), { chromium } = require('playwright'), path = require('path');
const svg = (z, u) => `<svg viewBox="0 0 ${z.W} 15" style="width:${z.W * u}px;height:${15 * u}px"><path d="${z.body}" fill="#161616"/>${z.cut.map(d => `<path d="${d}" fill="#fff"/>`).join('')}</svg>`;
// the ten letters in one state. balance: 0 all the weight on one side, .5 even, 1 on the right
// it asks about the shape of the letters, so they stand 3 cubes apart, the spacing for checks
const row = (name, k, con, balance, gravity) => `<div class="l"><b>${name}</b><div class="g">${[...ALL].map(c => svg(letter(c, k, balance, 13, gravity, con), 8.5)).join('')}</div></div>`;
const PAGES = {
  'law-ways': `<h2>Contrast: כמה עבים הגג והבסיס</h2>${[0, 50, 100].map(x => row('Contrast ' + x, 7, x / 100, .5, .5)).join('')}<h2>Balance: רק ימינה ושמאלה</h2>${[0, 50, 100].map(x => row('Balance ' + x, 7, .5, x / 200, .5)).join('')}<h2>Gravity: רק למעלה ולמטה</h2>${[0, 50, 100].map(x => row('Gravity ' + x, 7, .5, .5, 1 - x / 100)).join('')}`,
  'right-way': `<h2>Weight 700, Contrast 50</h2>${[0, 25, 50, 75, 100].map(x => row('Balance ' + x, 7, .5, x / 100, .5)).join('')}`,
  'right-weights': [50, 0].map(con => `<h2>Balance 100, Contrast ${con}</h2>${[3, 5, 7, 8, 9].map(k => row(k + '00', k, con / 100, 1, .5)).join('')}`).join(''),
  'point-low': `<h2>Weight 700, Contrast 100</h2>${[50, 100].map(x => row('Gravity ' + x, 7, 1, .5, 1 - x / 100)).join('')}` };
const css = `*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:24px/1.25 Heebo,'Noto Sans Hebrew',sans-serif;padding:24px}svg{display:block;flex:none;overflow:visible}.l{margin:22px 0}.l b{display:block;margin-bottom:10px;font-weight:500;color:#555;font-size:36px}.g{display:flex;gap:25.5px}h2{font-size:42px;margin:34px 0 8px}h2:first-of-type{margin-top:0}`;
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([name, html]) => { const p = await b.newPage({ viewport: { width: 1310, height: 100 }, deviceScaleFactor: 2 }); await p.setContent(`<style>${css}</style>${html}`); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) console.log(name, 'is too wide'); await p.screenshot({ path: path.join(process.argv[2], name + '.png'), fullPage: true }); })); await b.close(); })();
