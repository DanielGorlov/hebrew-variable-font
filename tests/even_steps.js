// The steps from weight to weight (his yes, 29.12 09:43): no line of the font takes a step that is much bigger than the one beside it, ו is נ without its base and gets wider by three eighths a weight, 5 to 8 (29.12 12:16), and כ is a cube narrower than ח, with a stem that goes at nine tenths of the pace (29.12 11:58)
// Usage: node tests/even_steps.js [another law, for instance tools/before.js, which breaks it]
const path = require('path'), A = require(process.argv[2] ? path.resolve(process.argv[2]) : '../tools/even_rules'), K = [1, 2, 3, 4, 5, 6, 7, 8, 9]; let n = 0; const bad = [];
const is = (ok, t) => { n++; if (!ok) bad.push(t); }, near = (a, b) => Math.abs(a - b) < .02, steps = f => K.slice(1).map((k, i) => Math.abs(f(k) - f(K[i])));
for (const W of [9, 13, 17]) { const white = steps(k => { const z = A.nums('ח', k, 0, W); return z.x - z.l; });
  // at the usual width and at the widest every step of the white is the same. In the narrowest the last ones are kept for the foot of מ
  if (W > 9) is(white.every(x => near(x, white[0])), `white of ח, ${W}: ${white}`); else is(Math.max(...white) <= 1.35 * white[0], `white of ח, ${W}: ${white}`);
  // the gap closes with the white, by the same measure until it is one cube
  const gap = steps(k => A.gap('ח', 'ח', k, W)).filter(x => x > .01); is(gap.every(x => near(x, gap[0])), `gap, ${W}: ${gap}`);
  for (const c of 'ורדכנ') { const s = steps(k => A.letter(c, k, 0, W).stems[0]); s.slice(1).forEach((x, i) => { if (W === 13) is(Math.abs(x - s[i]) <= .26, `stem of ${c}, ${W}, ${K[i + 1]}00: ${s}`); }); }
  for (const k of K) { const v = A.letter('ו', k, 0, W), u = A.letter('נ', k, 0, W), h = A.letter('ח', k, 0, W), c = A.letter('כ', k, 0, W); is(near(v.W, A.widthOf('ו', W) - .375 * (9 - k) * (W - 3) / 10), `ו ${k} ${W}: ${v.W} wide`); is(near(v.stems[0], Math.min(u.stems[0], v.W - 1)), `stem of ו ${k} ${W}`); is(near(c.W, h.W - 1) && near(c.stems[0], Math.min(1 + .9 * (h.stems[0] - 1), c.W - 2)), `כ ${k} ${W}: ${c.stems[0]} beside ${h.stems[0]}`); } }
{ const s = steps(k => A.nums('כ', k, 0, 13, .5, 1).y - A.nums('כ', k, 0, 13, .5, 1).R); is(s.every(x => near(x, s[0])), `opening at Contrast 100: ${s}`); }
console.log(`${n} checks, ${bad.length} wrong`); for (const b of bad.slice(0, 12)) console.log('  ' + b); if (bad.length) process.exitCode = 1;
