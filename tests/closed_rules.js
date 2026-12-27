// The closed rules (spec, chapters 4, 5, 7) hold in every weight, every balance, every roof and every place of the base: nothing under one cube, no round under one cube, and the numbers he closed on 27.12. Run: node tests/closed_rules.js
const { letter, ALL } = require('../tools/closed_rules'), bad = [], ok = (c, t) => c || bad.push(t), near = (a, b) => Math.abs(a - b) < .01;
const BASE = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], ROOF = [1, 2, 3, 4, 5, 6, 7, 8, 9], T = [0, .5, 1], low = (n, z) => 'חמםס'.includes(n) ? z.s.f : 'כנת'.includes(n) ? z.base : null; let n = 0;
for (let k = 1; k <= 9; k++) for (let i = 0; i <= 16; i++) for (const R of ROOF) for (const t of T) for (const c of ALL) { const q = i / 16, z = letter(c, k, q, 11, { R, base: t }), at = `${c} ${k}00 balance ${q * 100} roof ${R} base ${t * 100}`; n++;
  z.stems.forEach(t => ok(t > 1 - 1e-6, `${at}: a stem of ${t.toFixed(2)}`)); z.turns.forEach(r => ok(r < .001 || r > 1 - 1e-6, `${at}: a round of ${r.toFixed(2)}`));
  if (z.neck) ok(z.neck > 1 - 1e-6, `${at}: a neck of ${z.neck.toFixed(2)}`); if (z.deep) ok(z.deep > 1 - 1e-6, `${at}: an upper slit ${z.deep.toFixed(2)} deep`); if (z.h) ok(z.h > 1 - 1e-6, `${at}: an opening of ${z.h.toFixed(2)}`); if (z.base) ok(z.base > 1 - 1e-6, `${at}: a base of ${z.base}`);
  // 27.12 16:11: the base goes from 2 cubes (or the usual one where it is lower) to the middle between the roof and the ground, and a thick roof pushes it down to that middle
  if ('םסת'.includes(c) || c === 'מ' && k < 9) { const b = BASE[k - 1], mid = (15 - R) / 2; ok(near(low(c, z), Math.min(mid, [Math.min(2, b), b, Math.max(b, mid)][2 * t])), `${at}: the base is ${low(c, z)}`); }
  // 27.12 12:55 and 16:11: the strip of מ at 900 starts in row 7 with every base, and 3 cubes under a thick roof
  if (c === 'מ' && k === 9) ok(near(z.s.top, Math.max(7, R + 3)) && z.s.sr - z.s.sl > .99, `${at}: the strip starts in row ${z.s.top}`);
  // 27.12 16:11: the roof of ת is as wide as the letter
  if (c === 'ת') ok(z.body.startsWith('M0 0H12V'), `${at}: the roof is not of the whole width`); }
// what he closed, in numbers
// 27.12 14:55: from 200 a stem with an upper slit is 2 wide at least, so the slit is always there and a cube deep at least
const LEGS = { ו: [1, 2, 2, 17 / 8, 5 / 2, 23 / 8, 13 / 4, 29 / 8, 4], ר: [1, 2, 8 / 3, 7 / 2, 13 / 3, 31 / 6, 6, 41 / 6, 23 / 3], ד: [1, 2, 7 / 3, 3, 11 / 3, 13 / 3, 5, 17 / 3, 19 / 3] };
for (const n in LEGS) LEGS[n].forEach((t, i) => [0, .5, 1].forEach(q => ok(near(letter(n, i + 1, q).stems[0], t), `stem of ${n}, ${i + 1}00 ${q * 100}`)));
for (let k = 1; k <= 9; k++) for (let i = 0; i <= 16; i++) for (const n of 'ורדת') { const z = letter(n, k, i / 16); ok(k < 2 ? !z.deep : z.deep > 1 - 1e-6 && z.h > .9, `${n} ${k}00: the upper slit`); if (k > 1) ok(z.stems[z.stems.length - 1] > 2 - 1e-6, `${n} ${k}00: a stem under 2`); }
[1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(k => { ok(near(letter('כ', k, .5).stems[0], 1 + 3 / 8 * (k - 1)), 'stem of כ at 50, ' + k); ok(near(letter('נ', k, .5).stems[0], 1 + (k - 1) / 4), 'stem of נ at 50, ' + k); ok(near(letter('ם', k).s.f, 1 + (k - 1) / 2), 'base of ם, ' + k);
  ok(near(letter('כ', k).h, [12, 11.5, 9, 7, 5.5, 4, 3, 2, 1][k - 1]), 'the opening of כ, ' + k); if (k > 6) for (const n of 'ורדת') ok(near(letter(n, k).h, letter('כ', k).h), `the slit of ${n} on the line of כ, ` + k); });
// 27.12 16:45 to 16:54: ת is ח with a foot of one cube: the same white, and the same two stems together, the heavy one always on the right. At 50 the white stands in the middle of the whole letter:
// above, the left stem is as thick as the neck, and below, the left stem with its foot is as wide as the right one. So the two sides look alike
for (const W of [7, 8, 9, 11, 13, 15]) for (let k = 1; k <= 9; k++) for (let i = 0; i <= 16; i++) { const h = letter('ח', k, i / 16, W), z = letter('ת', k, i / 16, W), at = `ת ${k}00 balance ${i / .16} width ${W}`, [a, b] = h.stems.slice().sort((x, y) => x - y); n++;
  ok(near(z.gap, h.W - a - b), `${at}: the white is ${z.gap.toFixed(2)}, in ח ${(h.W - a - b).toFixed(2)}`); ok(near(z.W, h.W + 1) && near(z.W - z.gap - z.stems[0] - z.stems[1], 1), `${at}: the foot is not one cube long`);
  ok(near(z.stems[0], Math.max(1, a - .5)), `${at}: the left stem is ${z.stems[0].toFixed(2)}`); if (k > 1 && W > 10) ok(near(z.neck, z.stems[0]), `${at}: the neck is ${z.neck.toFixed(2)}, the left stem ${z.stems[0].toFixed(2)}`);
  if (i === 8 && k > 1 && W > 10) ok(near(1 + z.stems[0] + z.gap / 2, z.W / 2), `${at}: the white is not in the middle`); }
console.log(bad.length ? [...new Set(bad)].slice(0, 20).join('\n') + `\n${bad.length} broken of ${n}` : `all closed rules hold, ${n} states`); process.exit(bad.length ? 1 : 0);
