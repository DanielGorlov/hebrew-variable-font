// The new ת beside the other letters, 28.12. Three ways (1, a round on the right, is dropped); in all of them the stems, the roof and the foot are the same, and the orange lines are the roof and the base of ם ס מ:
// 3 ח itself with a foot (16:27, "almost the same as ח, simply with the foot, with the shoulder of the stem too"; tools/even_rules.js, on the sliders)
// 4 a straight shoulder, and a slit under the roof as in the ת of today, but in the left stem (16:28). The neck beside the slit, its height and its round are those of ר in the same state
// 2 a straight shoulder with the white of ח (16:27, "reasonable, not excellent")
// Usage, from the root of the repository: node tools/tav_pictures.js, draws tav-ways.png, tav-sliders.png, tav-weights.png and tav-words.png in build/pictures
const P = require('./even_rules'), { chromium } = require('playwright'), N = x => +x.toFixed(3);
const straight = z => `M0 0H${N(z.W)}V15H0V${N(z.y)}H1V${N(z.R)}H0Z`, plain = (k, q, h) => { const t = P.letter('ת', k, q, 13, h); return { ...t, body: straight(t.z) }; };
const slit = (k, q, h) => { const t = P.letter('ת', k, q, 13, h), { R, L, a } = t.z, r = P.nums('ר', k, q, 13, h), d0 = L - 1 - (r.end - r.a - r.d), d = d0 < .99 ? 0 : d0, c = Math.min(r.c, d), x = L - d, y = R + r.h;
  return { ...t, body: straight(t.z), cut: [d ? `M${N(x)} ${N(R)}H${N(a)}V15.2H${N(L)}V${N(y)}H${N(x + c)}${c ? `A${N(c)} ${N(c)} 0 0 1 ${N(x)} ${N(y - c)}` : ''}Z` : `M${N(L)} ${N(R)}H${N(a)}V15.2H${N(L)}Z`] }; };
const het = (k, q, h) => P.letter('ת', k, q, 13, h), WAYS = [[plain, '2. משמאל'], [het, '3. ח עם רגל'], [slit, '4. עם חריץ']], HEADS = WAYS.map(w => w[1]);
const pick = (w, n, k, q, h) => n === 'ת' ? w(k, q, h) : P.letter(n, k, q, 13, h);
const svg = (z, u, hot) => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${15 * u}px"><path d="${z.body}"${hot ? ' class="hot"' : ''}/>${z.cut.map(d => `<path d="${d}" class="cut"/>`).join('')}</svg>`;
const say = (w, t, k, q, h, u, hot) => `<div class="w">${[...t].map((n, i) => svg(pick(w, n, k, q, h), u, hot && n === 'ת') + (i < t.length - 1 ? `<i style="width:${N(P.gap(n, t[i + 1], k) * u)}px"></i>` : '')).join('')}</div>`;
// a word with the lines of the roof and of the base over it
const lined = (w, t, k, q, h, u) => { const m = P.nums('ם', k, q, 13, h); return `<div class="lined">${say(w, t, k, q, h, u)}${[m.R, m.end].map(y => `<b style="top:${N(y * u) - 1}px"></b>`).join('')}</div>`; };
const STATES = [['Balance 0', 0, .5], ['Balance 50', .25, .5], ['Balance 100', .5, .5], ['Gravity 0', .5, 0], ['Gravity 25', .5, .25], ['Gravity 100', .5, 1]], T = 'חתונות מתנות';
const table = (heads, rows) => `<table><tr><td></td>${heads.map(h => `<th dir="auto">${h}</th>`).join('')}</tr>${rows.map(([name, ...cells]) => `<tr><th dir="auto">${name}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const text = (w, k, u) => `<div class="w" style="gap:${P.space(k) * u}px">${T.split(' ').map(t => say(w, t, k, .25, .5, u)).join('')}</div>`;
const PAGES = {
  'tav-ways': table(['400', '700'], WAYS.map(([w, name]) => [name, ...[4, 7].map(k => say(w, 'חתמר', k, .25, .5, 11, 1))])),
  'tav-sliders': table(HEADS, STATES.map(([name, q, h]) => [name, ...WAYS.map(([w]) => lined(w, 'חתם', 6, q, h, 9))])),
  'tav-weights': table([1, 3, 5, 7, 9].map(k => k * 100), WAYS.map(([w, name]) => [name, ...[1, 3, 5, 7, 9].map(k => svg(pick(w, 'ת', k, .25, .5), 13))])),
  'tav-words': [3, 7, 9].map(k => `<h2>${k * 100}</h2>` + table([], WAYS.map(([w, name]) => [name, text(w, k, 7), text(w, k, 2)]))).join('') };
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([file, html]) => { const p = await b.newPage({ viewport: { width: 1500, height: 100 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:26px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:10px 16px}svg,i{display:block;flex:none}path{fill:#161616}.hot{fill:#e8590c}.cut{fill:#fff}h2{font-size:30px;margin-top:22px}table{width:100%;border-spacing:0}td,th{padding:14px 0;text-align:right;vertical-align:middle}tr>:first-child{width:180px;white-space:nowrap}.w{display:flex;align-items:flex-end}.lined{position:relative;width:max-content}.lined b{position:absolute;left:-14px;right:-14px;height:2px;background:#ff8a00}</style>${html}`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log(file, 'too wide by', over); await p.screenshot({ path: `build/pictures/${file}.png`, fullPage: true }); })); await b.close(); })();
