// The new ת beside the other letters, 28.12, with two places for the round of its white:
// 1 on the right, as the lower right corner of מ (tools/even_rules.js, on the sliders). 2 on the left, exactly the white of ח (his idea, 16:19, "one more option, only on the page of comparisons")
// The orange lines are the roof and the base of ם ס מ. The foot of ת stands on them in every state (16:16, "always think how it works in relation to the other letters and to the sliders")
// Usage, from the root of the repository: node tools/tav_pictures.js, draws tav-ways.png, tav-sliders.png, tav-weights.png and tav-words.png in build/pictures
const P = require('./even_rules'), { chromium } = require('playwright'), N = x => +x.toFixed(3);
const left = (k, q, h) => { const z = P.letter('ת', k, q, 13, h), { W, a, L, R, y } = z.z, c = P.letter('ח', k, q, 13, h).turns[0]; return { ...z, body: `M0 0H${N(W)}V15H${N(a)}V${N(R)}H${N(L + c)}${c ? `A${N(c)} ${N(c)} 0 0 0 ${N(L)} ${N(R + c)}` : ''}V15H0V${N(y)}H1V${N(R)}H0Z` }; };
const pick = (w, n, k, q, h) => w === 2 && n === 'ת' ? left(k, q, h) : P.letter(n, k, q, 13, h), WAYS = [[1, '1. מימין'], [2, '2. משמאל']];
const svg = (z, u, hot) => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${15 * u}px"><path d="${z.body}"${hot ? ' class="hot"' : ''}/>${z.cut.map(d => `<path d="${d}" class="cut"/>`).join('')}</svg>`;
const say = (w, t, k, q, h, u, hot) => `<div class="w">${[...t].map((n, i) => svg(pick(w, n, k, q, h), u, hot && n === 'ת') + (i < t.length - 1 ? `<i style="width:${N(P.gap(n, t[i + 1], k) * u)}px"></i>` : '')).join('')}</div>`;
// a word with the lines of the roof and of the base over it
const lined = (w, t, k, q, h, u) => { const m = P.nums('ם', k, q, 13, h); return `<div class="lined">${say(w, t, k, q, h, u)}${[m.R, m.end].map(y => `<b style="top:${N(y * u) - 1}px"></b>`).join('')}</div>`; };
const STATES = [['Balance 0', 0, .5], ['Balance 50', .25, .5], ['Balance 100', .5, .5], ['Gravity 0', .5, 0], ['Gravity 25', .5, .25], ['Gravity 100', .5, 1]], T = 'חתונות מתנות';
const table = (heads, rows) => `<table><tr><td></td>${heads.map(h => `<th dir="auto">${h}</th>`).join('')}</tr>${rows.map(([name, ...cells]) => `<tr><th dir="auto">${name}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`, HEADS = WAYS.map(w => w[1]);
const PAGES = {
  'tav-ways': table(['400', '700'], WAYS.map(([w, name]) => [name, ...[4, 7].map(k => say(w, 'חתםמ', k, .25, .5, 10.4, 1))])),
  'tav-sliders': table(HEADS, STATES.map(([name, q, h]) => [name, ...WAYS.map(([w]) => lined(w, 'חתםמ', 6, q, h, 10))])),
  'tav-weights': table([1, 3, 5, 7, 9].map(k => k * 100), WAYS.map(([w, name]) => [name, ...[1, 3, 5, 7, 9].map(k => svg(pick(w, 'ת', k, .25, .5), 13))])),
  'tav-words': table(HEADS, [3, 7, 9].map(k => [k * 100, ...WAYS.map(([w]) => [4.4, 1.7].map(u => `<div class="w" style="gap:${P.space(k) * u}px;margin-bottom:14px">${T.split(' ').map(t => say(w, t, k, .25, .5, u)).join('')}</div>`).join(''))])) };
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([file, html]) => { const p = await b.newPage({ viewport: { width: 1500, height: 100 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:26px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:10px 16px}svg,i{display:block;flex:none}path{fill:#161616}.hot{fill:#e8590c}.cut{fill:#fff}table{width:100%;border-spacing:0}td,th{padding:14px 0;text-align:right;vertical-align:middle}tr>:first-child{width:170px;white-space:nowrap}.w{display:flex;align-items:flex-end}.lined{position:relative;width:max-content}.lined b{position:absolute;left:-14px;right:-14px;height:2px;background:#ff8a00}</style>${html}`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log(file, 'too wide by', over); await p.screenshot({ path: `build/pictures/${file}.png`, fullPage: true }); })); await b.close(); })();
