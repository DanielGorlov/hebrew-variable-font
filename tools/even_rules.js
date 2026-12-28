// THE LAW OF THE FONT since 28.12 16:33 ("let's go on with the proposal instead of today"). It stands on the measures of tools/closed_rules.js, which was the law before it: one lawfulness of thickness for the whole font, 28.12. He asked for it at 14:22 (step back, the full picture, a big change of principle is welcome), at 14:44 (why the slider of the height does not behave as the one of the sides) and at 14:49 (do the whole research first, not כ נ alone)
// What the research found: in all of 14 open Hebrew fonts, in every weight, there are two thicknesses only, one of everything that lies and one of everything that stands, and they are the same in all the letters. Ours has up to seven in one weight, because we made up for the darkness of a letter with the thickness of its lines
// The law: in the middle of both sliders all the letters have the same two numbers. A slider takes the weight to one side of the letter: the line there gets thick, and all the others go to one cube, in every letter
// 1 the middle: every stem as thick as the stem of ח at balance 50 (that of נ 5 at most), every roof and every base as today
// 2 Balance: 0 to 100 on the slider is q from 0 to .5 here (his choice, 28.12 15:25 and 15:27: the first half looks much better). It has three places (28.12 15:38, "great for now"). At 100 all is even. At 50 one stem is thick and roof and base are still as at 100, so ח ם מ come out exactly as in the closed law. From 100 to 50 only what stands moves, from 50 to 0 only what lies. At 0 one stem is thick: the left one in ח מ ם ס, the right one in ת, the only one in כ נ ו ר ד. Roof, base and the other stem are one cube. כ has the stem of ר and the base of ם in every state, and נ has the stem of ו (28.12 15:10, he asked why כ נ do not move with Gravity: they had the base thick there). The numbers above .5, where the right stem is thick in all the letters, are still here, but no slider reaches them
// 3 Gravity has places too (28.12 15:54, "great"). 50: all even. 25: the base thick, the stems thin, the roof still regular, and with Balance at 100 כ נ come out exactly as in the closed law. 0: the roof thin too. The same upwards, 75 and 100, with a thick roof. full is as thick as a line can be beside a regular one, with the opening that כ נ have in the closed law. A letter without a base has at 0 a thin roof over its stems
// 4 both together, in a corner: roof and base as today
const { core, rules, ALL } = require('./closed_rules'), move = require('./move_lines');
const FIT = { ר: [1, 2, 3.5, 4.5, 6, 7, 7.5, 8, 9], ד: [1, 2, 3, 4, 5, 6, 6.5, 7, 8], ו: [1, 2, 3, 3.5, 4, 4.5, 5, 5, 5] }, BASE = [1, 2, 4, 5, 7, 8, 10, 11, 13], ROOF = [1, 2, 3.5, 5, 6, 7, 8.5, 9.5, 11];
const law = (C, move, FIT, BASE, ROOF) => { const mix = (a, b, t) => a + (b - a) * t;
  const nums = (n, k, q, W = 13, h = .5) => { if (k > 9) { const z = nums(n, 9, q, W, h); if (!'מםס'.includes(n)) return z;
      // 1000 is the outer line of 900 (25.12 12:10): the white closes where it stands, and of מ the lower right corner gets round
      const m = (z.l + z.x) / 2; return { ...z, l: m, x: m, sl: m, sr: m, up: 0, lr: 0, ll: 0, rx: 0, ry: 0, full: 1, br: n === 'ם' ? 0 : 3 }; } if (n === 'מ' && k === 9) { const z = nums('ם', 9, q, W, h), z0 = nums('ם', 9, q, W, 0), drop = Math.max(0, z0.end - z0.R - 1) * Math.max(0, 1 - 2 * h), more = Math.max(0, 2 - (z.x - z.l)), one = Math.min(more, Math.max(0, (W - z.x - 1) / (W - z.x - 1 + z.l - 1 || 1) * more)), l = z.l - more + one; return turn(n, { ...z, l, x: z.x + one, sl: l, sr: l + 1, drop, end: z.R + drop + 1, sy: z.R + drop + 1, br: 0, lr: 0, ll: 0 }, k); }
    const i = k - 1, z = C.nums(n, k, .5, W, .5), w = (W - 3) / 10, wide = x => 1 + (x - 1) * w, m = C.nums('ח', k, .5, W, .5), t = m.l, thick = 2 * t - 1, r = z.R, side = Math.min(q, 1 - q), b = Math.min(1, 2 - 4 * side), flat = Math.max(0, 1 - 4 * side), g = Math.abs(2 * h - 1), up = h > .5;
    // the value of one line in the four ends: the middle, the end of Balance, the end of Gravity, and the corner of both
    const first = Math.min(1, 2 * g), then = Math.max(0, 2 * g - 1), full = 15 - r - C.OPEN[i], at = (mid, side, high, both) => mix(mix(mid, side, b), mix(high, both, b), first), lies = (mid, side, high, both, place = mid) => mix(mix(mix(mid, place, first), high, then), mix(side, both, g), flat), c = C.nums('ם', k, q < .5 ? 0 : 1, W, up ? 1 : 0), low = 15 - c.end;
    const single = FIT[n] && Math.min(wide(FIT[n][i]), z.W - 1), kn = 'כנ'.includes(n), two = 'חמםס'.includes(n), foot = two && n !== 'ח';
    const roof = globalThis.CON !== undefined ? r : lies(r, 1, up ? ROOF[i] : 1, c.R, up ? full : r), base = kn ? lies(r, 1, up ? 1 : BASE[i], low, up ? r : full) : lies(r, 1, up ? 1 : foot ? BASE[i] : r, n === 'ת' ? 1 : low, up || !foot ? r : full), d = { roof: roof - r, foot: 0, base: 0, left: 0, right: 0, stem: 0 }, thin = up || foot || kn ? 1 : t;
    // PROPOSAL, waits for his word (28.12 19:11, "maybe a further separation of the axes"): every slider does one thing. Contrast (CON, 0 to 1) says how thick what lies is beside what stands, Balance moves the weight between the stems only, Gravity between roof and base only
    // Without CON the law is the one of now. CON is a global only as long as this is a sketch
    if (globalThis.CON !== undefined) { const c = CON, B = 2 * q, late = Math.max(0, 2 * c - 1), soon = Math.min(1, 2 * c), e = mix(t, 1, late), half = (15 - C.OPEN[i]) / 2, f = c < .5 ? mix(1, r, soon) : mix(r, Math.max(r, half), late), end = c < .5 ? 2 * r - 1 : mix(2 * r - 1, Math.max(2 * r - 1, Math.min(11, 2 * half - 1)), late), heavy = mix(f, end, g), light = mix(f, 1, g), R2 = up ? heavy : light, B2 = up ? light : heavy;
      d.roof = R2 - r; if (two) { d.foot = foot ? B2 - (15 - z.end) : 0; const most = n === 'מ' && k === 9 ? W - 3 : thick; d.left = mix(most, e, B) - z.l; d.right = mix(1, e, B) - (z.W - z.x); }
      else if (kn) { d.base = B2 - (15 - z.y); const one = Math.min(wide(FIT[n === 'כ' ? 'ר' : 'ו'][i]), z.W - 1); d.stem = mix(one, n === 'נ' ? Math.min(e, wide(5)) : e, B) - z.r; }
      else if (n === 'ת') { d.foot = B2 - (15 - z.y); d.left = mix(1, e, B) - (z.L - z.out); d.right = mix(thick, e, B) - (z.W - z.a); }
      else d.right = mix(single, Math.min(e, z.end), B) - (z.end - z.a); }
    else if (two) { const L = q < .5; d.foot = foot ? base - (15 - z.end) : 0; const most = n === 'מ' && k === 9 ? W - 3 : thick; d.left = at(z.l, L ? most : 1, thin, L ? most : 1) - z.l; d.right = at(t, L ? 1 : thick, thin, L ? 1 : thick) - (z.W - z.x); }
    else if (kn) { d.base = base - (15 - z.y); const full = Math.min(wide(FIT[n === 'כ' ? 'ר' : 'ו'][i]), z.W - 1); d.stem = at(n === 'נ' ? Math.min(t, wide(5)) : t, full, 1, full) - z.r; }
    else if (n === 'ת') { d.foot = base - (15 - z.y); d.left = at(t, 1, thin, 1) - (z.L - z.out); d.right = at(t, thick, thin, thick) - (z.W - z.a); }
    else d.right = at(Math.min(t, z.end), single, up ? 1 : single, single) - (z.end - z.a);
    const o = move(n, k, z, d); return turn(n, n === 'ס' ? { ...o, bl: Math.min(o.bl, Math.max(0, 12 - o.R)) } : o, k, 'םמס'.includes(n) ? nums('ח', k, q, W, h).up : 0); };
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
  return { ...C, nums, draw, step: .25, rise: k => 4 * Math.ceil((k - 1) / 2), stops: k => 4 * Math.ceil(C.stops(k) / 4) }; };
// 5 ת is ח with a foot (his idea, 28.12 15:54 and 16:27: "almost the same as ח, simply with the foot, with the shoulder of the stem too"). ח itself stands one cube to the right, with both its rounds, its stems, white and roof, and the roof goes over the foot. The foot, one cube out, is the base of ם ס מ in every state, so both sliders move it with them (16:16, "the foot does not fit the lawfulness and the sliders": it had gone by the weight only)
// Seen and dropped the same day: a straight shoulder with the round of the white on the right (16:27 "does not look good") or on the left ("reasonable, not excellent")
// flip marks it for the sketches: L the inner edge of the left stem, a that of the right one, y the top of the foot, c the round of the white. The live page of the guide lines takes the text of footed too
const footed = () => { const f = x => +x.toFixed(3);
  // z the measures of ח, y the top of the foot
  return { of: (z, y) => ({ W: z.W + 1, end: z.W + 1, R: z.R, out: 1, L: z.l + 1, a: z.x + 1, y, c: z.up, d: 0, h: 0, e: 0, flip: 1 }),
    // where the foot reaches the round shoulder it cuts it, so no hole opens behind the foot
    draw: z => { const { R, L, a, c, y } = z, under = Math.max(0, R + 3 - y); return [`M0 0H${f(z.W)}V15H0V${f(y)}H${f(4 - Math.sqrt(9 - under * under))}V${f(Math.min(y, R + 3))}A3 3 0 0 1 4 ${f(R)}H0Z`, c > .001 ? `M${f(L)} ${f(R + c)}A${f(c)} ${f(c)} 0 0 1 ${f(L + c)} ${f(R)}H${f(a)}V15.2H${f(L)}Z` : `M${f(L)} ${f(R)}H${f(a)}V15.2H${f(L)}Z`]; } }; };
const tav = (P, T) => {
  const nums = (n, k, q, W = 13, h = .5) => { if (n !== 'ת') return P.nums(n, k, q, W, h); k = Math.min(k, 9); return T.of(P.nums('ח', k, q, W, h), P.nums('ם', k, q, W, h).end); };
  // its left side is closed, so the gap after it is that of ח
  return { ...P, nums, draw: (n, z) => n !== 'ת' ? P.draw(n, z) : T.draw(z), gap: (right, left, k, W) => P.gap(right === 'ת' ? 'ח' : right, left, k, W) }; };
const source = `FORM=>(${tav})((${law})((${core})(FORM),(()=>{const move=${move};return move})(),${JSON.stringify(FIT)},${JSON.stringify(BASE)},${JSON.stringify(ROOF)}),(${footed})())`;
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, footed, about: 'Balance 100 עם Gravity 50: הכול שווה. Balance מעבה גזע אחד, Gravity מעבה את הבסיס או את הגג. בדרך החוצה קודם קו אחד נעשה עבה, ורק אחר כך השאר נעשים דקים.' };
