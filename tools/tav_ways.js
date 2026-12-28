// The new ת, 28.12. 15:54, his words: turn its stems over, so that the left one is the thick one and the right one the thin, as in ח ם ס מ, with a straight shoulder. 16:08 he chose way 1 of four (the others are in the history of this file): the white at the left side is 13 11 9 7 5 4 3 3 3 high, so the foot grows with the weight until it is one with the stem
// Open: the corners. He wants the inner corner of the left stem sharp, and maybe a round "like ח but mirrored"
// Usage, from the root of the repository: node tools/tav_ways.js, draws tav-ways.png, tav-ways-weights.png, tav-ways-axes.png and tav-ways-words.png in build/pictures
const C = require('./closed_rules'), P = require('./even_rules'), { chromium } = require('playwright'), N = x => +x.toFixed(3);
const SIDES = { 1: ['1. ח במראה'], 2: ['2. עיגול בחוץ'], 3: ['3. הכול ישר'] };
const tav = (way, k, q = 0, W = 13, h = .5) => { const z = P.letter('ח', k, q, W, h), [l, r] = z.stems, R = z.z.R, w = W + 1, a = w - r, L = 1 + l, y = Math.min(R + Math.max(3, C.OPEN[k - 1]), 14), c = +way === 1 ? z.turns[0] : 0, o = +way === 2 ? 1 : 0;
  return { W: w, cut: [], stems: [l, r], body: `M0 0H${N(w)}V15H${N(a)}${c ? `V${N(R + c)}A${N(c)} ${N(c)} 0 0 0 ${N(a - c)} ${N(R)}` : `V${N(R)}`}H${N(L)}V15H0V${N(y + o)}${o ? `A1 1 0 0 1 1 ${N(y)}` : 'H1'}V${N(R)}H0Z` }; };
module.exports = { tav, SIDES };
const svg = (z, u, fill = '#161616') => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${15 * u}px"><path d="${z.body}" fill="${fill}"/>${z.cut.map(d => `<path d="${d}" fill="#fff"/>`).join('')}</svg>`;
const WAYS = ['עכשיו', ...Object.keys(SIDES)], name = w => SIDES[w]?.[0] || w, pick = (w, n, k, q, h = .5) => n === 'ת' && SIDES[w] ? tav(w, k, q, 13, h) : P.letter(n, k, q, 13, h);
// letters with the gaps of the font. The new ת is closed on its left, as ח
const word = (w, t, k, q, u, hot, h) => `<div class="w">${[...t].map((n, i) => svg(pick(w, n, k, q, h), u, hot && n === 'ת' ? '#e8590c' : undefined) + (i < t.length - 1 ? `<i style="width:${N(P.gap(n === 'ת' && SIDES[w] ? 'ח' : n, t[i + 1], k) * u)}px"></i>` : '')).join('')}</div>`;
const row = (label, html) => `<div class="l"><div class="q">${label}</div><div class="r">${html}</div></div>`, T = 'חתונות מתנות';
const words = (w, k, q, u, hot) => `<div class="w" style="gap:${P.space(k) * u}px">${T.split(' ').map(t => word(w, t, k, q, u, hot)).join('')}</div>`;
const PAGES = {
  'tav-ways': WAYS.map(w => row(name(w), `<div class="w" style="gap:60px">${word(w, 'חתם', 7, .25, 11, 1)}${word(w, 'חתם', 4, .25, 11, 1)}</div>`)).join(''),
  'tav-ways-weights': WAYS.map(w => row(name(w), `<div class="w" style="gap:16px">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => svg(pick(w, 'ת', k, .25), 8.2)).join('')}</div>`)).join(''),
  'tav-ways-axes': `<div class="l"><div class="q"></div><div class="r w" style="gap:26px">${['Balance 0', 'Balance 50', 'Balance 100', 'Gravity 0', 'Gravity 25', 'Gravity 100'].map(x => `<div style="width:176px;color:#555;font-size:20px" dir="ltr">${x}</div>`).join('')}</div></div>` + WAYS.map(w => row(name(w), `<div class="w" style="gap:26px">${[[0, .5], [.25, .5], [.5, .5], [.5, 0], [.5, .25], [.5, 1]].map(([q, h]) => `<div style="width:176px">${svg(pick(w, 'ת', 7, q, h), 12)}</div>`).join('')}</div>`)).join(''),
  'tav-ways-words': [3, 7, 9].map(k => `<h2>משקל ${k * 100}</h2>${WAYS.map(w => row(name(w), `<div class="w" style="gap:44px">${words(w, k, .25, 5.6)}${words(w, k, .25, 1.7)}</div>`)).join('')}`).join('') };
if (require.main === module) (async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([file, html]) => { const p = await b.newPage({ viewport: { width: 1500, height: 100 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:24px/1.3 Heebo,'Noto Sans Hebrew',sans-serif;padding:20px}svg,i{display:block;flex:none}h2{font-size:28px;margin-top:26px}.l{display:flex;gap:18px;align-items:center;margin-top:26px}.q{width:180px;flex:none;font-size:24px;font-weight:700}.w{display:flex;align-items:flex-end}</style>${html}`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log(file, 'too wide by', over); await p.screenshot({ path: `build/pictures/${file}.png`, fullPage: true }); })); await b.close(); })();
