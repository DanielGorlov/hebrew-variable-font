// A proposal for ח, from what was learned on מ (Daniel, 25.12, 12:34): at 1000 the slit stays only under the guide line, as in the 900 of מ, and near the flipped end the right stem stays straight.
// Usage, from the root of the repository: node tools/het_like_mem.js letters.json out.png. It draws on a copy and changes no letter
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), A = JSON.parse(fs.readFileSync(process.argv[2]));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const d = await p.evaluate(A => { for (const n in A) { M[n] = A[n]; tie(n); }
    // the points of the left side of the right stem, from the bottom to the roof
    const side = { ח: [8, 4], מ: null }, box = (w, x) => `<svg viewBox="-.1 -.2 ${w + .2} 15.4" style="--w:${w + .2}">${x}</svg>`;
    const state = (n, k, q) => { const t = (k - 1) / 8, u = Math.min(1, t); return val(n, opt('font', n), t, snapB(t, bFor(q, u))); };
    const now = (n, k, q = .25) => box(M[n].w, ink(n, state(n, k, q)));
    const next = (n, k, q = .25) => { const v = state(n, k, q).slice(); if (n !== 'ח') return now(n, k, q); const [l, s] = numsOf(n, v);
      if (k === 10) return box(11, `<path d="M0 0H11V15H${l + 1}V${lineAt(10)}H${l}V15H0V5A3 3 0 0 1 3 2H0Z"/>`);
      for (const i of side.ח) { v[2 * i] = l + s; v[2 * i + 1] = 2; } return box(11, ink(n, v)); };
    const both = f => [f(now), f(next)];
    return { line: lineAt(10), steps: both(g => [800, 900, 1000].map(k => g('ח', k / 100))), thou: both(g => [0, .25, .5, .75, 1].map(q => g('ח', 10, q))), end: both(g => [[8, 1], [9, .8125], [9, .875], [9, .9375], [9, 1]].map(([k, q]) => g('ח', k, q))),
      words: both(g => ['סוחר', 'נחמד', 'חמם'].map(w => [...w].map(n => g(n, 10)))) }; }, A);
  const T = ['עכשיו', 'הצעה'], rows = a => a.map((r, i) => `<b>${T[i]}</b>${r.map(s => `<div>${s}</div>`).join('')}`).join(''), heads = a => `<i></i>${a.map(k => `<span>${k}</span>`).join('')}`, grid = (h, a) => `<div class="g" style="grid-template-columns:90px repeat(${h.length},1fr)">${heads(h)}${rows(a)}</div>`;
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}html,body{height:auto!important;overflow:visible!important}body{direction:rtl;font:22px/1.4 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:1060px;padding:30px 34px}svg{display:block;height:200px;width:calc(200px*var(--w)/15.4);margin:auto;overflow:visible}svg g,svg path{fill:#161616;stroke:#161616;stroke-width:.2}
    .g{display:grid;gap:16px 30px;align-items:center;text-align:center}.g span{color:#555}.g b{text-align:right}h2{text-align:right;font-size:28px;margin:52px 0 18px}h2:first-of-type{margin-top:0}
    .w{display:grid;grid-template-columns:90px 1fr;align-items:center;gap:20px 30px}.t{display:flex;flex-wrap:wrap;gap:calc(var(--h)*.5)}.s{display:flex;gap:calc(var(--h)*.8/15.4)}.s svg{height:var(--h);width:calc(var(--h)*var(--w)/15.4);margin:0}</style><main>
    <h2>1. ח ב-1000, במילים</h2><div class="w">${[96, 40].map(h => d.words.map((l, i) => `<b>${T[i]}</b><div class="t" style="--h:${h}px">${l.map(a => `<div class="s">${a.join('')}</div>`).join('')}</div>`).join('')).join('')}</div>
    <h2>ח מ-800 עד 1000, באיזון 25</h2>${grid([800, 900, 1000], d.steps)}
    <h2>ח ב-1000, בכל האיזונים</h2>${grid([0, 25, 50, 75, 100].map(x => 'איזון ' + x), d.thou)}
    <h2>2. ח ליד הקצה ההפוך</h2>${grid(['800, איזון 100', '900, איזון 81', '900, איזון 88', '900, איזון 94', '900, איזון 100'], d.end)}</main>`);
  await p.setViewportSize({ width: 1060, height: await p.evaluate(() => Math.ceil(document.querySelector('main').getBoundingClientRect().bottom) + 30) }); await p.screenshot({ path: process.argv[3] }); await b.close(); })();
