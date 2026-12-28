// A proposal for כ נ in the light weights, on a copy, 28.12. He said (14:42): on the sliders כ נ do not match the others in the light weights, the heavy ones are fine; the base and the roof should fit in all the letters in a more uniform way
// The rule: from 100 to 400 the base of כ נ is the base of ם, so it is as thick as the roof, and their stem is as thick as those of ח at balance 50, in every balance. From 700 they are the law of today. 500 and 600 are the way between
const C = require('./closed_rules'), move = require('./move_lines');
const STEM = [1, 1.5, 2.5, 3];
const letter = (n, k, q = 0, h = .5) => { const z = C.letter(n, k, q, 13, h); if (!'כנ'.includes(n) || k > 6) return z; const s = z.z, g = C.heights(k, h);
  let y, r; if (k < 5) { y = 15 - g.foot; r = STEM[k - 1]; } else { const t = (k - 4) / 3, end = C.letter(n, 7, q, 13, h).z; r = Math.round(2 * (3 + (end.r - 3) * t)) / 2; y = s.R + [7, 5][k - 5]; }
  const d = { roof: 0, foot: 0, base: s.y - y, left: 0, right: 0, stem: r - s.r }, m = move(n, k, s, d), [body, ...cut] = C.draw(n, m); return { ...z, z: m, body, cut: cut.filter(Boolean), stems: [m.r], base: 15 - m.y }; };
module.exports = { letter, STEM };
