// For the page of pictures: all-widths, the narrow and the wide of all ten letters, and the font before and after its last change (tools/before.js, tools/even_rules.js). change-all and change-words, the change in general. fix-…, each place that was wrong, before and after
// Usage, from the root of the repository: node tools/status_pictures.js outdir
// The canvas is 1000 wide and the words on it are large, so that they can be read on a telephone too
const L = { now: require('./even_rules'), before: require('./before'), kaf: require('./before_kaf'), next: require('./proposal_roof'), one: require('./proposal_roof').one, three: require('./proposal_roof').three }, { chromium } = require('playwright'), path = require('path'), N = x => +x.toFixed(3), ALL = L.now.ALL;
const svg = (z, u) => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${N(15 * u)}px"><path d="${z.body}" fill="#161616"/>${z.cut.filter(Boolean).map(d => `<path d="${d}" fill="#fff"/>`).join('')}</svg>`;
const line = (law, t, k, u, { q = 0, h = .5, con = .5, W = 13 } = {}) => `<div class="g">${[...t].map((n, i) => n === ' ' ? `<i style="width:${N(law.space(k, W) * u)}px"></i>` : svg(law.letter(n, k, q, W, h, con), u) + (t[i + 1] && t[i + 1] !== ' ' ? `<i style="width:${N(law.gap(n, t[i + 1], k, W) * u)}px"></i>` : '')).join('')}</div>`;
// one above the other, for a long line: every state with its name, then before and after
const over = (name, t, k, u, o) => `<h2>${name}</h2>${['before', 'now'].map(l => `<div class="o"><b>${l === 'now' ? 'אחרי' : 'לפני'}</b>${line(L[l], t, k, u, o)}</div>`).join('')}`;
// side by side, for a short one: a row for every weight, before on the right and after on the left
const beside = (t, ks, u, o, two = ['before', 'now'], names = ['לפני', 'אחרי']) => `<div class="s h"><b></b>${names.map(x => `<div>${x}</div>`).join('')}</div>` + ks.map(k => `<div class="s"><b>${k}00</b>${two.map(l => `<div>${line(L[l], t, k, u, o)}</div>`).join('')}</div>`).join('');
const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const PAGES = {
  'change-all': [2, 4, 5, 7, 9].map(k => over(`Weight ${k}00`, ALL, k, 6.2)).join('') + over('Weight 700, Contrast 50, Balance 100', ALL, 7, 6.2, { q: .5, con: .5 }),
  'change-words': [3, 5, 7, 9].map(k => over(`Weight ${k}00`, 'כתר ורוד סוכות', k, 5.6)).join(''),
  // the points he approved on 29.12 are shown as he saw them, at Contrast 0
  'fix-steps': beside('חתמנו', NINE, 6.2, { con: 0 }),
  'fix-vav': beside('נורד', [1, 3, 5, 7, 9], 8.4),
  'fix-kaf': beside('חכם', [3, 5, 7, 8, 9], 9),
  'fix-contrast': beside('חכם', [3, 4, 5, 6, 7, 8], 9, { con: 1 }),
  'fix-resh': beside('חרד', [4, 5, 6, 7, 8], 9.6, { con: 0 }),
  'fix-narrow': beside('חמםס', [6, 7, 8, 9], 9.6, { W: 9, con: 0 }),
  // the proposal that waits, beside the font of now
  'next-nun': beside('סנור', [1, 2, 3, 4, 5, 6, 7, 8, 9], 7.6, {}, ['now', 'next'], ['עכשיו', 'אפשרות 2']),
  'next-ways': `<div style="display:grid;grid-template-columns:62px repeat(4,1fr);gap:15px 14px;align-items:center;font-size:24px"><b></b>${['עכשיו', 'אפשרות 1', 'אפשרות 2', 'אפשרות 3'].map(x => `<b>${x}</b>`).join('')}${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<span>${k}00</span>${['now', 'one', 'next', 'three'].map(l => `<div>${line(L[l], 'רונ', k, 6.4)}</div>`).join('')}`).join('')}</div>`,
  'next-words': [1, 2, 3, 5, 7, 9].map(k => `<h2>Weight ${k}00</h2>${['now', 'next'].map(l => `<div class="o"><b>${l === 'now' ? 'עכשיו' : 'אפשרות 2'}</b>${line(L[l], 'נס נורד חנוכ', k, 5.4)}</div>`).join('')}`).join(''),
  // כ before and after 29.12 11:58
  'kaf-steps': beside('סכםנ', [1, 3, 5, 7, 8, 9, 10], 7.6, {}, ['kaf', 'now']),
  'kaf-words': [3, 5, 7, 9, 10].map(k => `<h2>Weight ${k}00</h2>${['kaf', 'now'].map(l => `<div class="o"><b>${l === 'now' ? 'אחרי' : 'לפני'}</b>${line(L[l], 'כתר סוכות מכר', k, 5.4)}</div>`).join('')}`).join(''),
  'change-price': `<div class="s h"><div>לפני: גזע <bdi dir="ltr">4½</bdi></div><div>אחרי: גזע <bdi dir="ltr">4¾</bdi></div></div><div class="s">${['before', 'now'].map(l => { const z = L[l].letter('ח', 4), u = 32, g = [...Array(27)].map((_, i) => `<path d="M${i / 2} 0V15" stroke="${i % 2 ? '#bbb' : '#777'}" stroke-width="${i % 2 ? .03 : .05}"/>`).join(''); return `<div><svg viewBox="0 0 13 15" style="width:${13 * u}px;height:${15 * u}px"><path d="${z.body}" fill="#cfcfcf"/>${z.cut.map(d => `<path d="${d}" fill="#fff"/>`).join('')}${g}<path d="M${z.stems[0]} 4V15" stroke="#d1560a" stroke-width=".16"/></svg></div>`; }).join('')}</div>`,
  'all-widths': [['Width 69, הכי צר', 9], ['Width 131, הכי רחב', 17]].map(([t, W]) => `<h2>${t}</h2>${[1, 2, 3, 5, 7, 9].map(k => `<div class="o"><b>${k}00</b>${line(L.now, ALL, k, W === 9 ? 7.6 : 4.6, { W })}</div>`).join('')}`).join('') };
const css = `*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:34px/1.25 Heebo,'Noto Sans Hebrew',sans-serif;padding:8px 0}svg{display:block;flex:none;overflow:visible}.g{display:flex}b{font-weight:500;color:#555}.o{display:flex;gap:16px;align-items:center;margin:14px 0}.o b{width:86px;flex:none}.s{display:grid;grid-template-columns:86px 1fr 1fr;gap:24px;align-items:center;margin:20px 0}.s:has(>:nth-child(2):last-child){grid-template-columns:1fr 1fr}.h{font-weight:600;margin-top:0}h2{font-size:36px;font-weight:600;margin:46px 0 8px}h2:first-of-type{margin-top:0}`;
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([name, html]) => { const p = await b.newPage({ viewport: { width: 1000, height: 100 }, deviceScaleFactor: 2 }); await p.setContent(`<style>${css}</style>${html}`); const over = await p.evaluate(() => [...document.querySelectorAll('.g')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().left < 0).length); if (over) console.log(name, 'is too wide', over); await p.screenshot({ path: path.join(process.argv[2], name + '.png'), fullPage: true }); })); await b.close(); })();
