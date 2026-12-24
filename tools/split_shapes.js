// On a copy: every letter from a roof and one or two stems, as in ח. A foot, a fill, a base and the curves belong to their stem. The look stays the same.
// Usage: node tools/split_shapes.js in.json out.json
const fs = require('fs'), src_ = require('path').join(__dirname, '../lab/src/');
const E = new Function(fs.readFileSync(src_ + 'engine.js', 'utf8') + fs.readFileSync(src_ + 'structure.js', 'utf8') + ';return{X,Y,R,bend,bare,num}')();

// An item of a part: a point of the outline as it is today (its number), or a new point [x, y]. x and y are numbers, or functions of the state.
// a(i): the quarter circle that leads to point i comes along. name: what the measures call a new point.
const a = i => ({ i, arc: i }), roof = (...p) => ['roof', 'גג', p], stem = (name, ...p) => ['stem', name, p];
const y = i => s => s.y(i);
const L = 'גזע שמאל', R_ = 'גזע ימין';
const PLAN = {
  'א': [23, roof(1, 2, 3, a(4), 5, a(6)), stem(R_, a(14), 8, a(9), 10, 11, 13), stem(L, 19, 20, 15, a(16), 17, 22)],
  'ג': [14, roof(0, 1, [6, 2], 5), stem(R_, 4, [6, 2], 2, 3), stem(L, 6, a(7), 12, a(13), 9, 10)],
  'ד': [9, roof(2, 3, 4, 1), stem(R_, 5, 6, 7, 8, a(0))],
  'ו': [7, roof(2, 3, [3, 2], 1), stem(R_, [3, 2], 4, 5, 6, a(0))],
  'ר': [7, roof(2, 3, [10, 2], 1), stem(R_, [10, 2], 4, 5, 6, a(0))],
  'ת': [13, roof(3, 4, [11, 2], 2), stem(R_, [11, 2], 5, 6, 7, a(8)), stem(L, 1, 9, 10, 11, 12, a(0))],
  'כ': [10, roof(7, 8, [9, 2], 6), stem(R_, 5, [9, 2], 9, a(0), 1, 2, 3, a(4))],
  'נ': [10, roof(3, 4, [6, 2], 2), stem(R_, 1, [6, 2], 5, a(6), 7, 8, 9, a(0))],
  'ם': [12, roof(2, 3, [11, 2], 1), stem(R_, 9, [11, 2], 4, [7, 15], 7, 8), stem(L, 10, a(11), [7, 15], 5, 6, a(0))],
  'ס': [15, roof(6, 7, [11, 2], 5), stem(R_, 12, [11, 2], 8, a(0), 9, 10, a(11)), stem(L, 13, a(14), [7, 15], 1, a(2), 3, a(4))],
  // the ink above the slot of the 900 belongs to the left stem, all the way to the right side; in the other weights it has no height
  'מ': [17, roof(0, 1, [11, 2], 16), stem(R_, a(9), { at: [11, y(9)], name: 17 }, 2, a(3), 4, 5, 6, a(7), 8), stem(L, [11, 2], { at: [11, y(9)], name: 18 }, 10, a(11), 12, 13, 14, a(15))]};

function split(n, l) {
  const T = E.bare(l), plan = PLAN[n]; if (!plan || T.N !== plan[0]) return l;
  const parts = plan.slice(1).map(([role, name, ps]) => ({ role, name, ps: ps.map(p => typeof p === 'number' ? { i: p } : Array.isArray(p) ? { at: p } : p) })), flat = parts.flatMap(p => p.ps);
  const one = v => { const s = { x: i => E.X(v, i), y: i => E.Y(v, i) }, f = (q, k) => q.at ? typeof q.at[k] === 'function' ? q.at[k](s) : q.at[k] : k ? s.y(q.i) : s.x(q.i);
    return [...flat.flatMap(q => [E.num(f(q, 0)), E.num(f(q, 1))]), ...flat.map(q => q.i === undefined ? 0 : E.num(E.R(T, v, q.i)))]; };
  const out = { ...l, sh: parts.map(p => [p.ps.map(q => q.arc === undefined ? [0, 0] : E.bend(T, q.arc))]), q: parts.map(() => 0), pr: parts.map(p => [p.role, p.name]), o: JSON.parse(JSON.stringify(l.o)) };
  for (const o of out.o) for (const k in o.L) for (const s of o.L[k]) s.v = one(s.v);
  if (l.ix) { out.ix = l.ix.map(i => flat.findIndex(q => q.i === i)); flat.forEach((q, j) => { if (q.name) out.ix[q.name] = j; }); for (let j = 0; j < out.ix.length; j++) out.ix[j] ??= -1; }
  return out;
}
module.exports = { split };
if (require.main === module) { const src = JSON.parse(fs.readFileSync(process.argv[2])), res = {}; for (const n in src) { res[n] = split(n, src[n]); console.log(n, src[n].sh.length, '→', res[n].sh.length, (res[n].pr || []).map(p => p[1]).join(', ')); } fs.writeFileSync(process.argv[3], JSON.stringify(res)); }
