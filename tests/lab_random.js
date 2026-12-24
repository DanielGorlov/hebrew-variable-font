// Random work on the new lab: every tool, on every letter, weight and balance. Nothing may break, a change in one weight may not show in another one, and undo leads all the way back.
const { chromium } = require('playwright'), path = require('path'), assert = require('assert'), SECONDS = +(process.argv[2] || 12);
(async () => {
  const b = await chromium.launch(), all = await Promise.all([7, 1234, 99991].map(async seed0 => {
    const p = await b.newPage({ viewport: { width: 1300, height: 800 } }), er = []; p.on('pageerror', e => er.push(e.message)); await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
    const r = await p.evaluate(([seed0, ms]) => {
      let seed = seed0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)], int = (a, z) => a + Math.floor(rnd() * (z - a + 1)), bad = [], count = {}, all_ = () => JSON.stringify([MT, Object.keys(M).sort().map(n => M[n])]), start = all_(), t0 = performance.now(); let N = 0, most = 0;
      const picture = (n, o, k, b) => { const f = inkTest(n, val(n, o, (k - 1) / 8, b)); let s = ''; for (let y = .25; y < 15; y += 1) for (let x = -1.75; x < M[n].w + 2; x += 1) s += f(x, y) ? 1 : 0; return s; };
      // the locked weights that a change in this weight may not touch
      const rest = (n, o0, k) => opts(n).flatMap(o => Object.keys(o.L).map(Number).filter(j => o.i !== o0 || j !== k).flatMap(j => [0, .5, 1].map(b => picture(n, o, j, b)))).join();
      while (performance.now() - t0 < ms && bad.length < 4) {
        N++; const n = pick(Object.keys(M)); if (S.n !== n) { S.n = n; S.o = 'font'; } S.sel = null; S.shp = -1; pen = null; S.o = pick(opts()).i; setT(pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) / 8); setB(rnd()); S.allW = rnd() < .15; S.oneB = rnd() < .25; S.on = true;
        const st = T[n], v = now(), blank = !hasInk(), a = rnd(), i = Math.floor(rnd() * st.N), k = K(), o0 = S.o; let what = '', local = false; /* a point that waits on a slanted line cannot stand on the cubes */ const tilted = v => v.some((_, q) => q < T[n].N && !T[n].arc[q] && Math.abs(X(v, q) - X(v, T[n].p[q])) > 1e-6 && Math.abs(Y(v, q) - Y(v, T[n].p[q])) > 1e-6), kept_ = () => opts(n).flatMap(o => Object.entries(o.L).filter(q => +q[0] < 10).flatMap(q => q[1])), slant0 = kept_().some(s => tilted(s.v)), offGrid = () => kept_().filter(s => !tilted(s.v)).flatMap(s => s.v).filter(x => Math.abs(2 * x - Math.round(2 * x)) > 1e-6).length, off0 = offGrid(); const before = S.allW ? '' : rest(n, o0, k), locked = !!opt().L[k];
        const seg = () => { const e = [...edgeOf(n, v, -1).e].filter(i => !slanted(st, v, i) && !st.arc[i]); return e.length ? pick(e) : -1; };
        if (a < .2) { what = 'line'; if (!st.arc[i] && !slanted(st, v, i)) { const d = pick([-1, 1]); edit(u => moveEdge(st, u, i, d)); local = true; } }
        else if (a < .27) { what = 'point'; edit(u => movePoint(st, u, i, pick([-1, 0, 1]), 1)); local = true; }
        else if (a < .4) { what = 'corner'; if (canRound(st, v, i)) { edit(u => setR(st, u, i, radius(st, u, i) + pick([-1, .5, 1]))); local = true; } }
        else if (a < .48) { what = 'measure'; const m = pick(meas()); if (m) { step(m, m.get(v) + pick([-1, 1]) * m.s); local = true; } }
        else if (a < .54) { what = 'rectangle'; const x = int(-1, 9), y = int(0, 12); newShape([[x, y], [x + int(1, 3), y], [0, 0], [0, 0]].map((q, j, l) => j < 2 ? q : [j === 2 ? l[1][0] : x, y + 2])); local = true; }
        else if (a < .64) { what = 'pen'; const e = seg(); if (e >= 0) { const h = flat(st, v, e), A = st.p[e], c = h ? 0 : 1, lo = Math.ceil(Math.min(v[2 * A + c], v[2 * e + c])), hi = Math.floor(Math.max(v[2 * A + c], v[2 * e + c])), at = v[2 * e + 1 - c], d = pick([-2, -1, 1, 2]), P = (t, q) => h ? [t, q] : [q, t];
            if (hi - lo >= 1) { const s = int(lo, hi - 1), z = int(s + 1, hi); pen = { pts: [P(s, at)], ring: ringAt(st, e) }; for (const q of [P(s, at + d), P(z, at + d), P(z, at)]) if (!pen || penAdd(q, Math.round)) break; pen = null; local = true; } } }
        else if (a < .7) { what = 'step'; const e = seg(); if (e >= 0) { S.sel = { t: 'e', i: e }; ACT.step(); local = true; } }
        else if (a < .77) { what = 'delete'; const e = seg(); S.sel = rnd() < .5 && e >= 0 ? { t: 'e', i: e } : { t: pick(['p', 'c']), i }; ACT.del(); local = true; }
        else if (a < .8) { what = 'delete shape'; const s = Math.floor(rnd() * M[n].sh.length); if (M[n].sh.length > 1) { S.shp = s; ACT.dropS(s); } }
        else if (a < .82) { what = 'bend'; if (st.arc[i]) { S.sel = { t: 'c', i }; ACT.turn(); } }
        else if (a < .84) { what = 'width'; ACT.wide(pick(['l', 'r']), pick([-1, 1])); }
        else if (a < .86) { what = 'table'; const others = () => JSON.stringify(Object.keys(M).sort().map(n => [M[n].o.slice(1), Object.entries(M[n].o[0].L).filter(q => +q[0] !== k)])), was = S.allW ? '' : others(), r = pick(shared()); for (let z = 1 + int(0, 2); z--;) step(r, r.get() + pick([-1, 1]) * r.s); if (!S.allW && was !== others()) bad.push(['the table changed another weight', r.id, k]); }
        else if (a < .89) { what = 'lock'; toggleLock(); } else if (a < .91) { what = 'take'; take(S.o, K()); }
        else if (a < .95) { what = 'undo'; back(past, next); } else if (a < .97) { what = 'redo'; back(next, past); } else if (a < .985) { what = 'copy'; dup(); } else { what = 'remove'; if (S.o.startsWith('u')) drop(); }
        count[what] = (count[what] || 0) + 1; most = Math.max(most, past.length); const l = M[n]; if (!l) { bad.push(['gone', what]); break; }
        // the first ink of an empty letter is meant for all the weights
        if (local && !S.allW && !blank && before !== rest(n, o0, k)) bad.push(['another weight changed', what, n, o0, k, S.b, locked, slant0]);
        // whatever he does, all that is kept stands on whole and half cubes
        if (offGrid() > off0) bad.push(['off the cubes', what, n, o0, k, S.b, offGrid() - off0]);
        if (T[n].N !== mkST(l.w, l.sh, l.q).N) bad.push(['points', what, n]); if (!sound(l)) bad.push(['not sound', what, n]);
        for (const o of l.o) for (let j = 1; j <= 10; j++) { const q = val(n, o, (j - 1) / 8, bAt(j)); if (q.length !== 3 * T[n].N || q.some(x => !Number.isFinite(x)) || /NaN|undefined/.test(paths(T[n], q).join(''))) { bad.push(['broken', what, n, o.i, j]); break; } }
        if (what !== 'lock') for (let j = 1; j < 10; j++) { const u = val(n, opts(n)[0], (j - 1) / 8 + .12499, S.b), w = val(n, opts(n)[0], j / 8, S.b); if (u.some((x, y) => Math.abs(x - w[y]) > .02)) { bad.push(['jump', what, n, j]); break; } }
      }
      const full = most < 200; // it remembers 200 steps
      if (full) while (past.length) back(past, next); return { N, bad, count, back: full ? all_() === start : 'more than 200 steps' };
    }, [seed0, SECONDS * 1000]);
    console.log(seed0, JSON.stringify(r), er); return !r.bad.length && r.back && !er.length;
  }));
  await b.close(); assert(all.every(Boolean)); console.log('ok');
})();
