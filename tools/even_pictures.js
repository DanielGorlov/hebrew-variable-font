// Pictures of what is still uneven between the weights (29.12 14:25), the font of today beside tools/proposal_even.js. Usage: node tools/even_pictures.js outdir
const now = require('./even_rules'), P = require('./proposal_even'), { chromium } = require('playwright'), path = require('path'), N = x => +x.toFixed(3), NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// tint paints a part of the white, so that the eye finds it
const svg = (z, u, tint = '') => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${N(15 * u)}px"><path d="${z.body}" fill="#161616"/>${z.cut.filter(Boolean).map(d => `<path d="${d}" fill="#fff"/>`).join('')}${tint}</svg>`;
const box = (x, y, w, h, c) => w > .01 && h > .01 ? `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" fill="${c}"/>` : '';
const at = (law, n, k) => [law.letter(n, k, 0, 13, .5, .5), law.nums(n, k, 0, 13, .5, .5)];
const TINT = { מ: (m, c, k) => k < 9 ? box(m.sl, m.end, m.sr - m.sl, 15 - m.end, c) : '', slit: (m, c) => m.d ? `<path d="M${N(m.a)} ${N(m.R)}h${N(m.d)}v${N(m.h - m.c)}${m.c ? `a${N(m.c)} ${N(m.c)} 0 0 1 ${N(-m.c)} ${N(m.c)}` : ''}H${N(m.a)}Z" fill="${c}"/>` : '' };
const row = (name, law, n, ks, u, c, t) => `<div class="o"><b>${name}</b>${ks.map(k => { const [z, m] = at(law, n, k); return `<div class="c">${svg(z, u, c ? t(m, c, k) : '')}</div>`; }).join('')}</div>`, foot = ks => `<div class="o n"><b></b>${ks.map(k => `<div class="c">${k}00</div>`).join('')}</div>`;
const OLD = '#e8590c', NEW = '#1f6feb', NEXT = '#2f9e44';
const words = (t, k, u, law) => `<div class="g">${[...t].map((n, i) => n === ' ' ? `<i style="width:${N(law.space(k, 13) * u)}px"></i>` : svg(at(law, n, k)[0], u) + (t[i + 1] && t[i + 1] !== ' ' ? `<i style="width:${N(law.gap(n, t[i + 1], k, 13) * u)}px"></i>` : '')).join('')}</div>`;
const said = (ks, t, u, laws) => ks.map(k => `<h2>Weight ${k}00</h2>${laws.map(([a, l]) => `<div class="o"><b>${a}</b>${words(t, k, u, l)}</div>`).join('')}`).join('');
const two = [['היום', now], ['הצעה', P]];
const PAGES = {
  'even-mem': row('היום', now, 'מ', NINE, 6.4, OLD, TINT.מ) + row('הצעה', P.mem, 'מ', NINE, 6.4, NEW, TINT.מ) + foot(NINE),
  'even-slit': ['ר', 'ו'].map(n => row('היום', now, n, NINE, 7.4, OLD, TINT.slit) + row('א', P.tall, n, NINE, 7.4, NEW, TINT.slit) + row('ב', P.flat, n, NINE, 7.4, NEXT, TINT.slit)).join('<hr>') + foot(NINE),
  'even-legs': ['ר', 'ד', 'ו', 'נ'].map(n => row('היום', now, n, NINE, 7) + row('הצעה', P.legs, n, NINE, 7)).join('<hr>') + foot(NINE),
  'even-legs-price': said([4, 5, 6], 'חרד סוכר', 7.4, [['היום', now], ['הצעה', P.legs]]),
  'even-rounds': [['ס', [1, 2, 3]], ['ח', [6, 7, 8, 9]]].map(([n, ks]) => row('היום', now, n, ks, 13.5) + row('הצעה', P.rounds, n, ks, 13.5) + foot(ks)).join('<hr>'),
  'even-words': said([2, 3, 4, 5, 7, 8, 9], 'מכר ורוד סוכות', 5, two) };
const css = `*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:32px/1.25 Heebo,'Noto Sans Hebrew',sans-serif;padding:8px 0}svg{display:block;flex:none}.g{display:flex}b{font-weight:500;color:#555;width:86px;flex:none}.o{display:flex;align-items:center;margin:16px 0}.c{flex:1;display:flex;justify-content:center}.n{font-size:27px;color:#555;margin-bottom:0}hr{border:0;border-top:2px solid #e2e2df;margin:30px 0}h2{font-size:34px;font-weight:600;margin:36px 0 6px}h2:first-of-type{margin-top:0}`;
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([name, html]) => { const p = await b.newPage({ viewport: { width: 1000, height: 100 }, deviceScaleFactor: 2 }); await p.setContent(`<style>${css}</style>${html}`); if (await p.evaluate(() => document.body.scrollWidth > 1000 || [...document.querySelectorAll('svg')].some(e => e.getBoundingClientRect().left < 0))) console.log(name, 'is too wide'); await p.screenshot({ path: path.join(process.argv[2], name + '.png'), fullPage: true }); })); await b.close(); })();
