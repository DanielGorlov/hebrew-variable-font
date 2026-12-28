// One law for the corners (28.12 17:14): where the letter is round outside, a cube of black at least stays between that round and the white, and no stem comes off its roof. In every weight, balance, height and width, between the drawn states too
// And מ at 900 (17:16) has the white of ם, from the roof to the foot, with a slit of one cube. Usage: node tests/one_corner.js
const A = require('../tools/even_rules'), { corner } = require('./one_corner_measure'), bad = [], EPS = .02; let n = 0;
for (const W of [9, 11, 13, 17]) for (let k = 1; k <= 9; k += .25) for (let q = 0; q <= .5; q += .0625) for (let h = 0; h <= 1; h += .125) for (const c of 'סםמכנחת') {
  const z = A.state(c, k, q, W, h), at = `${c} ${k * 100} width ${W} balance ${q * 200} gravity ${h * 100}`, w = corner(A, c, z); n++; if (w) bad.push(`${at}: ${w}`);
  if (c === 'מ' && k === 9) { const m = A.state('ם', 9, q, W, h); if (Math.abs(m.R - z.R) + Math.abs(m.end - z.end) > EPS || z.sr - z.sl < 1 - EPS || z.x - z.sr < 1 - EPS) bad.push(`${at}: not the white of ם with a slit and a foot`); } }
console.log(bad.length ? `${bad.length} broken of ${n}\n${bad.slice(0, 8).join('\n')}` : `${n} states, no torn corner and no loose stem`); process.exitCode = bad.length ? 1 : 0;
