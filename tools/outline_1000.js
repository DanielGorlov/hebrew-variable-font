// Examples of 25.12, 12:10, for his principle: at 1000 a letter is read from its outline alone, and a slit stays only where two letters would look the same without it (ח and ם).
// Nothing here is in the letters yet. מ at 900 has only its slit; at 1000 it is full, with a round lower right corner. ס and ם have no 900 yet, and א ג ת no 1000, so theirs are drawn here.
// Usage, from the root of the repository: node tools/outline_1000.js now.json with-slit-900.json out.png (the balance is 25)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), [A, Z] = process.argv.slice(2, 4).map(f => JSON.parse(fs.readFileSync(f)));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const d = await p.evaluate(([A, Z]) => { const Q = .25, wrap = (w, x) => `<svg viewBox="-.2 -.2 ${w + .4} 15.4" style="--w:${w + .4}">${x}</svg>`, at = (n, k) => { const t = (k - 1) / 8; return val(n, opt('font', n), t, snapB(t, bFor(Q, Math.min(1, t)))); };
    for (const n in A) { M[n] = A[n]; tie(n); } opt('font', 'מ').L[9] = JSON.parse(JSON.stringify(Z['מ'].o.find(o => o.i === 'font').L[9])); tie('מ');
    const svg = (n, k, x = '') => wrap(M[n].w, ink(n, at(n, k)) + x), full = r => wrap(11, `<path d="M0 0H11V${15 - r}A${r} ${r} 0 0 1 ${11 - r} 15H0V5A3 3 0 0 1 3 2H0Z"/>`), win = '<rect class="w" x="7.1" y="2.1" width=".8" height="4.8"/>';
    // the white that closes at 1000: only what is inside the letter, never what opens to its side
    const shut = { א: '<path d="M.5 4H5V15H.5Z"/>', ג: '<path d="M3 4H5.5V15H3Z"/>', ת: '<path d="M2 2H6.5V15H2Z"/>' }, ten = n => n === 'מ' ? full(4) : svg(n, 10, shut[n] || ''), nine = n => svg(n, 'סם'.includes(n) ? 10 : 9, 'סם'.includes(n) ? win : ''), of = (s, f) => [...s].map(f);
    return { mem: [...[7, 8, 9].map(k => svg('מ', k)), full(4)], four: { 900: of('חמסם', nine), 1000: of('חמסם', ten) }, r: [3, 4, 5, 6].map(full), all: [of('אגדוחכ', ten), of('מםנסרת', ten)], open: of('אגת', n => svg(n, 10)), shut: of('אגת', ten), words: ['מחסום', 'חם', 'סם', 'מס', 'תמר'].map(w => of(w, ten)) }; }, [A, Z]);
  const row = (t, a) => `<b>${t}</b>${a.map(s => `<div>${s}</div>`).join('')}`, heads = a => `<i></i>${a.map(k => `<span>${k}</span>`).join('')}`, line = (a, h) => `<div class="s" style="--h:${h}px">${a.join('')}</div>`;
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}html,body{height:auto!important;overflow:visible!important}body{direction:rtl;font:22px/1.4 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:980px;padding:30px 34px}svg{display:block;width:100%}svg g,svg path{fill:#161616;stroke:#161616;stroke-width:.2}.w{fill:#fff}
    .g{display:grid;grid-template-columns:90px repeat(4,1fr);gap:18px 44px;align-items:center;text-align:center}.g span{color:#555}.g b{text-align:right}h2{text-align:right;font-size:28px;margin:48px 0 18px}h2:first-of-type{margin-top:0}
    .t{display:flex;align-items:center;gap:44px;margin-bottom:26px}.t b{width:90px;flex:none}.s{display:flex;gap:calc(var(--h)*.075)}.s svg{height:var(--h);width:calc(var(--h)*var(--w)/15.4)}.far{gap:26px}</style><main>
    <h2>מ לפי ההצעה</h2><div class="g">${heads([700, 800, 900, 1000])}${row('', d.mem)}</div>
    <h2>גודל העיגול של מ ב-1000</h2><div class="g">${heads([3, '4, כמו ב-ס וב-כ', 5, 6])}${row('', d.r)}</div>
    <h2>ארבע האותיות יחד</h2><div class="g">${heads(['ח', 'מ', 'ס', 'ם'])}${[900, 1000].map(k => row(k, d.four[k])).join('')}</div>
    <h2>כל האותיות ב-1000</h2>${d.all.map(a => `<div class="t"><div class="s far" style="--h:150px">${a.join('')}</div></div>`).join('')}
    <h2>א, ג, ת ב-1000</h2><div class="t"><b>עם החריץ</b>${line(d.open, 150).replace('class="s"', 'class="s far"')}</div><div class="t"><b>בלי החריץ</b>${line(d.shut, 150).replace('class="s"', 'class="s far"')}</div>
    <h2>במילים, ב-1000</h2>${[72, 36, 20].map(h => `<div class="t" style="gap:${h * .55}px">${d.words.map(a => line(a, h)).join('')}</div>`).join('')}</main>`);
  await p.setViewportSize({ width: 980, height: await p.evaluate(() => Math.ceil(document.querySelector('main').getBoundingClientRect().bottom) + 30) }); await p.screenshot({ path: process.argv[4] }); await b.close(); })();
