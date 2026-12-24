// On a copy: every letter from a roof and one or two stems, as in ח. A foot, a fill, a base and the curves belong to their stem. The look stays the same.
// Usage: node tools/split_shapes.js in.json out.json
const fs = require('fs'), src_ = require('path').join(__dirname, '../lab/src/');
const E = new Function(fs.readFileSync(src_ + 'engine.js', 'utf8') + fs.readFileSync(src_ + 'structure.js', 'utf8') + ';return{X,Y,R,bend,bare,num}')();

// An item of a part: a point of the outline as it is today (its number), or a new point [x, y]. x and y are numbers, or functions of the state.
// a(i): the quarter circle that leads to point i comes along. name: what the measures call a new point.
// w(i): a point that waits on point i without a size, so that the curve beside it can get smaller and leave a straight piece
const a = i => ({ i, arc: i }), w = i => ({ at: [s => s.x(i), s => s.y(i)] }), roof = (...p) => ['גג', p], stem = (name, ...p) => [name, p];
const x = i => s => s.x(i), y = i => s => s.y(i), top = s => Math.min(s.y(9), 5);
const L = 'גזע שמאל', R_ = 'גזע ימין', ONE = 'גזע', BOTH = 'שני הגזעים והבסיס';
// After the shapes: the white that closes at 1000, as [the line on its left, the line on its right, the width that is left].
// In ם and ס the base joins the two stems, so the three are one shape: a stem that moves alone would open a hole in the base.
const PLAN = {
  'א': [23, [roof(1, 2, 3, a(4), 5, a(6)), stem(R_, a(14), 8, a(9), 10, 11, 13), stem(L, 19, 20, 15, a(16), w(16), 17, 22)]],
  'ג': [14, [roof(0, 1, [6, 2], 5), stem(R_, 4, [6, 2], 2, 3), stem(L, 6, a(7), 12, a(13), 9, 10)]],
  'ד': [9, [roof(2, 3, 4, 1), stem(ONE, 5, 6, 7, w(8), 8, a(0), w(0))]],
  'ו': [7, [roof(2, 3, [3, 2], 1), stem(ONE, [3, 2], 4, 5, w(6), 6, a(0), w(0))]],
  'ר': [7, [roof(2, 3, [10, 2], 1), stem(ONE, [10, 2], 4, 5, w(6), 6, a(0), w(0))]],
  'ת': [13, [roof(3, 4, [11, 2], 2), stem(R_, [11, 2], 5, 6, w(7), 7, a(8), w(8)), stem(L, 1, 9, 10, 11, w(12), 12, a(0))]],
  'כ': [10, [roof(7, 8, [9, 2], 6), stem(ONE, 5, [9, 2], 9, a(0), 1, 2, 3, a(4))]],
  'נ': [10, [roof(3, 4, [6, 2], 2), stem(ONE, 1, [6, 2], 5, a(6), 7, 8, 9, a(0))]],
  'ם': [12, [roof(2, 3, [11, 2], 1), stem(BOTH, 10, a(11), 7, 8, 9, [11, 2], 4, 5, 6, a(0))], [7, 9, 0]],
  'ס': [15, [roof(6, 7, [11, 2], 5), stem(BOTH, 13, a(14), 9, 10, a(11), 12, [11, 2], 8, a(0), 1, a(2), 3, a(4))], [9, 12, 0]],
  // the ink above the slot of the 900 belongs to the left stem, all the way to the right side; in the other weights it has no height.
  // The right stem goes up into it, so nothing opens between them when the slot moves, but not into the curve of a wide shoulder (row 5)
  'מ': [17, [roof(0, 1, [11, 2], 16), stem(R_, a(9), { at: [x(9), top], name: 17 }, [11, top], 2, a(3), 4, 5, 6, a(7), 8), stem(L, [11, 2], { at: [11, y(9)], name: 18 }, 10, a(11), 12, 13, 14, a(15))], [12, 5]]};
// built this way from the start: only the names are new
const NAMED = { 'ח': [15, ['גג', R_, L]] };

// kd and e10 of the letter are read by the numbers of the old outline. A letter that was saved without them gets the slit or the white of the plan, and its kinds in the lab
function split(n, l) {
  const T = E.bare(l); if (NAMED[n]?.[0] === T.N) return { ...l, nm: NAMED[n][1].slice() };
  const plan = PLAN[n]; if (!plan || T.N !== plan[0]) return l;
  const parts = plan[1].map(([name, ps]) => ({ name, ps: ps.map(p => typeof p === 'number' ? { i: p } : Array.isArray(p) ? { at: p } : p) })), flat = parts.flatMap(p => p.ps);
  const to = i => { const c = flat.findIndex(q => q.arc === i); return c < 0 ? flat.findIndex(q => q.i === i) : c; };
  const one = v => { const s = { x: i => E.X(v, i), y: i => E.Y(v, i) }, f = (q, k) => q.at ? typeof q.at[k] === 'function' ? q.at[k](s) : q.at[k] : k ? s.y(q.i) : s.x(q.i);
    return [...flat.flatMap(q => [E.num(f(q, 0)), E.num(f(q, 1))]), ...flat.map(q => q.i === undefined ? 0 : E.num(E.R(T, v, q.i)))]; };
  const out = { ...l, sh: parts.map(p => [p.ps.map(q => q.arc === undefined ? [0, 0] : E.bend(T, q.arc))]), q: parts.map(() => 0), nm: parts.map(p => p.name), o: JSON.parse(JSON.stringify(l.o)) };
  for (const o of out.o) for (const k in o.L) for (const s of o.L[k]) s.v = one(s.v);
  if (l.ix) { out.ix = l.ix.map(to); flat.forEach((q, j) => { if (q.name) out.ix[q.name] = j; }); for (let j = 0; j < out.ix.length; j++) out.ix[j] ??= -1; }
  if (l.kd) out.kd = l.kd.map(([r, ...p]) => [r, ...p.map(to)]);
  if (plan[2]) out.e10 = plan[2].map((p, k) => k < 2 ? to(p) : p);
  return out;
}
module.exports = { split };
if (require.main === module) { const src = JSON.parse(fs.readFileSync(process.argv[2])), res = {}; for (const n in src) { res[n] = split(n, src[n]); console.log(n, src[n].sh.length, '→', res[n].sh.length, (res[n].nm || []).join(', ')); } fs.writeFileSync(process.argv[3], JSON.stringify(res)); }
