// On a copy: the letters from the parts of the spec (chapter 3): roof, stem, foot, fill, arm. The look stays the same.
// Usage: node tools/split_shapes.js in.json out.json
const fs = require('fs'), src_ = require('path').join(__dirname, '../lab/src/');
const E = new Function(fs.readFileSync(src_ + 'engine.js', 'utf8') + fs.readFileSync(src_ + 'structure.js', 'utf8') + ';return{X,Y,R,bend,bare,num}')();

// An item of a part: a point of the outline as it is today (its number), or a new point [x, y]. x and y are numbers, or functions of the state.
// a(i): the quarter circle that leads to point i comes along. name: what the measures call a new point.
const a = i => ({ i, arc: i }), roof = (...p) => ['roof', 'גג', p], stem = (name, ...p) => ['stem', name, p], foot = (...p) => ['foot', 'כף רגל', p], fill = (...p) => ['fill', 'השלמה', p], arm = (...p) => ['arm', 'זרוע', p];
const x = i => s => s.x(i), y = i => s => s.y(i), slit = s => s.y(9) > 2; // מ: only the 900 is closed above the slot
const L = 'גזע שמאל', R_ = 'גזע ימין';
const PLAN = {
  'א': [23, roof(0, 1, 2, 3), arm(a(6), [4, 2], a(4), 5), stem(R_, a(14), 8, a(9), 10, 11, 13), foot(15, a(16), 17, 18), stem(L, 19, 20, 21, 22)],
  'ג': [14, roof(0, 1, [6, 2], 5), stem(L, 6, a(7), 12, a(13), 9, 10), stem(R_, 4, [6, 2], 2, 3)],
  'ד': [9, roof(2, 3, 4, 1), stem('גזע', [5, 2], 5, 6, [5, 15]), foot(8, a(0), [5, 15], 7)],
  'ו': [7, roof(2, 3, [3, 2], 1), stem('גזע', [2, 2], [3, 2], 4, [2, 15]), foot(6, a(0), [2, 15], 5)],
  'ר': [7, roof(2, 3, [10, 2], 1), stem('גזע', [6, 2], [10, 2], 4, [6, 15]), foot(6, a(0), [6, 15], 5)],
  'ת': [13, roof(3, 4, [11, 2], 2), stem(R_, [6, 2], [11, 2], 5, [6, 15]), foot(7, a(8), [6, 15], 6), stem(L, 1, 9, 10, [2, 15]), foot(12, a(0), [2, 15], 11)],
  // the big corner at the bottom is wider than the right stem, so the base carries it and the stem runs into the base
  'כ': [10, roof(7, 8, [9, 2], 6), stem('בסיס', 2, 3, a(4), [9, 3], 9, a(0), 1), stem(R_, 5, [9, 2], [9, 10], [8, 10])],
  'נ': [10, roof(3, 4, [6, 2], 2), stem('בסיס', 8, 9, a(0), [6, 3], 5, a(6), 7), stem(R_, 1, [6, 2], [6, 11], [5, 11])],
  'ם': [12, roof(2, 3, [11, 2], 1), stem(L, 10, a(11), [7, 15], 5, 6, a(0)), fill(7, 8, [10, 15], [7, 15]), stem(R_, 9, [11, 2], 4, [10, 15])],
  'ס': [15, roof(6, 7, [11, 2], 5), stem(L, 13, a(14), [7, 15], 1, a(2), 3, a(4)), fill(9, 10, a(11), [11, 6], 8, a(0)), stem(R_, 12, [11, 2], [11, 11], [10, 11])],
  'מ': [17, roof(0, 1, [11, 2], 16),
    stem(L, { i: 10, at: [s => slit(s) ? Math.max(4, s.x(12)) : s.x(10), 2] }, { i: 11, arc: 11, at: [x(11), s => slit(s) ? Math.max(2, 6 - s.x(12)) : s.y(11)] }, 12, 13, 14, a(15)),
    fill({ at: [s => Math.max(3, s.x(12)), 2], arc: 15, name: 23 }, { at: [x(9), 2], name: 19 }, { at: [x(9), y(9)], name: 20 }, { at: [x(12), y(9)], name: 21 }, { at: [x(12), s => slit(s) && s.x(12) < 3 ? 5 : 2], name: 22 }),
    foot(5, 6, a(7), { at: [11, y(7)], name: 18 }, 2, a(3), 4),
    stem(R_, { i: 8, at: [x(8), s => slit(s) ? 2 : s.y(8)] }, { i: 9, arc: 9, at: [x(9), 2] }, [11, 2], { at: [11, y(2)], name: 24 }, { at: [x(8), y(2)], name: 17 })]};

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
