// Pictures of what is still uneven between the weights (29.12 14:25), the font of today beside tools/proposal_even.js. Usage: node tools/even_pictures.js outdir
const now = require('./even_rules'), P = require('./proposal_even'), Y = require('./proposal_ways'), { chromium } = require('playwright'), path = require('path'), N = x => +x.toFixed(3), NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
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
// letters on the grid of quarters, the edges that a law puts beside it in colour
const net = (n, law, k, u, c) => { const [z, m] = at(law, n, k), L = ['', '']; for (let i = 0; i <= 4 * z.W + .01; i++) L[+!(i % 4)] += `M${N(z.W - i / 4)} 0V15`; for (let j = 0; j <= 60; j++) L[+!(j % 4)] += `M0 ${j / 4}H${N(z.W)}`; const off = x => Math.abs(4 * x - Math.round(4 * x)) > .001, V = (n === 'כ' ? [[m.r, 0]] : [[m.end - m.a, 0], [m.W, 0], [m.end - m.a - m.d, 0]]).filter(([x]) => law !== now || off(x));
  return `<svg viewBox="-.2 -.2 ${N(z.W + .4)} 15.4" style="width:${N((z.W + .4) * u)}px;height:${N(15.4 * u)}px"><path d="${z.body}" fill="#c9c9c5"/>${z.cut.filter(Boolean).map(d => `<path d="${d}" fill="#fff"/>`).join('')}<path d="${L[0]}" stroke="#777" stroke-width=".025" fill="none"/><path d="${L[1]}" stroke="#333" stroke-width=".06" fill="none"/><path d="${V.map(([x]) => `M${N(z.W - x)} ${x === m.end - m.a - m.d ? m.R : 0}V${x === m.end - m.a - m.d ? N(m.R + m.h) : 15}`).join('')}" stroke="${c}" stroke-width=".17" fill="none"/></svg>`; };
const FOUR = [['היום', now], ['1', Y.ends], ['2', Y.one], ['3', Y.eye]];
// the steps as bars: how much the measure moves in every step
const bars = (n, get) => { const all = FOUR.map(([a, l]) => [a, NINE.map(k => get(at(l, n, k)[1]))].concat([0])); return `<div class="o" style="align-items:flex-end">${all.map(([a, v]) => `<div class="c" style="flex-direction:column;align-items:center"><svg viewBox="0 0 8 2.4" style="width:190px;height:57px">${v.slice(1).map((x, i) => { const d = Math.abs(x - v[i]) * 1.15; return `<rect x="${i + .1}" y="${N(2.4 - d)}" width=".8" height="${N(d)}" fill="${a === 'היום' ? OLD : NEW}"/>`; }).join('')}</svg><div style="font-size:28px">${a}</div></div>`).join('')}</div>`; };
const KAF = [['היום', now], ['א', Y.pick], ['ב', Y.kaf9]];
const TEN = [...NINE, 10];
const PAGES = {
  'last-kaf': [['היום', now], ['הצעה', Y.last]].map(([a, l]) => row(a, l, 'כ', TEN, 6.1)).join('') + foot(TEN),
  'last-legs': ['ו', 'ד', 'ר'].map(n => [['היום', now], ['הצעה', Y.last], ...(n === 'ר' ? [['רחבה', Y.wide]] : [])].map(([a, l]) => row(a, l, n, TEN, 5.9)).join('')).join('<hr>') + foot(TEN),
  'last-words': said([7, 8, 9, 10], 'חכם ורד סוכר', 6, [['היום', now], ['הצעה', Y.last], ['רחבה', Y.wide]]),
  'pick-kaf': KAF.map(([a, l]) => row(a, l, 'כ', NINE, 6.8)).join('') + foot(NINE),
  'pick-kaf-near': said([5, 7, 9], 'חכם סכר', 7.4, KAF),
  'pick-slit': ['ו', 'ר', 'ד'].map(n => [['היום', now, OLD], ['קודם', Y.ends, NEXT], ['הצעה', Y.pick, NEW]].map(([a, l, c]) => row(a, l, n, NINE, 6.6, c, TINT.slit)).join('')).join('<hr>') + foot(NINE),
  'pick-words': said([2, 4, 5, 7, 8, 9], 'חתם מכר ורוד סוכן'.replace('ן', 'נ'), 4.4, [['היום', now], ['הצעה', Y.pick]]),
  'way-letters': ['ח', 'כ', 'ר', 'ו'].map(n => FOUR.map(([a, l]) => row(a, l, n, NINE, 6.6)).join('')).join('<hr>') + foot(NINE),
  'way-steps': [['הגזע של כ', 'כ', m => m.r], ['הגזע של ר', 'ר', m => m.end - m.a], ['הרוחב של ו', 'ו', m => m.W], ['הלבן של ח', 'ח', m => m.x - m.l]].map(([t, n, f]) => `<h2>${t}</h2>${bars(n, f)}`).join(''),
  'way-words': said([2, 4, 5, 7, 8, 9], 'חתם מכר סוד', 6, FOUR),
  'even-grid': `<div class="o"><div class="c"><h2>היום</h2></div><div class="c"><h2>הצעה</h2></div></div><div class="o">${[[now, OLD], [P.grid, NEW]].map(([l, c]) => `<div class="c" style="gap:22px">${['כ', 'ו'].map(n => net(n, l, 6, 23, c)).join('')}</div>`).join('')}</div>`,
  'even-mem': row('היום', now, 'מ', NINE, 6.4, OLD, TINT.מ) + row('הצעה', P.mem, 'מ', NINE, 6.4, NEW, TINT.מ) + foot(NINE),
  'even-slit': ['ר', 'ו'].map(n => row('היום', now, n, NINE, 7.4, OLD, TINT.slit) + row('א', P.tall, n, NINE, 7.4, NEW, TINT.slit) + row('ב', P.flat, n, NINE, 7.4, NEXT, TINT.slit)).join('<hr>') + foot(NINE),
  'even-legs': ['ר', 'ד', 'ו', 'נ'].map(n => row('היום', now, n, NINE, 7) + row('הצעה', P.legs, n, NINE, 7)).join('<hr>') + foot(NINE),
  'even-legs-price': said([4, 5, 6], 'חרד סוכר', 7.4, [['היום', now], ['הצעה', P.legs]]),
  'even-rounds': [['ח', [6, 7, 8, 9]], ['ס', [6, 7, 8, 9]]].map(([n, ks]) => row('היום', now, n, ks, 13.5) + row('הצעה', P.rounds, n, ks, 13.5) + foot(ks)).join('<hr>'),
  'even-words': said([2, 3, 4, 5, 7, 8, 9], 'מכר ורוד סוכות', 5, two) };
const css = `*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:32px/1.25 Heebo,'Noto Sans Hebrew',sans-serif;padding:8px 0}svg{display:block;flex:none}.g{display:flex}b{font-weight:500;color:#555;width:86px;flex:none}.o{display:flex;align-items:center;margin:16px 0}.c{flex:1;display:flex;justify-content:center}.n{font-size:27px;color:#555;margin-bottom:0}hr{border:0;border-top:2px solid #e2e2df;margin:30px 0}h2{font-size:34px;font-weight:600;margin:36px 0 6px}h2:first-of-type{margin-top:0}`;
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(PAGES).map(async ([name, html]) => { const p = await b.newPage({ viewport: { width: 1000, height: 100 }, deviceScaleFactor: 2 }); await p.setContent(`<style>${css}</style>${html}`); if (await p.evaluate(() => document.body.scrollWidth > 1000 || [...document.querySelectorAll('svg')].some(e => e.getBoundingClientRect().left < 0))) console.log(name, 'is too wide'); await p.screenshot({ path: path.join(process.argv[2], name + '.png'), fullPage: true }); })); await b.close(); })();
