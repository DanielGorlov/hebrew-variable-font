// The new ת beside the other letters: ח itself with a foot, chosen 28.12 16:32 (tools/even_rules.js). The orange lines are the roof and the base of ם ס מ, and the foot of ת stands on them in every state
// The ways that were not chosen, a round on the right, a straight shoulder and a slit in the left stem, are in the history of this file
// Usage, from the root of the repository: node tools/tav_pictures.js, draws tav-ways.png, tav-sliders.png, tav-weights.png and tav-words.png in build/pictures
const P = require('./even_rules'), { chromium } = require('playwright'), N = x => +x.toFixed(3);
const svg = (z, u, hot) => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${15 * u}px"><path d="${z.body}"${hot ? ' class="hot"' : ''}/>${z.cut.map(d => `<path d="${d}" class="cut"/>`).join('')}</svg>`;
const say = (t, k, q, h, u, hot) => `<div class="w">${[...t].map((n, i) => svg(P.letter(n, k, q, 13, h), u, hot && n === 'ת') + (i < t.length - 1 ? `<i style="width:${N(P.gap(n, t[i + 1], k) * u)}px"></i>` : '')).join('')}</div>`;
// a word with the lines of the roof and of the base over it
const lined = (t, k, q, h, u) => { const m = P.nums('ם', k, q, 13, h); return `<div class="lined">${say(t, k, q, h, u)}${[m.R, m.end].map(y => `<b style="top:${N(y * u) - 1}px"></b>`).join('')}</div>`; };
const STATES = [['Balance 0', 0, .5], ['Balance 50', .25, .5], ['Balance 100', .5, .5], ['Gravity 0', .5, 0], ['Gravity 25', .5, .25], ['Gravity 100', .5, 1]], T = 'חתונות מתנות';
const table = (heads, rows) => `<table><tr><td></td>${heads.map(h => `<th dir="auto">${h}</th>`).join('')}</tr>${rows.map(([name, ...cells]) => `<tr><th dir="auto">${name}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const text = (k, u) => `<div class="w" style="gap:${P.space(k) * u}px">${T.split(' ').map(t => say(t, k, .25, .5, u)).join('')}</div>`;
const PAGES = {
  'tav-ways': table([], [[400, say('חתםסמ', 4, .25, .5, 15, 1)], [700, say('חתםסמ', 7, .25, .5, 15, 1)]]),
  'tav-sliders': `<div class="grid">${STATES.map(([name, q, h]) => `<div><p dir="ltr">${name}</p>${lined('חתםר', 6, q, h, 8)}</div>`).join('')}</div>`,
  'tav-weights': table([1, 3, 5, 7, 9].map(k => k * 100), [['', ...[1, 3, 5, 7, 9].map(k => svg(P.letter('ת', k, .25, 13, .5), 14))]]),
  'tav-words': table([], [3, 7, 9].map(k => [k * 100, text(k, 7), text(k, 2)])) };
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([file, html]) => { const p = await b.newPage({ viewport: { width: 1500, height: 100 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:26px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:10px 16px}svg,i{display:block;flex:none}path{fill:#161616}.hot{fill:#e8590c}.cut{fill:#fff}.grid{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:40px 30px}.grid p{font-weight:700;margin-bottom:12px;text-align:right}table{width:100%;border-spacing:0}td,th{padding:14px 0;text-align:right;vertical-align:middle}tr>:first-child{width:180px;white-space:nowrap}.w{display:flex;align-items:flex-end}.lined{position:relative;width:max-content}.lined b{position:absolute;left:-14px;right:-14px;height:2px;background:#ff8a00}</style>${html}`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log(file, 'too wide by', over); await p.screenshot({ path: `build/pictures/${file}.png`, fullPage: true }); })); await b.close(); })();
