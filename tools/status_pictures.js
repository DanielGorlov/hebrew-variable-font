// For the page of pictures: all-widths, the narrow and the wide of all ten letters, and the font before and after its last change (tools/before.js, tools/even_rules.js). change-all and change-words, the change in general. fix-…, each place that was wrong, before and after
// Usage, from the root of the repository: node tools/status_pictures.js outdir
// The canvas is 1000 wide and the words on it are large, so that they can be read on a telephone too
const L = { now: require('./even_rules'), before: require('./before'), kaf: require('./before_kaf'), roof: require('./before_roof'), notch: require('./before_notch'), ten: require('./proposal_nun_kaf').ten, nine: require('./proposal_nun_kaf').nine, eight: require('./proposal_nun_kaf').eight }, { chromium } = require('playwright'), path = require('path'), N = x => +x.toFixed(3), ALL = L.now.ALL;
const svg = (z, u) => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${N(15 * u)}px"><path d="${z.body}" fill="#161616"/>${z.cut.filter(Boolean).map(d => `<path d="${d}" fill="#fff"/>`).join('')}</svg>`;
const line = (law, t, k, u, { q = 0, h = .5, con = .5, W = 13 } = {}) => `<div class="g">${[...t].map((n, i) => n === ' ' ? `<i style="width:${N(law.space(k, W) * u)}px"></i>` : svg(law.letter(n, k, q, W, h, con), u) + (t[i + 1] && t[i + 1] !== ' ' ? `<i style="width:${N(law.gap(n, t[i + 1], k, W) * u)}px"></i>` : '')).join('')}</div>`;
// one above the other, for a long line: every state with its name, then before and after
const over = (name, t, k, u, o) => `<h2>${name}</h2>${['before', 'now'].map(l => `<div class="o"><b>${l === 'now' ? 'אחרי' : 'לפני'}</b>${line(L[l], t, k, u, o)}</div>`).join('')}`;
// side by side, for a short one: a row for every weight, before on the right and after on the left
const beside = (t, ks, u, o, two = ['before', 'now'], names = ['לפני', 'אחרי']) => `<div class="s h"><b></b>${names.map(x => `<div>${x}</div>`).join('')}</div>` + ks.map(k => `<div class="s"><b>${k}00</b>${two.map(l => `<div>${line(L[l], t, k, u, o)}</div>`).join('')}</div>`).join('');
// ו with the part of its roof that hangs in the air, over the stem and over the slit together, and its length in cubes
const half = x => { const n = Math.round(8 * x), f = ' ⅛¼⅜½⅝¾⅞'[n % 8].trim(); return Math.floor(n / 8) + f; };
const free = (law, k, u, c) => { const z = law.letter('ו', k, 0, 13, .5, .5), m = law.nums('ו', k, 0, 13, .5, .5), o = m.a + m.d, C = 8.6;
  return `<svg viewBox="${N(m.W - C)} -3.6 ${C} 18.6" style="width:${N(C * u)}px;height:${N(18.6 * u)}px"><path d="${z.body}" fill="#161616"/>${z.cut.filter(Boolean).map(p => `<path d="${p}" fill="#fff"/>`).join('')}<rect width="${N(o)}" height="${N(m.R)}" fill="${c}"/><path d="M.07 -.8H${N(o - .07)}M.07 -1.2V-.4M${N(o - .07)} -1.2V-.4" stroke="${c}" stroke-width=".15"/><text x="${N(o / 2)}" y="-1.5" text-anchor="middle" direction="ltr" font-size="2.6" font-weight="600" fill="${c}">${half(o)}</text></svg>`; };
// נ with the length of its roof
const roofed = (law, k, u, c) => { const z = law.letter('נ', k, 0, 13, .5, .5), m = law.nums('נ', k, 0, 13, .5, .5), C = 10; return `<svg viewBox="0 -3.6 ${C} 18.6" style="width:${N(C * u)}px;height:${N(18.6 * u)}px"><path d="${z.body}" fill="#161616"/>${z.cut.filter(Boolean).map(p => `<path d="${p}" fill="#fff"/>`).join('')}<path d="M${N(m.x0 + .07)} -.8H9.93M${N(m.x0 + .07)} -1.2V-.4M9.93 -1.2V-.4" stroke="${c}" stroke-width=".15"/><text x="${N((m.x0 + 10) / 2)}" y="-1.5" text-anchor="middle" direction="ltr" font-size="2.6" font-weight="600" fill="${c}">${half(m.W - m.x0)}</text></svg>`; };
// one letter in five weights, before above and after below
const two = (f, w) => ['roof', 'now'].map(l => `<div class="o"><b style="width:104px;color:#161616">${l === 'now' ? 'אחרי' : 'לפני'}</b>${[1, 3, 5, 7, 9].map(k => `<div>${f(l, k)}</div>`).join('')}</div>`).join('') + `<div class="o"><b style="width:104px"></b>${[1, 3, 5, 7, 9].map(k => `<div style="width:${w}px;text-align:center;font-size:28px">${k}00</div>`).join('')}</div>`;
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
  // the last change, 29.12 13:52: the slit of ו ר ד, and the roofs of ו and נ
  'roof-letters': beside('נורד', NINE, 8.4, {}, ['roof', 'now']),
  // why the roof of ו looked long (13:22): all that hangs in the air, up to the neck
  'roof-free': two((l, k) => free(L[l], k, 19, l === 'now' ? '#1f6feb' : '#e8590c'), 163),
  'roof-nun': two((l, k) => roofed(L[l], k, 16.4, l === 'now' ? '#1f6feb' : '#e8590c'), 164),
  'roof-price': beside('חור', [1, 2, 8, 9], 10, {}, ['roof', 'now']),
  'roof-words': [1, 3, 5, 7, 9].map(k => `<h2>Weight ${k}00</h2>${['roof', 'now'].map(l => `<div class="o"><b>${l === 'now' ? 'אחרי' : 'לפני'}</b>${line(L[l], 'נס נורד חנוכ', k, 5.4)}</div>`).join('')}`).join(''),
  // the proposal of 29.12 for נ by the logic of כ (tools/proposal_nun_kaf.js): beside כ in every weight, in words, and at the ends of the other sliders
  ...(R => ({ 'nunkaf-steps': (T => [['כ', 'כ', 'now'], ...R.map(([a, l]) => [a, 'נ', l])].map(([a, c, l]) => `<div class="o"><b>${a}</b>${T.map(k => `<div style="width:75px">${svg(L[l].letter(c, k, 0, 13, .5, .5), 6)}</div>`).join('')}</div>`).join('') + `<div class="o"><b></b>${T.map(k => `<div style="width:75px;text-align:center;font-size:28px">${k}00</div>`).join('')}</div>`)([...NINE, 10]),
    'nunkaf-words': [3, 5, 7, 9, 10].map(k => `<h2>Weight ${k}00</h2>${R.map(([a, l]) => `<div class="o"><b>${a}</b>${line(L[l], 'חנוכת נסכם', k, 5)}</div>`).join('')}`).join(''),
    'nunkaf-axes': [['Width הכי צר', { W: 9 }], ['Width הכי רחב', { W: 17 }], ['Contrast 0', { con: 0 }], ['Contrast 100', { con: 1 }], ['Balance 100', { q: .5 }], ['Gravity 0', { h: 1 }], ['Gravity 100', { h: 0 }]].map(([t, o]) => `<h2><bdi>${t}</bdi></h2>${R.map(([a, l]) => `<div class="o"><b>${a}</b>${[3, 6, 9].map(k => `<div style="width:270px">${line(L[l], 'סכנ', k, o.W === 17 ? 5 : 6, o)}</div>`).join('')}</div>`).join('')}`).join('') }))([['היום', 'now'], ['10', 'ten'], ['9', 'nine'], ['8', 'eight']]),
  // כ before and after 29.12 20:56: the stem of ח in every weight, and at 1000 a notch of one cube
  'notch-kaf': (T => ['notch', 'now'].map(l => `<div class="o"><b>${l === 'now' ? 'אחרי' : 'לפני'}</b>${T.map(k => `<div style="width:72px">${svg(L[l].letter('כ', k, 0, 13, .5, .5), 6)}</div>`).join('')}</div>`).join('') + `<div class="o"><b></b>${T.map(k => `<div style="width:72px;text-align:center;font-size:28px">${k}00</div>`).join('')}</div>`)([...NINE, 10]),
  'notch-words': [5, 7, 9, 10].map(k => `<h2>Weight ${k}00</h2>${['notch', 'now'].map(l => `<div class="o"><b>${l === 'now' ? 'אחרי' : 'לפני'}</b>${line(L[l], 'חכם סוכר מכתר', k, 5.2)}</div>`).join('')}`).join(''),
  // כ before and after 29.12 11:58
  'kaf-steps': beside('סכםנ', [1, 3, 5, 7, 8, 9, 10], 7.6, {}, ['kaf', 'now']),
  'kaf-words': [3, 5, 7, 9, 10].map(k => `<h2>Weight ${k}00</h2>${['kaf', 'now'].map(l => `<div class="o"><b>${l === 'now' ? 'אחרי' : 'לפני'}</b>${line(L[l], 'כתר סוכות מכר', k, 5.4)}</div>`).join('')}`).join(''),
  'change-price': `<div class="s h"><div>לפני: גזע <bdi dir="ltr">4½</bdi></div><div>אחרי: גזע <bdi dir="ltr">4¾</bdi></div></div><div class="s">${['before', 'now'].map(l => { const z = L[l].letter('ח', 4), u = 32, g = [...Array(27)].map((_, i) => `<path d="M${i / 2} 0V15" stroke="${i % 2 ? '#bbb' : '#777'}" stroke-width="${i % 2 ? .03 : .05}"/>`).join(''); return `<div><svg viewBox="0 0 13 15" style="width:${13 * u}px;height:${15 * u}px"><path d="${z.body}" fill="#cfcfcf"/>${z.cut.map(d => `<path d="${d}" fill="#fff"/>`).join('')}${g}<path d="M${z.stems[0]} 4V15" stroke="#d1560a" stroke-width=".16"/></svg></div>`; }).join('')}</div>`,
  'all-widths': [['Width 69, הכי צר', 9], ['Width 131, הכי רחב', 17]].map(([t, W]) => `<h2>${t}</h2>${[1, 2, 3, 5, 7, 9].map(k => `<div class="o"><b>${k}00</b>${line(L.now, ALL, k, W === 9 ? 7.6 : 4.6, { W })}</div>`).join('')}`).join('') };
const css = `*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:34px/1.25 Heebo,'Noto Sans Hebrew',sans-serif;padding:8px 0}svg{display:block;flex:none;overflow:visible}.g{display:flex}b{font-weight:500;color:#555}.o{display:flex;gap:16px;align-items:center;margin:14px 0}.o b{width:86px;flex:none}.s{display:grid;grid-template-columns:86px 1fr 1fr;gap:24px;align-items:center;margin:20px 0}.s:has(>:nth-child(2):last-child){grid-template-columns:1fr 1fr}.t{grid-template-columns:70px repeat(3,1fr)!important;gap:16px;margin:16px 0}.h{font-weight:600;margin-top:0}h2{font-size:36px;font-weight:600;margin:46px 0 8px}h2:first-of-type{margin-top:0}`;
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([name, html]) => { const p = await b.newPage({ viewport: { width: 1000, height: 100 }, deviceScaleFactor: 2 }); await p.setContent(`<style>${css}</style>${html}`); const over = await p.evaluate(() => [...document.querySelectorAll('.g')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().left < 0).length); if (over) console.log(name, 'is too wide', over); await p.screenshot({ path: path.join(process.argv[2], name + '.png'), fullPage: true }); })); await b.close(); })();
