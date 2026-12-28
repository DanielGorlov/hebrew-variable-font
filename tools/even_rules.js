// THE LAW OF THE FONT since 28.12 16:33 ("let's go on with the proposal instead of today"). It stands on the measures of tools/closed_rules.js, which was the law before it: one lawfulness of thickness for the whole font, 28.12. He asked for it at 14:22 (step back, the full picture, a big change of principle is welcome), at 14:44 (why the slider of the height does not behave as the one of the sides) and at 14:49 (do the whole research first, not כ נ alone)
// What the research found: in all of 14 open Hebrew fonts, in every weight, there are two thicknesses only, one of everything that lies and one of everything that stands, and they are the same in all the letters. Ours has up to seven in one weight, because we made up for the darkness of a letter with the thickness of its lines
// The law: every slider does one thing and does not touch what belongs to another one (28.12 19:22, "exactly what I imagined, simpler, one axis that does one certain thing, and no contradictions"). Until then Balance had two jobs and Gravity moved the stems too
// 1 Contrast, con from 0 to 1: how thick roof and base are. 0 one cube, .5 regular, 1 heavy: only the opening that כ נ had in the closed law is left between them, and stems that are equal are one cube there. It is the default at 0
// 2 Balance, q from 0 to .5 (on the slider 0 to 100): on which stem the weight stands. 0 one stem is thick, the left one in ח ת מ ם ס, the only one in כ נ ו ר ד, and the other is one cube. .5 every stem is as thick as that of ח (that of ו 5 at most). כ and נ have the base of ם in every state. They are 12 and 10 wide (his idea, 28.12 21:23, before 11 and 9), the roof of נ is 8, and their stems are a little thicker than those of ר and ו, or the wider letters would be lighter than the rest. Above .5 the weight goes to the right stem: no slider of the font reaches it, it is only looked at (28.12 19:23)
// 3 Gravity, roof against base. On the slider 0 is the heavy roof and 100 the heavy base, as the name says (28.12 21:15, before it was the other way round). In the code h is how far up the weight is, so h = 1 - Gravity / 100: 0 the base heavy and the roof one cube, .5 both the same, 1 the roof heavy and the base one cube. A letter without a base only has its roof thin below .5. How thick the heavy one is goes with Contrast: at 0 it is the regular thickness, so Gravity moves the weight and hardly adds to it, and from .5 it is all of it (his yes, 28.12 21:30)
const { core, rules, ALL } = require('./closed_rules'), move = require('./move_lines');
const FIT = { ר: [1, 2, 3.5, 4.5, 6, 7, 7.5, 8, 9], ד: [1, 2, 3, 4, 5, 6, 6.5, 7, 8], ו: [1, 2, 3, 3.5, 4, 4.5, 5, 5, 5], כ: [1, 2, 3.5, 5, 6.5, 7.5, 8, 9, 10], נ: [1, 2, 3, 3.5, 4.5, 5, 5.5, 6.5, 7] };
const law = (C, move, FIT) => { const mix = (a, b, t) => a + (b - a) * t;
  const nums = (n, k, q, W = 13, h = .5, con = 0) => { if (k > 9) { const z = nums(n, 9, q, W, h, con); if (!'מםס'.includes(n)) return z;
      // 1000 is the outer line of 900 (25.12 12:10): the white closes where it stands, and of מ the lower right corner gets round
      const m = (z.l + z.x) / 2; return { ...z, l: m, x: m, sl: m, sr: m, up: 0, lr: 0, ll: 0, rx: 0, ry: 0, full: 1, br: n === 'ם' ? 0 : 3 }; } if (n === 'מ' && k === 9) { const z = nums('ם', 9, q, W, h, con), z0 = nums('ם', 9, q, W, 0, con), drop = Math.max(0, z0.end - z0.R - 1) * Math.max(0, 1 - 2 * h), more = Math.max(0, 2 - (z.x - z.l)), one = Math.min(more, Math.max(0, (W - z.x - 1) / (W - z.x - 1 + z.l - 1 || 1) * more)), l = z.l - more + one; return turn(n, { ...z, l, x: z.x + one, sl: l, sr: l + 1, drop, end: z.R + drop + 1, sy: z.R + drop + 1, br: 0, lr: 0, ll: 0 }, k); }
    const i = k - 1, z = C.nums(n, k, .5, W, .5), w = (W - 3) / 10, wide = x => 1 + (x - 1) * w, t = C.nums('ח', k, .5, W, .5).l, thick = 2 * t - 1, r = z.R, g = Math.abs(2 * h - 1), up = h > .5, right = q > .5, away = Math.abs(2 * q - 1);
    // Contrast: until the middle only what lies grows, and from it on what lies grows and what stands gets thin. even is one of two equal stems, flat is roof and base where Gravity is even, far the thick one of them at the end of Gravity. Together roof and base are the same in every place of Gravity
    const soon = Math.min(1, 2 * con), late = Math.max(0, 2 * con - 1), even = mix(t, 1, late), half = Math.max(r, (15 - C.OPEN[i]) / 2), flat = mix(mix(1, r, soon), half, late), far = mix(mix(r, 2 * r - 1, soon), Math.max(2 * r - 1, Math.min(11, 2 * half - 1)), late), heavy = mix(flat, far, g), light = mix(flat, 1, g), roof = up ? heavy : light, base = up ? light : heavy;
    // Balance: the two stems, or the one stem that a letter has
    const d = { roof: roof - r, foot: 0, base: 0, left: 0, right: 0, stem: 0 };
    if ('חמםס'.includes(n)) { if (n !== 'ח') d.foot = base - (15 - z.end); d.left = mix(even, right ? 1 : thick, away) - z.l; d.right = mix(even, right ? thick : 1, away) - (z.W - z.x); }
    else if ('כנ'.includes(n)) { d.base = base - (15 - z.y); d.stem = mix(n === 'נ' ? Math.min(even, wide(Math.max(5, FIT.נ[i]))) : even, Math.min(wide(FIT[n][i]), z.W - 1), away) - z.r; }
    else d.right = mix(Math.min(even, z.end), Math.min(wide(FIT[n][i]), z.W - 1), away) - (z.end - z.a);
    const o = move(n, k, z, d); return turn(n, n === 'ס' ? { ...o, bl: Math.min(o.bl, Math.max(0, 12 - o.R)) } : o, k, 'םמס'.includes(n) ? nums('ח', k, q, W, h, con).up : 0); };
  // One law for the corners (28.12 17:14, his idea, and his comments of 17:37): the white follows the black line, and the line keeps its thickness in the corner too
  // Below, in ס כ נ, the line goes on round the corner. So the round inside is the one outside less the line: 3 outside, a line of one cube, 2 inside. Beside a thicker line the rounds that were there stay, they were better by his eye
  // The shoulder: up belongs to it, so only the left stem counts there, and the white has the round of the stem, one cube to the right. A white that is too small does not make a round smaller, it is cut by it (see draw), so a stem never comes off its roof
  const whole = x => x < 1 - 1e-6 ? 0 : x, 
    // o the round outside. The corner may be sharp as long as a cube of black is left in it
    inside = (old, side, base, o = 3) => o < 1 || Math.hypot(Math.max(0, o - side), Math.max(0, o - base)) <= o - 1 + 1e-6 ? old : Math.max(old, 1, o - Math.max(side, base)), turn = (n, z, k, het = 0) => { const b = 15 - (z.y ?? z.end);
    // a stem of one cube in כ נ is the right stem of ס, so it has the same corner. A thick one keeps the rounds by the weight
    if ('כנ'.includes(n)) { const c = Math.min(inside(z.c, z.r, b), z.r + b); const same = Math.max(c, whole(Math.min(3, z.r + b, (k + 3) / 2, z.y - z.R - 1))); return { ...z, c: mix(c, same, Math.max(0, Math.min(1, 2 - z.r))) }; }
    if (!'חמםס'.includes(n) || z.full) return z; const w = z.x - z.l, o = { ...z, up: Math.max(z.up, n === 'ח' || n === 'מ' && k === 9 ? 0 : whole(Math.min(het, z.l + z.R, w - 1)), z.l < 4 - 1e-6 ? Math.max(1, Math.min(3, 4 - z.l)) : 0) };
    // het is the shoulder of ח in the same place of the sliders: ם מ ס have it also where their white is low, and are sharp where it is sharp
    // where the white of מ is low, it is one band that goes round with the left stem: the foot gets the round of the shoulder, less the width of the band (his comment, 28.12 17:33 and 17:56). The slit itself stays by the weight
    if (n === 'מ') { const t = whole(Math.min(o.up - Math.max(z.sr - z.sl, z.end - z.R - (z.drop || 0)), z.x - z.sr - z.lr)); return { ...o, drop: z.drop || 0, turn: Math.max(0, t) }; }
    if (n !== 'ס') return o;
    const right = Math.min(inside(z.lr, z.W - z.x, b), z.W - z.x + b), left = Math.min(inside(z.ll, z.l, b, z.bl), Math.max(0, z.end - z.R - o.up)), fit = left ? Math.min(1, w / (left + right)) : 1; return { ...o, lr: right * fit, ll: left * fit }; };
  const N = x => +x.toFixed(4), arc = (r, x, y, way = 0) => r > .001 ? `A${N(r)} ${N(r)} 0 0 ${way} ${N(x)} ${N(y)}` : '', root = (r, x) => Math.sqrt(Math.max(0, r * r - x * x));
  const draw = (n, z) => {
    if ('כנ'.includes(n)) { const x = z.W - z.r, c = z.c, h = z.y - z.R; return [`M${N(z.x0)} 0H${N(z.W)}V12A3 3 0 0 1 ${N(z.W - 3)} 15H0V${N(z.y)}H${N(x - c)}${c > h ? arc(c, x - c + root(c, c - h), z.R) : arc(c, x, z.y - c)}V${N(z.R)}H${N(z.x0)}Z`]; }
    if (!'מםס'.includes(n) || z.x - z.l < .001) return C.draw(n, z);
    const { l, x, end: e, up: a, lr: c, ll: b, sr } = z, t = z.R + (z.drop || 0), h = e - t, w = x - l, mem = n === 'מ', low = !mem && a > h, X = Math.max(l, 4 - root(3, 3 - h));
    const p = [low ? `M${N(X)} ${N(e)}` : `M${N(l)} ${N(t + a)}`, low ? `A${N(l + a - X)} ${N(h)} 0 0 1 ${N(l + a)} ${N(t)}` : arc(a, l + a, t, 1)];
    // a low white: it still ends upright on the base, a cube beside the round of the stem, so there is no point (his comment, 17:33)
    if (c > h) p.push(`H${N(x - c + root(c, c - h))}`); else p.push(`H${N(x)}V${N(e - c)}`);
    if (c > w) p.push(arc(c, l, e - c + root(c, c - w), 1)); else { p.push(arc(c, x - c, e, 1)); if (mem) { const r = Math.max(0, Math.min(z.turn, x - sr - c)); p.push(`H${N(sr + r)}`, arc(r, sr, e + r), `V15.2H${N(l)}`); } else if (!low) p.push(`H${N(l + b)}`, arc(b, l, e - b, 1)); }
    return [C.draw(n, z)[0], p.join('') + 'Z']; };
  return { ...C, nums, draw, step: .25, places: .25, rise: k => 4 * Math.ceil((k - 1) / 2), stops: k => 4 * Math.ceil(C.stops(k) / 4) }; };
// 5 ת is ח with a foot (his idea, 28.12 15:54 and 16:27: "almost the same as ח, simply with the foot, with the shoulder of the stem too"). ח itself stands one cube to the right, with both its rounds, its stems, white and roof, and the roof goes over the foot. The foot, one cube out, is the base of ם ס מ in every state, so both sliders move it with them (16:16, "the foot does not fit the lawfulness and the sliders": it had gone by the weight only)
// Seen and dropped the same day: a straight shoulder with the round of the white on the right (16:27 "does not look good") or on the left ("reasonable, not excellent")
// flip marks it for the sketches: L the inner edge of the left stem, a that of the right one, y the top of the foot, c the round of the white. The live page of the guide lines takes the text of footed too
const footed = () => { const f = x => +x.toFixed(3);
  // z the measures of ח, y the top of the foot
  return { of: (z, y) => ({ W: z.W + 1, end: z.W + 1, R: z.R, out: 1, L: z.l + 1, a: z.x + 1, y, c: z.up, d: 0, h: 0, e: 0, flip: 1 }),
    // where the foot reaches the round shoulder it cuts it, so no hole opens behind the foot
    draw: z => { const { R, L, a, c, y } = z, under = Math.max(0, R + 3 - y); return [`M0 0H${f(z.W)}V15H0V${f(y)}H${f(4 - Math.sqrt(9 - under * under))}V${f(Math.min(y, R + 3))}A3 3 0 0 1 4 ${f(R)}H0Z`, c > .001 ? `M${f(L)} ${f(R + c)}A${f(c)} ${f(c)} 0 0 1 ${f(L + c)} ${f(R)}H${f(a)}V15.2H${f(L)}Z` : `M${f(L)} ${f(R)}H${f(a)}V15.2H${f(L)}Z`]; } }; };
const tav = (P, T) => {
  const nums = (n, k, q, W = 13, h = .5, con = 0) => { if (n !== 'ת') return P.nums(n, k, q, W, h, con); k = Math.min(k, 9); return T.of(P.nums('ח', k, q, W, h, con), P.nums('ם', k, q, W, h, con).end); };
  // its left side is closed, so the gap after it is that of ח
  return { ...P, nums, draw: (n, z) => n !== 'ת' ? P.draw(n, z) : T.draw(z), gap: (right, left, k, W) => P.gap(right === 'ת' ? 'ח' : right, left, k, W) }; };
const source = `FORM=>(${tav})((${law})((${core})(FORM),(()=>{const move=${move};return move})(),${JSON.stringify(FIT)}),(${footed})())`;
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, footed, about: 'Contrast קובע כמה עבים הגג והבסיס, Balance על איזה גזע נמצא המשקל, ו-Gravity מה כבד יותר, הגג או הבסיס. כל סליידר עושה דבר אחד.' };
