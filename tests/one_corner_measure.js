// What is wrong at the round corners of one letter: a torn corner, or a stem that comes off its roof. For tests/one_corner.js and tests/principles.js
// points along the outline of a white shape, arcs with their real curve
const walk = d => { const out = []; let x = 0, y = 0; for (const [, c, a] of d.matchAll(/([MHVAZ])([^MHVAZ]*)/g)) { const v = a.trim().split(/\s+/).map(Number), x0 = x, y0 = y; if (c === 'M') [x, y] = v; if (c === 'H') x = v[0]; if (c === 'V') y = v[0]; if (c === 'A') [x, y] = v.slice(5); if (c === 'M' || c === 'Z') { out.push([x, y]); continue; }
  const m = 16; if (c !== 'A') { for (let i = 1; i <= m; i++) out.push([x0 + (x - x0) * i / m, y0 + (y - y0) * i / m]); continue; }
  const f = v[1] / v[0]; // an ellipse is a circle, pressed in the height
  if (f !== 1 && Math.abs(f - 1) > 1e-6) { const cx = Math.max(x0, x), cy = Math.max(y0, y), a0 = Math.atan2((y0 - cy) / v[1], (x0 - cx) / v[0]), a1 = Math.atan2((y - cy) / v[1], (x - cx) / v[0]), A0 = a0 < 0 ? a0 + 2 * Math.PI : a0, A1 = a1 < 0 ? a1 + 2 * Math.PI : a1; for (let i = 1; i <= m; i++) { const t = A0 + (A1 - A0) * i / m; out.push([cx + v[0] * Math.cos(t), cy + v[1] * Math.sin(t)]); } continue; }
  const r = v[0], dx = (x - x0) / 2, dy = (y - y0) / 2, q = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, r * r - q * q)) * (v[4] ? 1 : -1), cx = x0 + dx - h * dy / q, cy = y0 + dy + h * dx / q, a0 = Math.atan2(y0 - cy, x0 - cx); let da = Math.atan2(y - cy, x - cx) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  for (let i = 1; i <= m; i++) out.push([cx + r * Math.cos(a0 + da * i / m), cy + r * Math.sin(a0 + da * i / m)]); } return out; };
const EPS = .02;
const corner = (A, c, z) => { if ('ורד'.includes(c)) return ''; const d = A.draw(c, z).filter(Boolean); if (d.join().includes('NaN')) return 'not a number';
  const P = 'כנ'.includes(c) ? walk(d[0]).filter(([x, y]) => x < z.W - z.r + EPS && y > z.R - EPS && y < z.y + EPS) : d.slice(1).flatMap(walk);
  if ('סכנ'.includes(c)) { const far = Math.max(0, ...P.filter(([x, y]) => x > z.W - 3 && y > 12).map(([x, y]) => Math.hypot(x - z.W + 3, y - 12))); if (far > 2 + EPS) return `נשאר ${(3 - far).toFixed(2)} שחור בפינה הימנית`;
    if (c === 'ס') { const f = Math.max(0, ...P.filter(([x, y]) => x < z.bl && y > 15 - z.bl).map(([x, y]) => Math.hypot(x - z.bl, y - 15 + z.bl))); if (z.bl - f < 1 - EPS) return `נשאר ${(z.bl - f).toFixed(2)} שחור בפינה השמאלית`; } }
  if ('סםמחת'.includes(c)) { const o = c === 'ת' ? 1 : 0, l = c === 'ת' ? z.L - 1 : z.l, x = Math.min(...P.filter(p => p[1] < z.R + .004).map(p => p[0])) - o;
    // between two drawn states a twentieth of a cube may be missing
    if (x < 3.95 && x < l + .95) return `הגזע השמאלי לא מחובר לגג`; if (P.some(([X, Y]) => X - o < 3 && Y < z.R + 3 && Math.hypot(X - o - 3, Y - z.R - 3) > 3)) return 'הלבן חוצה את הכתף'; }
  return ''; };
module.exports = { corner, walk };
