// The pictures of 27.12 13:33: Danny asked for one look over everything that is closed until now, and for questions wherever something does not fit. Drawn from tools/even_rules.js, the law since 28.12 16:33, on a copy: nothing here is in the lab. The pictures of ideas that were dropped are in the history of this file
// Usage, from the root of the repository: node tools/closed_pictures.js outdir [only this page]
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), { letter, ALL, gap, space } = require('./even_rules'), out = process.argv[2], only = process.argv[3], INK = '#161616', N = x => +x.toFixed(3);
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1780, height: 900 }, deviceScaleFactor: 2 });
  const svg = (z, u, more = '') => `<svg viewBox="0 0 ${N(z.W)} 15" style="width:${N(z.W * u)}px;height:${N(15 * u)}px"><path d="${z.body}" fill="${INK}"/>${z.cut.map(d => `<path d="${d}" fill="#fff"/>`).join('')}${z.raw || ''}${more}</svg>`;
  // א ג are at 700 only, as he drew them, so they come from the lab
  const lab = await b.newPage(); await lab.goto('file://' + path.join(__dirname, '../lab/index.html')); await lab.waitForFunction(() => typeof M !== 'undefined' && Object.keys(M).length > 0);
  const DRAWN = await lab.evaluate(([D, INK]) => { S.ol = 0; return Object.fromEntries(['א', 'ג'].map(n => { M[n] = sound(D[n]); tie(n); return [n, { W: M[n].w, body: '', cut: [], raw: ink(n, shape(T[n], opt('font', n).L, .75, 0), '#8a8a8a') }]; })); }, [JSON.parse(fs.readFileSync(path.join(__dirname, '../lab/data/letters.json'), 'utf8')), INK]); await lab.close();
  const line = (t, k, q, u, o = {}, W = 13, f = letter) => `<div style="display:flex">${[...t].map((n, i) => svg(f(n, k, q, W, o.h, o.con ?? .5), u) + (i < t.length - 1 ? `<i style="width:${N(gap(n, t[i + 1], k, W) * u)}px"></i>` : '')).join('')}</div>`;
  const say = (t, k, q, u, o) => `<div style="display:flex;gap:${N(space(k) * u)}px">${t.split(' ').map(x => line(x, k, q, u, o)).join('')}</div>`;
  const row = (label, body, w = 70, top = 22) => `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:${top}px"><div class="q" style="width:${w}px">${label}</div>${body}</div>`;
  const page = async (name, body) => { if (only && only !== name) return; await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:28px/1.3 Heebo,'Noto Sans Hebrew',sans-serif}main{width:1780px;padding:16px 20px 22px}svg{display:block;overflow:visible}h2{font-size:52px;margin-bottom:12px}section+section{margin-top:54px}.q{color:#555;font-size:48px}</style><main>${body}</main>`); await p.locator('main').screenshot({ path: path.join(out, name + '.png') }); };
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  await page('done-all', NINE.map((k, j) => row(k + '00', line(ALL, k, 0, 11.6), 130, j ? 26 : 0)).join(''));
  // the other places of the sliders. q .5 is Balance 100
  const places = l => l.map(([name, q, o]) => `<section><h2>${name}</h2>${[3, 5, 7, 9].map((k, j) => row(k + '00', line(ALL, k, q, 11.6, o), 130, j ? 26 : 8)).join('')}</section>`).join('');
  await page('done-contrast', places([['Contrast 0', 0, { con: 0 }], ['Contrast 100', 0, { con: 1 }]]));
  await page('done-balance', places([['Balance 100, Contrast 0', .5, { con: 0 }], ['Balance 100, Contrast 50', .5, { con: .5 }]]));
  await page('done-height', places([0, 100].map(h => [`Gravity ${h}, Balance 100, Contrast 50`, .5, { h: 1 - h / 100, con: .5 }])));
  await page('done-words', NINE.map((k, j) => row(k + '00', say('מתנות כתר סתם חתונות', k, 0, 6.5), 130, j ? 24 : 0)).join(''));
  await page('done-small', [40, 26, 16].map((h, i) => `<section style="margin-top:${i ? 34 : 0}px"><div class="q">גובה ${h} פיקסלים</div>${[3, 5, 7, 9].map(k => `<div style="display:flex;align-items:center;margin-top:14px"><div style="width:130px;color:#555;font-size:44px">${k}00</div>${say('מתנות סתם כתר חתונות דומות סודות נוחות מכרתם', k, 0, h / 15)}</div>`).join('')}</section>`).join(''));
  await page('done-width', [9, 13, 17].map((W, i) => `<section style="margin-top:${i ? 44 : 0}px"><h2>רוחב ${W}${W === 13 ? ', הרגיל' : ''}</h2>${[4, 7].map((k, j) => row(k + '00', line(ALL, k, 0, 9.4, {}, W), 80, j ? 20 : 6)).join('')}</section>`).join(''));
  // for the spec, chapter 6: the 12 letters at 700. א and ג are still as he drew them, so they stand apart, in grey
  await page('spec-700', `<div style="display:flex;justify-content:space-between;align-items:flex-end">${line(ALL, 7, 0, 11, { con: 0 })}<div style="display:flex;gap:11px">${['א', 'ג'].map(n => svg(DRAWN[n], 11)).join('')}</div></div>`);
  await b.close(); })();
