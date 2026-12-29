// At 1000 a letter is read from its outer line only (25.12 12:10): the white of מ ם ס is gone, and everything else is as at 900, in every state of the sliders and in every width. Usage: node tests/weight_1000.js
const { nums, draw } = require('../tools/even_rules'), bad = [], near = (a, b) => Math.abs(a - b) < 1e-6; let n = 0;
const roof = (c, z) => 'חמםס'.includes(c) || c === 'ת' || z.R !== undefined ? z.R : NaN;
for (const c of 'חתסםמכנורד') for (const W of [9, 13, 17]) for (let q = 0; q <= .5; q += .125) for (let h = 0; h <= 1; h += .125) for (const con of [0, .25, .5, .75, 1]) {
  const a = nums(c, 9, q, W, h, con), b = nums(c, 10, q, W, h, con), at = `${c} width ${W} contrast ${con * 100} balance ${q * 200} gravity ${100 - h * 100}`; n++;
  if (!near(roof(c, a), roof(c, b)) || !near(a.W, b.W)) bad.push(`${at}: the roof is ${a.R} at 900 and ${b.R} at 1000`);
  if ('מםס'.includes(c)) { if (!near(b.l, b.x) || !near(b.sl, b.sr)) bad.push(`${at}: white is left at 1000`); if (draw(c, b).slice(1).some(Boolean)) bad.push(`${at}: a white shape is drawn at 1000`); if (b.br !== (c === 'ם' ? 0 : 3)) bad.push(`${at}: the lower right corner`); }
  // כ: at 1000 a notch of one cube by one is left, right under the roof, in every state of the sliders (his words, 29.12 20:51, his yes 20:56)
  else if (c === 'כ') { if (b.r < a.r - 1e-6 || !near(b.W - b.r, 1) || !near(b.y - b.R, 1) || b.c) bad.push(`${at}: the notch of כ is ${b.W - b.r} by ${b.y - b.R}`); }
  // נ: the same notch, one cube high, with its stem as at 900 (29.12 23:18)
  else if (c === 'נ') { if (!near(b.r, a.r) || !near(b.x0, a.x0) || !near(b.y - b.R, 1) || b.c) bad.push(`${at}: the notch of נ is ${b.y - b.R} high`); }
  else if (draw(c, a).join() !== draw(c, b).join()) bad.push(`${at}: not as at 900`);
}
// with a low roof the shoulder of ס and its lower left corner share one side: they meet, and never cross
for (const W of [9, 13, 17]) for (let k = 1; k <= 10; k++) for (let q = 0; q <= .5; q += .125) for (let h = 0; h <= 1; h += .125) for (const con of [0, .25, .5, .75, 1]) { const z = nums('ס', k, q, W, h, con); n++; if (z.R + 3 > 15 - z.bl + 1e-6) bad.push(`ס ${k * 100} width ${W} contrast ${con * 100} balance ${q * 200} gravity ${100 - h * 100}: the shoulder ends at ${z.R + 3} and the corner begins at ${15 - z.bl}`); }
console.log(bad.length ? `${bad.length} broken of ${n}\n${bad.slice(0, 5).join('\n')}` : `${n} states, 1000 is as 900 without the white, and the corners of ס never cross`); process.exitCode = bad.length ? 1 : 0;
