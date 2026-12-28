// A proposal on a copy of tools/closed_rules.js, waits for Danny's word: one lawfulness of thickness for the whole font, 28.12. He asked for it at 14:22 (step back, the full picture, a big change of principle is welcome), at 14:44 (why the slider of the height does not behave as the one of the sides) and at 14:49 (do the whole research first, not כ נ alone)
// What the research found: in all of 14 open Hebrew fonts, in every weight, there are two thicknesses only, one of everything that lies and one of everything that stands, and they are the same in all the letters. Ours has up to seven in one weight, because we made up for the darkness of a letter with the thickness of its lines
// The law: in the middle of both sliders all the letters have the same two numbers. A slider takes the weight to one side of the letter: the line there gets thick, and all the others go to one cube, in every letter
// 1 the middle: every stem as thick as the stem of ח at balance 50 (that of נ 5 at most), every roof and every base as today
// 2 Balance: 0 to 100 on the slider is q from 0 to .5 here (his choice, 28.12 15:25 and 15:27: the first half looks much better). At 100 all is even. At 0 one stem is thick: the left one in ח מ ם ס, the right one in ת, the only one in כ נ ו ר ד. Roof, base and the other stem are one cube. כ has the stem of ר and the base of ם in every state, and נ has the stem of ו (28.12 15:10, he asked why כ נ do not move with Gravity: they had the base thick there). The numbers above .5, where the right stem is thick in all the letters, are still here, but no slider reaches them
// 3 Gravity: at 0 the base is thick, at 100 the roof. A letter without a base has at 0 a thin roof over its stems
// 4 both together, in a corner: roof and base as today
const { core, rules, ALL } = require('./closed_rules'), move = require('./move_lines');
const FIT = { ר: [1, 2, 3.5, 4.5, 6, 7, 7.5, 8, 9], ד: [1, 2, 3, 4, 5, 6, 6.5, 7, 8], ו: [1, 2, 3, 3.5, 4, 4.5, 5, 5, 5] }, BASE = [1, 2, 4, 5, 7, 8, 10, 11, 13], ROOF = [1, 2, 3.5, 5, 6, 7, 8.5, 9.5, 11];
const law = (C, move, FIT, BASE, ROOF) => { const mix = (a, b, t) => a + (b - a) * t;
  const nums = (n, k, q, W = 13, h = .5) => { if (k > 9) { if ('חמםס'.includes(n)) return C.nums(n, k, q, W, h); k = 9; } const i = k - 1, z = C.nums(n, k, .5, W, .5), w = (W - 3) / 10, wide = x => 1 + (x - 1) * w, m = C.nums('ח', k, .5, W, .5), t = m.l, thick = 2 * t - 1, r = z.R, b = Math.abs(2 * q - 1), g = Math.abs(2 * h - 1), up = h > .5;
    // the value of one line in the four ends: the middle, the end of Balance, the end of Gravity, and the corner of both
    const at = (mid, side, high, both) => mix(mix(mid, side, b), mix(high, both, b), g), c = C.nums('ם', k, q < .5 ? 0 : 1, W, up ? 1 : 0), low = 15 - c.end;
    const single = FIT[n] && Math.min(wide(FIT[n][i]), z.W - 1), kn = 'כנ'.includes(n), two = 'חמםס'.includes(n), foot = two && n !== 'ח';
    const roof = at(r, 1, up ? ROOF[i] : 1, c.R), base = kn ? at(r, 1, up ? 1 : BASE[i], low) : at(r, 1, up ? 1 : foot ? BASE[i] : r, n === 'ת' ? 1 : low), d = { roof: roof - r, foot: 0, base: 0, left: 0, right: 0, stem: 0 }, thin = up || foot || kn ? 1 : t;
    if (two) { const L = q < .5; d.foot = foot ? base - (15 - z.end) : 0; const most = n === 'מ' && k === 9 ? W - 3 : thick; d.left = at(z.l, L ? most : 1, thin, L ? most : 1) - z.l; d.right = at(t, L ? 1 : thick, thin, L ? 1 : thick) - (z.W - z.x); }
    else if (kn) { d.base = base - (15 - z.y); const full = Math.min(wide(FIT[n === 'כ' ? 'ר' : 'ו'][i]), z.W - 1); d.stem = at(n === 'נ' ? Math.min(t, wide(5)) : t, full, 1, full) - z.r; }
    else if (n === 'ת') { d.foot = base - (15 - z.y); d.left = at(t, 1, thin, 1) - (z.L - z.out); d.right = at(t, thick, thin, thick) - (z.W - z.a); }
    else d.right = at(Math.min(t, z.end), single, up ? 1 : single, single) - (z.end - z.a);
    return move(n, k, z, d); };
  return { ...C, nums }; };
const source = `FORM=>(${law})((${core})(FORM),(()=>{const move=${move};return move})(),${JSON.stringify(FIT)},${JSON.stringify(BASE)},${JSON.stringify(ROOF)})`;
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, about: 'ב-Balance 100 וב-Gravity 50 כל הקווים באותו עובי. Balance 0 מעבה גזע אחד בכל אות, Gravity מעבה את הגג או את הבסיס, וכל השאר נעשה דק.' };
