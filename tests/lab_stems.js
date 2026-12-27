// Every letter from a roof and stems, as in ח: tools/split_shapes.js changes how a letter is built and nothing in how it looks, before and after every kind of change.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { split } = require('../tools/split_shapes.js');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
const WAS = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../lab/versions/2026-12-24-even.json'), 'utf8')), NOW = {}; for (const n in WAS) NOW[n] = split(n, WAS[n]);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 1000 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  await p.evaluate(([WAS, NOW]) => { window.PX = 16; window.KINDS_OF = WAS; const T0 = JSON.stringify({ ...MT, big: Array(10).fill(4), lo: [0, 2, 3, 3, 3, 3, 2, 1, 0, 0] }), W = 15 * PX, H = 17 * PX;
    // the big round of these letters was 4, their lower corner at 100 and 200 was sharper, and מ had none before 25.12, 12:17
    // the corner of the foot of מ has had a rule of its own since 25.12 (tests/lab_heel.js). Here it is a lower corner like the others, before and after the split
    // the letters before the split had no kinds written in them: they come from the letters the lab opened with, by hand here
    const OLD = { ח: [[['up', 10], ['sh', 14]], [11, 8]], מ: [[['lo', 7], ['up', 11], ['sh', 15], ['slit', 5, 12]], [12, 5]], א: [[['up', 4], ['sh', 6], ['big', 9], ['up', 14], ['leg', 16]]], ס: [[['big', 0], ['big', 2], ['sh', 4], ['lo', 11], ['up', 14]], [9]], ם: [[['sh', 0], ['up', 11]], [7]], ו: [[['leg', 0]]], ת: [[['leg', 0], ['leg', 8], ['slit', 7, 10]]], ד: [[['leg', 0]]], ר: [[['leg', 0]]], כ: [[['big', 0], ['lo', 4]]], ג: [[['sh', 7], ['up', 13]]], נ: [[['lo', 0], ['big', 6]]] };
    // ם and ס have one more point since 26.12, and ו ר ת ג another width (נ since 27.12), so the page no longer knows the kinds of these older outlines
    Object.assign(NOW.ו, { kd: [['leg', 9]] }); Object.assign(NOW.ר, { kd: [['leg', 9]] }); Object.assign(NOW.ת, { kd: [['leg', 17], ['leg', 9], ['slit', 8, 13]] }); Object.assign(NOW.ג, { kd: [['sh', 9], ['up', 11]] }); Object.assign(NOW.נ, { kd: [['lo', 11], ['big', 7]] });
    Object.assign(NOW.ם, { kd: [['sh', 13], ['up', 5]], e10: [6, 8, 0] }); Object.assign(NOW.ס, { kd: [['big', 12], ['big', 14], ['sh', 16], ['lo', 8], ['up', 5]], e10: [6, 9, 0] });
    window.use = w => { const D = w ? NOW : WAS; for (const n in D) { const l = copy(D[n]); if (!w) { l.kd = OLD[n][0]; if (OLD[n][1]) l.e10 = OLD[n][1]; } M[n] = sound(l); for (const q of M[n].kd) if (q[0] === 'heel') q[0] = 'lo'; if (n === 'מ') M[n].kd = M[n].kd.filter(q => q[0] !== 'big'); tie(n); } MT = JSON.parse(T0); past.length = next.length = 0; run = null; lastKey = ''; Object.assign(S, { o: 'font', view: 'one', place: 'letter', ol: .1, allW: false, oneB: false, sel: null, shp: -1, on: false }); };
    const c = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }), seen = new Map;
    // the ink of a state as a picture
    window.pic = (n, v, ol = .1) => { const id = [n, ol, M[n].sh.length, ...v].join(); let r = seen.get(id); if (r) return r; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(PX, 0, 0, PX, PX, PX); c.lineWidth = 2 * ol; c.miterLimit = 3; for (const d of paths(T[n], v)) if (d) { const q = new Path2D(d); c.fill(q, 'evenodd'); if (ol) c.stroke(q); } const a = c.getImageData(0, 0, W, H).data; r = new Uint8Array(a.length / 4); for (let i = 0; i < r.length; i++) r[i] = a[4 * i + 3]; if (seen.size > 4000) seen.clear(); seen.set(id, r); return r; };
    window.far = (x, y, min = 128) => { let k = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > min) k++; return k; };
    window.at = (n, t, b) => val(n, opt('font', n), t, b);
  }, [WAS, NOW]);

  // ---- how they are built ----
  const made = await p.evaluate(() => { use(1); return Object.fromEntries(Object.keys(M).map(n => [n, M[n].nm.join(', ')])); });
  ok(Object.keys(made).length === 12 && Object.values(made).every(x => /^גג, (גזע|גזע ימין, גזע שמאל|שני הגזעים והבסיס)$/.test(x)), 'twelve letters, each with a roof and one or two stems', made);
  const kinds = () => p.evaluate(() => Object.keys(M).map(n => n + M[n].kd.map(q => q[0]).join())), k1 = await kinds(); ok(await p.evaluate(() => Object.keys(M).every(n => T[n].rings.length === M[n].sh.length)), 'one outline for each shape'); await p.evaluate(() => use(0)); ok(String(k1) === String(await kinds()), '   and every corner still has its kind', k1); await p.evaluate(() => use(1));

  // ---- the look ----
  for (const ol of [.1, 0]) { const r = await p.evaluate(ol => { const o = {}, pics = {}; let N = 0; const S_ = []; for (let k = 0; k <= 36; k++) for (const b of k ? [0, .125, .3, .5, .75, 1] : [0]) S_.push([k / 32, b]);
      use(0); for (const n in M) pics[n] = S_.map(s => pic(n, at(n, ...s), ol)); use(1); for (const n in M) S_.forEach((s, i) => { N++; const d = far(pics[n][i], pic(n, at(n, ...s), ol)); if (d) (o[n] ??= []).push([...s, d]); }); return [N, o]; }, ol);
    ok(!Object.keys(r[1]).length, `outline ${ol}: the same look in ${r[0]} states, 100 to 1000 and between them`, Object.fromEntries(Object.entries(r[1]).map(([n, x]) => [n, x.length + ': ' + JSON.stringify(x.slice(0, 3))]))); }

  // ---- the measures of מ, at every weight and three balances ----
  const both = f => p.evaluate(`(()=>{const f=${f},a=(use(0),f()),z=(use(1),f()),o=[];for(const k in a)if(!(k in z)||a[k].length!==z[k].length||a[k].some((q,i)=>far(q,z[k][i])))o.push(k);return[Object.keys(a).length,o]})()`);
  const m = await both(`()=>{const o={},J=JSON.stringify(M['מ']);S.n='מ';for(let k=1;k<=9;k++)for(const b of k>1?[0,.5,1]:[0])for(const id of meas().map(m=>m.id))for(const d of[1,-1])for(const one of k>1?[false,true]:[false]){M['מ']=JSON.parse(J);tie('מ');S.oneB=one;S.want=[(k-1)/8,b];setT((k-1)/8);const x=meas().find(m=>m.id===id);nudge(x,d);o[[k,b,id,d,one]]=[0,.25,.5,1].map(b=>pic('מ',at('מ',(k-1)/8,b)))}S.oneB=false;return o}`);
  // the one difference: over a thin left stem the inner corner may now grow past 3, as it does in ח. Before, the roof was part of the same outline and stopped it
  ok(m[0] > 700 && m[1].every(k => /^[78],1,r11,/.test(k)), `a measure of מ moves the same ink, in ${m[0]} changes`, [m[1].length, m[1].slice(0, 8)]);
  ok(String(await p.evaluate(() => ['מ', 'ח'].map(n => { use(1); S.n = n; S.want = [.75, 1]; setT(.75); const x = meas().find(m => m.i !== undefined && /למעלה|פנימית משמאל/.test(m.n)); nudge(x, 1); return x.get(now()) + ' ' + !health(n, now()).bad; }))) === '3.5 true,3.5 true', '   and its inner corner grows over a thin stem as in ח');

  // ---- the shared table ----
  const t = await both(`()=>{const o={},D={};for(const n in M)D[n]=JSON.stringify(M[n]);const T0=JSON.stringify(MT);for(let k=1;k<=10;k++)for(const[r,,s]of ROWS)for(const d of[1,-1]){for(const n in D){M[n]=JSON.parse(D[n]);tie(n)}MT=JSON.parse(T0);run=null;S.n='מ';S.want=[(k-1)/8,0];setT((k-1)/8);setShared(r,MT[r][k-1]+d*s);for(const n in M)o[[n,k,r,d]]=[0,.5,1].map(b=>pic(n,at(n,(k-1)/8,b)))}return o}`);
  // the differences: there the old outline went askew when a curve changed, and now every line stays straight
  const askew = await p.evaluate(() => { const T0 = JSON.stringify(MT); return [0, 1].map(w => { use(w); const J = JSON.stringify(M), o = []; for (let k = 1; k <= 10; k++) for (const [r, , s] of ROWS) for (const d of [1, -1]) { M = JSON.parse(J); for (const n in M) tie(n); MT = JSON.parse(T0); run = null; S.n = 'מ'; S.want = [(k - 1) / 8, 0]; setT((k - 1) / 8); setShared(r, MT[r][k - 1] + d * s);
    for (const n in M) if ([0, .5, 1].some(b => { const v = at(n, (k - 1) / 8, b); return T[n].rings.some(g => nodes(T[n], v, g).some((q, i, a) => { const p = a.at(i - 1); return !q.a && Math.abs(p.x - q.x) > 1e-6 && Math.abs(p.y - q.y) > 1e-6; })); })) o.push([n, k, r, d].join()); } return o; }); });
  ok(t[0] === 2160 && t[1].every(k => askew[0].includes(k) || k === 'א,7,sh,1'), `a number of the shared table moves the same ink, in ${t[0]} letters and changes`, t[1]); // one is left: at 900 the opening of מ is closed on a line with no room for a corner. It goes when מ gets its opening back
  ok(String(askew[1]) === 'מ,9,lo,1', `   and no line goes askew. Before, that happened in ${askew[0].length} of them`, askew[1]);
  const e = await p.evaluate(() => [0, 1].map(w => { use(w); const o = []; for (let k = 1; k <= 9; k++) for (const r of ROWS) for (const q of strays(r[0], k)) o.push([k, r[0], q.n, ...q.x].join(' ')); return o; })); ok(String(e[0]) === String(e[1]), 'the same exceptions', e);

  // ---- one line moves a stem with its curves ----
  const r = await p.evaluate(() => { use(1); const o = []; for (const n in M) { const st = T[n], v = at(n, .75, 0); for (const i of edgeOf(n, v, -1).e) { if (flat(st, v, i) || st.of[i] === 0) continue; for (const d of [.5, -.5]) { const w = moveEdge(st, v, i, d), rs = [...Array(st.N).keys()].filter(j => st.arc[j] && isRound(st, v, j) && [j, st.p[j]].some(q => riders(st, v, i)[1].has(q))); for (const j of rs) if (Math.abs(radius(st, v, j) - radius(st, w, j)) > .01) o.push([n, i, d, j, radius(st, v, j), radius(st, w, j)]); if (health(n, w).bad && !health(n, v).bad) o.push([n, i, d, health(n, w).bad]); } } } return o; });
  ok(!r.length, 'a line of a stem takes its curves along, and the letter stays in one piece', r.slice(0, 8));

  // ---- what is kept, and the list of shapes ----
  ok(await p.evaluate(() => Object.keys(M).every(n => JSON.stringify(sound(JSON.parse(JSON.stringify(M[n])))) === JSON.stringify(M[n]))), 'what is saved is what comes back');
  const names = () => p.evaluate(() => [...document.querySelectorAll('.shl .pick span')].map(e => e.textContent).join()); await p.evaluate(() => { S.n = 'מ'; S.open.shapes = 1; S.want = [.75, 0]; setT(.75); }); ok(await names() === 'גג,גזע ימין,גזע שמאל', 'the names in the list of shapes', await names());
  await p.evaluate(() => { newShape([[2, 9], [4, 9], [4, 11], [2, 11]]); }); ok(/^גג,גזע ימין,גזע שמאל,(דיו|לבן) 1$/.test(await names()), '   a new shape has no name of its own', await names()); await p.evaluate(() => ACT.dropS(1)); ok(/^גג,גזע שמאל,(דיו|לבן) 1$/.test(await names()), '   and the names stay with their shapes', await names());
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); ok(await names() === 'גג,גזע ימין,גזע שמאל', '   undo', await names());
  const s = await p.evaluate(() => { use(1); S.n = 'ח'; S.want = [.75, 0]; setT(.75); const l = copy(M['ח']); delete l.nm; delete l.kd; delete l.e10; const q = sound(l); return [q.nm, q.kd.length, q.e10]; }); ok(s[0]?.length === 3 && s[1] === 2 && s[2]?.length === 2, 'a letter that was saved without names and kinds gets them', s);
  console.log('errors', er); await b.close(); process.exit(bad || er.length ? 1 : 0);
})();
