// Three ways to even steps between the weights (29.12 18:02, "the principle is great, but let me look at more ideas"). WAITS for his choice, nothing of it is in the font
// ends  the first and the last of every measure are chosen so that the way between them is 2, 4, 6, 8 or 10 cubes. There are 8 steps, so all are equal and stand on quarters without rounding
// one   the number of the weight is the stem in cubes: 700 is a stem of 7, as in his first drawing. ח מ ם ס ת כ ר ד have one stem, 1 to 9, and the white of ח closes a cube a weight, 11 to 3. ו נ are too narrow for it and grow by three quarters
// eye   the black grows by the same amount in every step and not the line, so the lines go slowly at first and faster at the end, to the nearest quarter
// In all three the slit of מ is evened in the light weights only and the slit of ו ר ד is as high as it is deep
const { change } = require('./before_roof'), { source } = require('./even_rules'), { pieces } = require('./proposal_even');
const quarter = x => Math.round(4 * x + 1e-6) / 4, even = (a, b) => Array.from({ length: 9 }, (_, i) => a + (b - a) * i / 8), J = JSON.stringify;
// the stems that give equal steps of black: total is the black of the letter with a stem s in weight i
const calm = (total, a, b) => even(total(a, 0), total(b, 8)).map((t, i) => { let lo = 0, hi = 14; for (let j = 0; j < 50; j++) { const m = (lo + hi) / 2; if (total(m, i) < t) lo = m; else hi = m; } return quarter(lo); }), R = i => 1 + i / 2;
const WAYS = {
  ends: { white: { 9: [7, 6.25, 5.5, 4.75, 4, 3.34, 2.67, 2, 1], 13: even(11, 1), 17: even(15, 1) }, kaf: even(1, 9), resh: even(1, 9), dalet: even(1, 9), slim: even(1, 7), vav: even(4, 8), roof: even(5, 9) },
  one: { white: { 9: even(7, 3), 13: even(11, 3), 17: even(15, 3) }, kaf: even(1, 9), resh: even(1, 9), dalet: even(1, 9), slim: even(1, 7), vav: even(4, 8), roof: even(5, 9), round: 1 },
  eye: { white: { 9: [7, 6.5, 6, 5.25, 4.5, 3.75, 3, 2, 1], 13: calm((s, i) => 195 - (12 - s) * (15 - R(i)), 1, 11).map(s => 12 - s), 17: calm((s, i) => 255 - (16 - s) * (15 - R(i)), 1, 15).map(s => 16 - s) },
    kaf: calm((s, i) => 180 - (12 - s) * (15 - 2 * R(i)), 1, 9), resh: calm((s, i) => 11 * R(i) + s * (15 - R(i)), 1, 9), dalet: calm((s, i) => 12 * R(i) + s * (15 - R(i)), 1, 8), slim: calm((s, i) => 90 + 0 * i + s * 15, 1, 7), vav: even(4, 8), roof: even(5, 9) } };
WAYS.eye.slim = calm((s, i) => 10 * R(i) + (3 + i / 2) * R(i) + s * (15 - 2 * R(i)), 1, 7);
const list = (piece, t) => [piece[0], piece[0].replace(/\[[\d.,]+\]/, J(t))];
const make = w => { const cut = s => { const a = source.indexOf(s); return source.slice(a, source.indexOf('}', a) + 1); }, whites = cut('{"9":[7,6.25');
  const l = [[whites, J(w.white)], list(pieces.widthNow, w.vav), list(pieces.roofNun, w.roof), ["1 + .9 * (thick - 1)", `wide(${J(w.kaf)}[i])`], pieces.depth, pieces.slitMem, w.flat ? pieces.flat : pieces.tall, ['left = Math.min(inside(z.ll,', 'left = Math.min(inside(k > 1 ? 0 : z.ll,'],
    [pieces.leg[0], `"ר":${J(w.resh)},"ד":${J(w.dalet)},"ו":${J(w.slim)},"נ":${J(w.slim)}`], ['t >= 2 ? Math.max(1, Math.min(', 't >= 1.75 ? Math.max(Math.min(1, t - 1), Math.min(']];
  if (w.thousand) l.push(['s.r = to(1, z.W - 2,', "s.r = to(1, z.W - (n === 'כ' ? 1 : 2),"], ["return { ...z, r, c: Math.min(z.c, Math.max(0, z.W - r - 1)) }; }", "return { ...z, r: Math.max(r, z.W - 1), y: z.R + 1, c: 0 }; } if ('ורד'.includes(n)) return { ...z, a: 0, d: Math.min(z.a + (z.d || 1), z.end / 2), h: 1, c: 0 };"]);
  if (w.twelve) l.push(['ר: 11,', 'ר: 12,']);
  if (w.round) { l.push(['c: k > 8 ? 0 : whole(Math.min(d, h))', 'c: whole(Math.min(d, h, k > 8 ? 2 : 3))']); } else l.push(pieces.slitRound, pieces.round, pieces.roundLow);
  let s = change(l); if (w.round) s = change([[', TURN =', ', TURN =']], s.source.replaceAll('LOW = [2, 2.5, 3, 3, 3, 3, 2, 1, 0]', 'LOW = [2, 2.5, 3, 3, 3, 3, 3, 3, 2]')); return s; };
// He took the first way (29.12 20:37) and asked why כ is so different in it and why the slit of ו ר ד is 2 high at 900. So: the slit is one cube high in every weight, and כ keeps the ends he approved, 1 to 10, on the nearest quarter. kaf9 is the even way, 1 to 9. The other even way, 1 to 11, does not fit: two cubes of white stay at 900, so its last step would be a quarter
const flat = kaf => ({ ...WAYS.ends, kaf, flat: 1 });
Object.assign(WAYS, { pick: flat(even(1, 10).map(quarter)), kaf9: flat(even(1, 9)) });
// 29.12 20:51, his words: what כ is at 1000 should be its 900 (a white of one cube), and its 1000 is the same with an opening of one cube, at the top of the one there was. So its stem goes 1 to 11, the stem of ח in every weight, a cube and a quarter a step
// The same thought in ו ר ד, a proposal: at 900 one cube of white is left beside the stem, and at 1000 only a slit of one cube under the roof, with the leg out to the end of the roof. The slit takes half of the leg at most, so it never cuts the letter in two. thousand is that. For ר the stem of ח needs a letter of 12 (wide), as wide as כ; in 11 it keeps 1 to 9 and two cubes of white
Object.assign(WAYS, { last: { ...flat(even(1, 11)), thousand: 1 }, wide: { ...flat(even(1, 11)), resh: even(1, 11), twelve: 1, thousand: 1 } });
module.exports = { WAYS, ...Object.fromEntries(Object.entries(WAYS).map(([n, w]) => [n, make(w)])) };
