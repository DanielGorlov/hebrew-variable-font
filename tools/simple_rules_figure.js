// One picture with the whole logic of weight and balance, by the centre of the space: ח and מ exactly as the lab draws them today.
// Usage, from the root of the repository: node tools/simple_rules_figure.js letters.json out.png
const fs = require('fs'), { chromium } = require('playwright'), src = p => fs.readFileSync('lab/src/' + p + '.js', 'utf8');
const E = new Function(src('engine') + src('structure') + ';return{bare,shape,paths}')(), ALL = JSON.parse(fs.readFileSync(process.argv[2]));
// k is the weight in hundreds: the space is 10 - k wide and the two stems share k + 1. L is the left stem
const letter = (n, k, L) => { const T = E.bare(ALL[n]); return E.paths(T, E.shape(T, ALL[n].o[0].L, (k - 1) / 8, k === 1 ? 0 : (k - L) / (k - 1))); };
// the left stem that keeps the centre of the space on the line x, as long as no stem goes under one cube
const left = (k, x) => Math.max(1, Math.min(k, x - (10 - k) / 2));
const PINK = '#e0218a', num = (x, n, c) => `<text x="${x}" y="17.3" text-anchor="middle" font-size="1.35" fill="${c}">${n}</text>`;
// the line is always the middle of the space as it is drawn
const one = (n, k, L, title) => { const W = 10 - k, R = 11 - L - W, line = L + W / 2; return `<div class="c"><b>${title}</b><svg viewBox="-.4 -1.2 11.8 19"><rect x="${L}" y="1" width="${W}" height="14" fill="#fbd3e6"/><path d="M0 2H3A3 3 0 0 0 0 5Z" fill="#fff"/>
  <g fill="#141414" stroke="#141414" stroke-width=".2" stroke-miterlimit="3">${letter(n, k, L).filter(Boolean).map(d => `<path d="${d}"/>`).join('')}</g>
  <path d="M${line} -1V15.8" stroke="${PINK}" stroke-width=".16" stroke-dasharray=".5 .35"/>${num(L / 2, L, '#141414')}${num(L + W / 2, W, PINK)}${num(L + W + R / 2, R, '#141414')}</svg></div>`; };
const KS = [1, 3, 5, 7, 9], byWeight = (n, x) => KS.map(k => one(n, k, left(k, x), k + '00')).join('');
const rows = [
  ['משקל', 'קובע כמה החלל רחב. המרכז שלו נשאר במקום. (איזון 50)', byWeight('ח', 5.5)],
  ['איזון', 'קובע איפה מרכז החלל. הרוחב שלו לא משתנה. (משקל 700)', [[1, 100], [2.5, 75], [4, 50], [5.5, 25], [7, 0]].map(([L, b]) => one('ח', 7, L, b)).join('')],
  ['הגבול', 'גזע לא דק מקובייה אחת. מ-500 ומטה החלל נפתח רק ימינה, והקו זז איתו. (איזון 75)', byWeight('ח', 3.5)],
  ['ב-מ זה אותו דבר', 'אותו חלל ואותם גזעים. רק נכנסת לחלל רגל, ומה שנשאר לידה הוא החריץ. (איזון 75)', byWeight('מ', 3.5)]];
const html = `<style>*{margin:0;box-sizing:border-box}body{direction:rtl;font:19px/1.4 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:1080px;padding:30px 40px 34px}
.t{font-size:26px;font-weight:700;margin:26px 0 12px;padding-top:20px;border-top:1px solid #d0d0cc}.t:first-of-type{border:0;margin-top:0;padding-top:0}.t span{font-size:20px;font-weight:400;color:#444;margin-right:14px}
.g{display:grid;direction:ltr;grid-template-columns:repeat(5,1fr);gap:0 34px}.c{text-align:center}.c b{font-weight:400;color:#555}.c svg{display:block;width:100%}
.k{margin-top:22px;display:flex;gap:30px;font-size:18px;color:#444}.k i{display:inline-block;vertical-align:middle;margin-left:10px}.k .s{width:22px;height:22px;background:#fbd3e6}.k .l{height:24px;border-right:3px dashed ${PINK}}</style>
${rows.map(([a, b, c]) => `<div class="t">${a}<span>${b}</span></div><div class="g">${c}</div>`).join('')}
<div class="k"><span><i class="s"></i>החלל</span><span><i class="l"></i>קו האיזון, תמיד אמצע החלל</span><span>המספרים: גזע שמאל, חלל, גזע ימין</span></div>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 900 }, deviceScaleFactor: 2 }); await p.setContent(html); await p.screenshot({ path: process.argv[3], fullPage: true }); await b.close(); })();
