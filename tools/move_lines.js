// One letter with its lines moved. n the letter, k the weight in hundreds, z the measures of the state (tools/closed_rules.js), d how many cubes every line moves: roof, foot (the base of ם מ ס ת), base (of כ נ), right, left, stem (of כ נ)
// The rounds follow the room that is left, by the same bounds as in the law. It needs nothing from outside, so the live page can take its text
const move = (n, k, z, d) => { const LOW = [2, 2.5, 3, 3, 3, 3, 2, 1, 0], to = (a, b, x) => Math.max(a, Math.min(b, x)), whole = x => x < 1 - 1e-6 ? 0 : x,
    // the smallest round inside a corner that leaves a cube of black before the round of 3 outside, for two lines of thickness a and b (spec ch. 5). Under a cube it is a cube
    need = (a, b) => { const x = Math.max(0, 3 - a), y = Math.max(0, 3 - b), t = x + y - 2; return x * x + y * y < 4.001 ? 0 : Math.max(1, t - Math.sqrt(Math.max(0, t * t - x * x - y * y + 4))); },
    s = { ...z }, R = s.R = z.R + d.roof;
    if ('חמםס'.includes(n)) { const l = s.l = z.l + d.left; s.end = n === 'ח' ? 15.2 : z.end - d.foot; s.top = R; s.sl = l; s.sr = l + z.sr - z.sl; if (n === 'מ') s.sy = s.end;
      if (n === 'מ' && k === 9) return { ...s, top: s.end - 1, x: Math.max(l + 2, z.W / 2) };
      s.x = Math.max(l + 1, z.x - d.right); if (!d.roof && !d.foot && !d.left && !d.right) return z;
      const r = z.W - s.x, w = s.x - l, f = 15 - s.end, h = Math.min(15, s.end) - R, m = Math.min(w, h) - 1, low = Math.min(r + f, (k + 3) / 2); s.rx = s.ry = 0; s.up = whole(Math.min(3, l + R, m)); s.ll = Math.min(z.ll, w - 1, h - 1) < 1 ? 0 : Math.min(z.ll, w - 1, h - 1); s.lr = n === 'ס' ? whole(Math.min(3, low, m, w - s.ll)) : n === 'מ' ? whole(Math.min(3, low, r + k - 2, m)) : 0; if (w < 3 && s.up > 1 && w < s.up) s.up = whole(w);
      // a thin left stem stays joined to the roof: the round under it is 4 less the stem, as long as the white is high enough for it
      s.up = Math.max(s.up, whole(Math.min(3, 4 - l, h, w)));
      if (n === 'ס' && w > 1.999) { s.ll = Math.min(need(l, f), w < 4 ? w / 2 : 3, h); s.lr = Math.max(s.lr, Math.min(need(r, f), w - s.ll, h)); } return s; }
    if ('כנ'.includes(n)) { s.r = to(1, z.W - 2, z.r + d.stem); s.y = z.y - d.base; if (d.stem || d.base || d.roof) s.c = Math.max(whole(Math.max(0, Math.min(LOW[k - 1], s.y - R - 1, z.W - s.r - 1))), Math.min(need(s.r, 15 - s.y), s.y - R)); return s; }
    const T = n === 'ת', end = T ? z.W : z.end, t0 = end - z.a, neck = t0 - z.d; if (T) { s.L = z.L + d.left; s.y = z.y - d.foot; s.e = Math.min(z.e, Math.max(0, s.y - R - 1)); }
    const t = to(1, T ? z.W - s.L - 1 : n === 'ו' ? end : end - 1, t0 + d.right); s.a = end - t; s.d = z.d > .001 && t >= 2 ? Math.max(1, t - neck) : 0; s.c = Math.min(z.c, s.d); return s; };
module.exports = move;
