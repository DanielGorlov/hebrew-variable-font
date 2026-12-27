// The proposal of an even way along the four axes (tools/even_rules.js, 27.12 17:20): no two weights alike, no axis that goes back, no slider that stands still, and nothing thinner than a cube. Run: node tests/even_rules.js
const even = require('../tools/even_rules'), { ALL } = even, now = require('../tools/closed_rules'), bad = [], near = (a, b, e = 1e-6) => Math.abs(a - b) < e; let n = 0; const ok = (t, w) => { n++; if (!t) bad.push(w); };
for (const way of ['keep', 'far']) { const { letter, heights, leg } = even[way];
const TWO = 'חמםס', edge = (c, z) => TWO.includes(c) ? [z.l, z.W - z.x] : [];
for (let k = 1; k <= 9; k++) { const e = [0, .5, 1].map(h => heights(k, h)); ok(e[0].R === 1 && e[1].R === 2 && e[2].R === (way === 'far' ? 5 : 1 + e[1].foot), 'the roof at the three states');
  for (let i = 0; i <= 40; i++) { const h = i / 40, g = heights(k, h), up = 15 - g.R - g.open - g.foot, at = `${k}00 height ${h * 100}`, j = h < .5 ? 0 : 1, t = 2 * h - j;
    for (const m in g) ok(near(g[m], e[j][m] * (1 - t) + e[j + 1][m] * t), `${at}: ${m} does not go in a straight line`);
    ok(g.open > 1 - 1e-6 && g.foot > 1 - 1e-6 && g.slit > 1 - 1e-6, `${at}: under a cube`); ok(g.foot <= (15 - g.R) / 2 + 1e-6, `${at}: the foot is over the middle`);
    ok(k < 3 ? near(up, 0) : up > 2 - 1e-6, `${at}: the base of כ נ is ${up} from the line of ס`); if (k > 6) ok(near(g.slit, g.open), `${at}: the slit has left the line of כ נ`); if (k < 9) ok(g.open > heights(k + 1, h).open + .2, `${at}: כ נ as in the next weight`); } }
// the usual height is as closed, only the stem of ו ר ד from 300 to 800 is a little different
for (const c of 'חתסםמכנ') for (let k = 1; k <= 9; k++) for (const q of [0, .5, 1]) { const a = letter(c, k, q), b = now.letter(c, k, q); ok(a.body === b.body && a.cut.join() === b.cut.join(), `${c} ${k}00 balance ${q * 100} is not as closed`); }
for (const c of 'ורד') { ok(near(leg(c, 1), 1) && near(leg(c, 2), 2) && near(leg(c, 9), now.leg(c, 9)), `${c}: the ends of the stem`); for (let k = 2; k < 8; k++) ok(near(leg(c, k + 1) - leg(c, k), leg(c, k + 2) - leg(c, k + 1)), `${c}: the steps of the stem at ${k}00`); ok(Math.max(...[3, 4, 5, 6, 7, 8].map(k => Math.abs(leg(c, k) - now.leg(c, k)))) < .51, `${c}: far from what is closed`); }
// the balance to the sides fills the whole slider, evenly, in every weight
for (const c of TWO) for (let k = 2; k <= 9; k++) for (let i = 0; i <= 40; i++) { const q = i / 40, z = letter(c, k, q).z; if (c === 'מ' && k === 9) continue; const [l, r] = edge(c, z); ok(near(l, 1 + (1 - q) * (k - 1), .01) && near(r, 1 + q * (k - 1), .01), `${c} ${k}00 balance ${q * 100}: stems ${l.toFixed(2)} ${r.toFixed(2)}`); }
// every drawing is whole
for (const c of ALL) for (let k = 1; k <= 9; k += .5) for (const q of [0, .2, .5, 1]) for (const W of [7, 11, 15]) for (const h of [0, .2, .5, .7, 1]) { const z = letter(c, k, q, W, h); ok(![z.body, ...z.cut].some(d => /NaN|undefined|Infinity/.test(d)), `${c} ${k} ${q} ${W} ${h} is not a drawing`); }
// the weight says how much white there is: it keeps its size, and in the closed letters the ink stays
if (way === 'keep') for (let k = 1; k <= 9; k++) for (let i = 0; i <= 40; i++) { const g = heights(k, i / 40), u = heights(k, .5); ok(near(g.R + g.foot, u.R + u.foot) && near(g.open, u.open) && near(g.slit, u.slit), `${k}00 height ${i * 2.5}: the white changes its size`); }
}
console.log(bad.length ? bad.slice(0, 14).join('\n') + `\n${bad.length} broken of ${n}` : `the proposal is even, ${n} states`); process.exit(bad.length ? 1 : 0);
