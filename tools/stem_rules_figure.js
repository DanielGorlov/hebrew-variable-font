// Two pictures about one question: when the weight changes, what happens to the two stems? The stems are the same in all the letters.
// 1: ח and מ by three rules, at balance 75. 2: ח מ ס by the rule that keeps the share of each stem, at three balances (at the two ends the three rules are the same).
// Usage, from the root of the repository: node tools/stem_rules_figure.js letters.json out-rules.png out-share.png
const fs = require('fs'), { chromium } = require('playwright'), src = p => fs.readFileSync('lab/src/' + p + '.js', 'utf8');
const E = new Function(src('engine') + src('structure') + ';return{X,bare,shape,paths}')(), ALL = JSON.parse(fs.readFileSync(process.argv[2])), half = x => Math.round(x * 2) / 2;
// c is the left stem at 900, where the white is 1 and the ink 10. At weight k the white is 10 - k and the ink k + 1. Each rule returns the left stem
const RULES = {
  center: (k, c) => half(Math.max(1, Math.min(k, c - (9 - k) / 2))),
  // the share of each stem in the ink that is left over a cube each. The thin one is rounded up to half a cube
  share: (k, c) => { const up = x => Math.floor((1 + (k - 1) * x / 8) * 2 + .5) / 2; return c <= 5 ? up(c - 1) : k + 1 - up(9 - c); },
  heavy: (k, c) => { const S = k + 1; return c <= 5 ? Math.min(c, S / 2) : S - Math.min(10 - c, S / 2); }};
const K9 = k => Math.min(9, k), stems = (rule, k, c) => { const j = K9(k), L = RULES[rule](j, c), W = 10 - j; return [L, W, 11 - L - W]; };
// a letter of the lab at the stems [L, W, R]
const lab = (n, k, [L]) => { const l = ALL[n], T = E.bare(l), j = K9(k), b = j === 1 ? 0 : (j - L) / (j - 1); return E.paths(T, E.shape(T, l.o[0].L, (k - 1) / 8, b)); };
const UP = [0, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0], LO = [0, 0, 2, 3, 3, 3, 3, 2, 1, 0, 0], corner = (k, L) => Math.max(UP[k], L < 3 ? 4 - L : 0), low = k => 15 - Math.min(9, k);
// מ: an opening over a slot of one cube. At 900 the white is only the slot, so the opening is closed
const mem = (k, [L, W]) => { const y = low(k), xR = L + W, up = corner(k, L), lo = LO[k], s = Math.min(W, k === 1 ? 3 : k === 2 ? 2.5 : 1); let d = `M0 0H11V15H${L + s}V${y}`;
  d += W <= 1 ? `H${L}V15` : `H${xR - lo}${lo ? `A${lo} ${lo} 0 0 0 ${xR} ${y - lo}` : ''}${up > W ? `V${2 + up - Math.sqrt(up * up - (L + up - xR) ** 2)}` : `V2H${L + up}`}${up ? `A${up} ${up} 0 0 0 ${L} ${2 + up}` : ''}V15`; return [d + 'H0V5A3 3 0 0 1 3 2H0Z']; };
// ס: drawn from the shape of its 700. At 900 the white is one cube, at 1000 there is none
const samekh = (k, [L, W]) => { const y = low(k), xR = L + W, up = corner(k, L), lo = LO[k]; let d = 'M0 0H11V11A4 4 0 0 1 7 15H4A4 4 0 0 1 0 11V5A3 3 0 0 1 3 2H0Z';
  if (k < 10) d += `M${xR} 2V${y - lo}${lo ? `A${lo} ${lo} 0 0 1 ${xR - lo} ${y}` : ''}H${L}V${2 + up}${up ? up > W ? `A${up} ${up} 0 0 1 ${xR} ${2 + up - Math.sqrt(up * up - (L + up - xR) ** 2)}` : `A${up} ${up} 0 0 1 ${L + up} 2` : ''}Z`; return [d]; };
const KS = [3, 5, 6, 7, 8, 9, 10], r1 = x => +x.toFixed(1);
const one = (d, c, n) => `<div class="c"><svg viewBox="-.5 -1 12 17"><g fill="#141414" stroke="#141414" stroke-width=".2" stroke-miterlimit="3" fill-rule="evenodd">${d.filter(Boolean).map(d => `<path d="${d}"/>`).join('')}</g><path d="M${c + .5} -1V16" stroke="#e0218a" stroke-width=".13" stroke-dasharray=".5 .35"/></svg><bdi dir="ltr">${n}</bdi></div>`;
const css = `*{margin:0;box-sizing:border-box}body{direction:rtl;font:18px/1.45 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;background:#fff;width:1180px;padding:32px 36px}.g{display:grid;direction:ltr;grid-template-columns:repeat(${KS.length},1fr) 104px;gap:8px 24px;align-items:center}.h{text-align:center;font-weight:700;font-size:20px}.c{text-align:center;font-size:18px;color:#444}.c svg{display:block;width:100%}.n{direction:rtl;font-size:30px;font-weight:700;line-height:1.1}.n small{display:block;font-size:17px;font-weight:400;color:#555}.t{grid-column:1/-1;direction:rtl;border-top:1px solid #d0d0cc;padding-top:14px;margin:14px 0 2px;font-size:22px;font-weight:700}.t span{font-weight:400;font-size:18px;color:#555;margin-right:12px}.k{margin-top:20px;font-size:17px;color:#444}.k i{display:inline-block;width:34px;border-top:3px dashed #e0218a;vertical-align:middle;margin-left:10px}`;
const heads = KS.map(k => `<div class="h">${k}00</div>`).join('') + '<span></span>', key = x => `<p class="k"><i></i>המקום של החריץ ב-900 וב-1000. המספרים: גזע שמאל, לבן, גזע ימין. ${x}</p>`;
const row = (f, rule, c, name, sub) => KS.map(k => { const s = stems(rule, k, c); return one(f(k, s), c, f === samekh && k === 10 ? '<span dir="rtl">מלאה</span>' : s.map(r1).join(' | ')); }).join('') + `<div class="n">${name}<small>${sub}</small></div>`;
const het = (k, s) => lab('ח', k, s), now = (k, s) => lab('מ', k, s);
const rules = `<style>${css}</style><div class="g">${heads}`
  + `<div class="t">1. עכשיו במעבדה<span>שני הגזעים נותנים אותו דבר, והלבן נשאר סביב הקו</span></div>${row(het, 'center', 3, 'ח', 'איזון 75')}${row(now, 'center', 3, 'מ', 'איזון 75')}`
  + `<div class="t">2. האיפיון מהלילה של 24.12<span>רק הגזע הכבד נותן, עד ששני הגזעים שווים</span></div>${row(het, 'heavy', 3, 'ח', 'איזון 75')}${row(mem, 'heavy', 3, 'מ', 'איזון 75')}`
  + `<div class="t">3. האיפיון הראשון, 23.12<span>האיזון הוא חלוקת הדיו, וכל גזע שומר על החלק שלו</span></div>${row(het, 'share', 3, 'ח', 'איזון 75')}${row(mem, 'share', 3, 'מ', 'איזון 75')}</div>` + key('');
const share = `<style>${css}</style><div class="g">${heads}` + [[3, 75, 'הימני עבה יותר בכל משקל'], [5, 50, 'שני הגזעים שווים בכל משקל'], [7, 25, 'השמאלי עבה יותר בכל משקל']].map(([c, b, t]) => `<div class="t">איזון ${b}<span>${t}</span></div>${row(het, 'share', c, 'ח', '')}${row(mem, 'share', c, 'מ', '')}${row(samekh, 'share', c, 'ס', 'הדמיה')}`).join('') + '</div>' + key('');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 }); for (const [h, f] of [[rules, process.argv[3]], [share, process.argv[4]]]) { await p.setContent(h); await p.screenshot({ path: f, fullPage: true }); } await b.close();
  for (const r in RULES) for (const c of [1, 3, 5, 7, 9]) console.log(r, c, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => stems(r, k, c).join('|')).join('  ')); })();
