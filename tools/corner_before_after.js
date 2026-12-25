// One corner, before and after: the inner corner of ח and מ at 700 near the roof, 2 cubes and 2.5, first close up on the cubes and then as whole letters. Two columns, to be read on a phone.
// Usage, from the root of the repository: node tools/corner_before_after.js letters.json out.png. It draws on a copy and changes no letter
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), A = JSON.parse(fs.readFileSync(process.argv[2]));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 760, height: 900 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const d = await p.evaluate(A => { for (const n in A) { M[n] = A[n]; tie(n); } const k = 7, t = .75, at = (n, r) => M[n].kd.find(q => q[0] === r)?.[1];
    const put = (n, x) => { const l = opt('font', n), now = r1(radius(T[n], l.L[k][0].v, at(n, 'up'))); if (now !== x) rowTo(n, 'up', k, now, x); }, st = n => val(n, opt('font', n), t, snapB(t, bFor(.25, t)));
    const num = (n, r) => at(n, r) === undefined ? null : r1(radius(T[n], st(n), at(n, r)));
    const whole = n => `<svg class="l" viewBox="-.1 -.2 11.2 15.4">${ink(n, st(n))}</svg>`;
    // close up: the corner itself, the cubes, and the two arms of the round
    const near = x => { const v = st('ח'), [l] = numsOf('ח', v), x0 = l - 2.5, y0 = -.5, W = 7, H = 7; let g = ''; for (let i = Math.ceil(x0); i <= x0 + W; i++) g += `M${i} ${y0}V${y0 + H}`; for (let j = Math.ceil(y0); j <= y0 + H; j++) g += `M${x0} ${j}H${x0 + W}`;
      return `<svg class="z" viewBox="${x0} ${y0} ${W} ${H}">${paths(T['ח'], v).map(q => `<path class="k" d="${q}"/>`).join('')}<path class="c" d="${g}"/><path class="m" d="M${l} ${2 + x}V2H${l + x}"/><circle cx="${l}" cy="${2 + x}" r=".13"/><circle cx="${l + x}" cy="2" r=".13"/></svg>`; };
    const out = {}; for (const x of [2, 2.5]) { put('ח', x); put('מ', x); out[x] = { near: near(x), ח: whole('ח'), מ: whole('מ'), n: [num('ח', 'up'), num('מ', 'up'), num('מ', 'heel')] }; }
    // the other letters that have the same corner at 700
    out.also = Object.keys(M).filter(n => !'חמ'.includes(n)).flatMap(n => rowOf(n, 'up').map(m => [n, r1(m.get(st(n)))])); return out; }, A);
  console.log(JSON.stringify([d[2].n, d[2.5].n, d.also]));
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}html,body{height:auto!important;overflow:visible!important}body{direction:rtl;font:30px/1.35 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:760px;padding:26px 28px}svg{display:block;margin:auto;overflow:hidden}.z{width:330px;height:330px}.l{height:380px;width:276px;overflow:visible}.l g,.l path{fill:#161616;stroke:#161616;stroke-width:.2}
    .k{fill:#161616}.c{fill:none;stroke:#8d8d89;stroke-opacity:.6;stroke-width:.03}.m{fill:none;stroke:#1f6fe5;stroke-width:.12}circle{fill:#1f6fe5}.g{display:grid;grid-template-columns:1fr 1fr;gap:34px 44px;text-align:center}b{font-size:34px}p{color:#555;font-size:26px}</style><main><div class="g">
    <div><b>לפני: 2</b><p>העיגול מתחיל 2 קוביות מהפינה</p></div><div><b>אחרי: 2.5</b><p>העיגול מתחיל 2.5 קוביות מהפינה</p></div>
    ${['near', 'ח', 'מ'].map(q => `<div>${d[2][q]}</div><div>${d[2.5][q]}</div>`).join('')}</div></main>`);
  await p.setViewportSize({ width: 760, height: await p.evaluate(() => Math.ceil(document.querySelector('main').getBoundingClientRect().bottom) + 28) }); await p.screenshot({ path: process.argv[3] }); await b.close(); })();
