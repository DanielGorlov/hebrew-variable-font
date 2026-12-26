// An even way along the width too (Danny, 26.12 17:51: "a new solution for the width, keep it uniform and smooth"). A proposal, nothing here is in the font.
// The rule: the width stretches the skeleton of 11. In 11 a letter is a left stem of at least 1, a space of at least 1, a right stem of at least 1, and 8 cubes that weight and balance share out.
// In another width those 8 are (W - 3) / 8 wide each, so every measure x across becomes 1 + (x - 1) * (W - 3) / 8. The height does not change.
// So a step of weight always takes the same from the space: half a cube in width 7, one in 11, one and a half in 15. Only in these three does the space stand on whole and half cubes in every weight, so they are the drawn widths, and the others lie between them, as in a font.
// The price: away from 11 the stems can stand on quarters of a cube too.
// It prints the steps, checks every state (one piece, no crossing corners, joins, no jumps), and draws width-even.png and width-letters.png.
// Usage, from the root of the repository: node tools/width_even.js outdir [pictures]   (pictures: without the checks, which take 40 seconds)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), out = process.argv[2], src = fs.readFileSync(path.join(__dirname, '../lab/src/formula.js'), 'utf8');
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('not found once: ' + a); return s.replace(a, () => b); }, load = s => new Function(s + ';return FORMULA')(), KS = [1, 2, 3, 4, 5, 6, 7, 8, 9], ALL = ['ח', 'מ', 'ם', 'ס'];
const wide = swap(src, 'W:[8,14]', 'W:[7,15]');
const trial = [
  ['const spaceAt=(W,k)=>Math.max(1,Math.round(W-2-(W-3)*(Math.min(k,9)-1)/8+1e-6));', 'const DRAWN=[7,11,15],wideAt=(W,x)=>1+(x-1)*(W-3)/8,spaceAt=(W,k)=>wideAt(W,10-Math.min(k,9));'],
  ['const c=W-1.5-a.p*(W-3),want=free?c-s/2:snap(c-s/2),l=to(1,sum-1,want);', 'const s11=spaceAt(11,k),c=9.5-a.p*8,q=free?c-s11/2:snap(c-s11/2),want=wideAt(W,q),l=to(1,sum-1,want);'],
  ["lo=n==='ס'&&s<3?2:1", "lo=n==='ס'&&s11<3?2:1"], ['const u=2*(a.W-3),', 'const u=16,'],
  // the right side of a narrow slit bends along with the left one: as in 11 where the space is 1 or 2, nothing from 3 on, and the way between them
  ['let ry=s===1?(up>=1?up:0):s===2?1.5*(up-2):0;', 'const y1=up>=1?up:0,y2=Math.max(0,1.5*(up-2));let ry=s<2?y1+(y2-y1)*(s-1):s<3?y2*(3-s):0;'],
  ['W0=Math.floor(W+1e-9),one', 'i=W<11?0:1,W0=DRAWN[i],W1=DRAWN[i+1],part=(W-W0)/(W1-W0),one'], ['return mix(at(W0),W-W0>1e-6?at(W0+1):null,W-W0>1e-6?W-W0:0)', 'return mix(at(W0),part>1e-6?at(W1):null,part>1e-6?part:0)']].reduce((s, [a, b]) => swap(s, a, b), wide);
const F = { today: load(wide), even: load(trial) }, r2 = x => +x.toFixed(3);
module.exports = { F, trial };
if (require.main !== module) return;
if (process.argv[3] !== 'pictures') {
for (const W of [7, 8, 9, 10, 11, 12, 13, 14, 15]) for (const r in F) { const s = KS.map(k => F[r].spaceAt(W, k)), eq = KS.filter(k => { const q = F[r].state('ח', { k, W, p: .5, d: 0, R: 2 }); return Math.abs(q.l - q.r) > .01; }), ink = KS.map(k => F[r].ink(F[r].shape('ס', { k, W, p: .5, d: 0, R: 2 })));
  console.log(String(W).padEnd(3), r.padEnd(6), 'the space loses', s.slice(1).map((x, i) => r2(s[i] - x)).join(' ').padEnd(46), 'stems not equal at balance 50 in', String(eq.length), 'weights | ink of ס', ink.map(Math.round).join(' ')); }
// ---- every state ----
{ let same = 0; for (const n of ALL) for (let k = 1; k <= 10; k += .25) for (let i = 0; i <= 32; i++) for (const d of [-2, 0, 1]) for (const R of [1, 2, 5]) { const a = { k, W: 11, p: i / 32, d, R }, x = F.today.shape(n, a, true), y = F.even.shape(n, a, true); if (Object.keys(x).some(q => Math.abs(x[q] - y[q]) > 1e-6)) same++; } console.log('states of width 11 that change:', same); }
for (const r in F) { const bad = { cross: 0, thin: 0, stem: 0, all: 0 }, eg = {}, font = [];
  for (const n of ALL) for (let W = 7; W <= 15; W += .5) for (let k = 1; k <= 9; k += .5) for (let i = 0; i <= 32; i++) for (let R = 1; R <= 9; R += 2) for (let d = -8; d <= 4; d++) { const a = { k, W, p: i / 32, d, R }, o = F[r].shape(n, a, true), s = o.x - o.l, h = o.end - o.top; bad.all++; const say = q => { bad[q]++; (eg[q] ??= []).length < 3 && eg[q].push([n, W, k, a.p, R, d]); };
    if (s > .01 && (o.ll + o.lr > s + .01 || o.up + o.ll > h + .01 || o.ry + o.lr > h + .01)) say('cross'); if (o.l < .999 || o.W - o.x < .999) say('stem');
    if (n === 'ס' && s > .01 && o.l < 3 && o.f < 3) { const j = o.ll > .01 ? 3 - Math.hypot(3 - o.l - o.ll, 3 - o.f - o.ll) + o.ll : 3 - Math.hypot(3 - o.l, 3 - o.f); if (j < .97) { say('thin'); if (!d && R === 1) font.push([W, k, a.p, r2(j)]); } } }
  const jump = []; for (const n of ALL) for (const [q, lo, hi, step] of [['W', 7, 15, .01], ['k', 1, 9, .01], ['p', 0, 1, .0025]]) for (const b of [{ W: 7 }, { W: 9 }, { W: 11 }, { W: 13.5 }, { W: 15 }]) for (const k of [1, 3, 5, 7, 8, 9]) for (const p of [0, .3, .5, .75, 1]) { let was = null; for (let x = lo; x <= hi + 1e-9; x += step) { const o = F[r].shape(n, { k, p, d: 0, R: 2, ...b, [q]: Math.min(hi, x) }, true); if (was) for (const z of ['l', 'x', 'up', 'lr', 'll', 'rx', 'ry', 'top', 'end']) if (Math.abs(o[z] - was[z]) > .2) { jump.push([n, q, b.W, k, p, z, r2(x)].join(' ')); break; } was = o; } }
  console.log(r, JSON.stringify(bad), JSON.stringify(eg), '| thin joins with the foot of the font', font.length, JSON.stringify(font.slice(0, 4)), '| sudden jumps', jump.length, jump.slice(0, 5)); }
}
// ---- the pictures ----
const num = x => { const n = Math.floor(x + 1e-9), h = x - n > .01; return (h ? (n || '') + '½' : String(n)); }, svg = (F, n, a) => { const [body, ...cut] = F.paths(F.shape(n, a)); return `<path d="${body}" fill="#161616" stroke="#161616" stroke-width=".01"/>${cut.map(d => d && `<path d="${d}" fill="#fff"/>`).join('')}`; };
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1700, height: 900 }, deviceScaleFactor: 2 }), css = `*{margin:0;box-sizing:border-box}body{direction:rtl;background:#fff;color:#161616;font:28px/1.25 Heebo,'Noto Sans Hebrew',sans-serif}main{width:1660px;padding:22px 26px}svg{display:block}h2{font-size:34px;margin:0 0 14px}section+section{margin-top:52px}.q{color:#555;font-size:26px;text-align:center}.g{display:flex;justify-content:space-between;align-items:flex-start}`;
  const shot = async (html, f) => { await p.setContent(`<style>${css}</style><main>${html}</main>`); await p.locator('main').screenshot({ path: path.join(out, f) }); };
  // the nine spaces of ס one inside the other, and under them what the width of the space loses in every step
  const nest = (r, W) => { const s = KS.map(k => F[r].spaceAt(W, k)), z = s.slice(1).map((x, i) => s[i] - x), even = z.every(x => Math.abs(x - z[0]) < .01), u = 33; return `<div><div class="q">רוחב ${W}</div><svg viewBox="-.1 -.1 ${W + .2} 15.2" style="width:${W * u}px;margin:8px auto"><path d="M0 0H${W}V12A3 3 0 0 1 ${W - 3} 15H3A3 3 0 0 1 0 12V5A3 3 0 0 1 3 2H0Z" fill="#e6e6e6"/>${KS.map(k => `<path d="${F[r].paths(F[r].shape('ס', { k, W, p: .5, d: 0, R: 2 }))[1]}" fill="#fff" stroke="#161616" stroke-width=".09"/>`).join('')}</svg><div dir="ltr" style="display:flex;justify-content:center;gap:16px;font-weight:700;font-size:32px">${z.map(x => `<span style="color:${even ? '#161616' : x < .01 || x > (W - 3) / 8 + .3 ? '#d6336c' : '#161616'}">${num(x)}</span>`).join('')}</div></div>`; };
  await shot([['today', 'היום: כל רוחב מעוגל לקוביות שלמות'], ['even', 'ההצעה: הרוחב מותח את השלד של 11']].map(([r, t]) => `<section><h2>${t}</h2><div class="g" style="padding:0 60px">${[7, 11, 15].map(W => nest(r, W)).join('')}</div></section>`).join(''), 'width-even.png');
  const word = (W, k, u) => `<div class="g" style="justify-content:flex-start;gap:${u}px">${[...'מחסם'].map(n => `<svg viewBox="0 0 ${W} 15" style="width:${W * u}px;height:${15 * u}px;overflow:visible">${svg(F.even, n, { k, W, p: .5, d: 0, R: 2 })}</svg>`).join('')}</div>`;
  await shot([1, 3, 5, 7, 9].map((k, i) => `<section style="${i ? 'margin-top:26px' : ''}"><div class="g">${[7, 11, 15].map(W => `<div>${i ? '' : `<div class="q" style="margin-bottom:10px">רוחב ${W}</div>`}${word(W, k, 10.5)}</div>`).join('')}<div class="q" style="align-self:center;width:60px;order:-1">${k}00</div></div></section>`).join(''), 'width-letters.png');
  await b.close(); })();
