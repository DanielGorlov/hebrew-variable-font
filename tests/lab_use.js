// The new lab used by hand, with a real mouse and keyboard: moving, rounding, locks, options, balances, and the tools that change the points themselves.
const { chromium } = require('playwright'), path = require('path');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  process.on('unhandledRejection', e => { console.log(String(e.stack).slice(0, 600), er); process.exit(1); });
  await p.goto('file://' + path.resolve(__dirname, '../lab/index.html')); await p.waitForTimeout(300);
  const shot = async n => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  const at = (x, y, sel = '.bd.on>svg') => p.evaluate(([x, y, s]) => { const q = new DOMPoint(x, y).matrixTransform(document.querySelector(s).getScreenCTM()); return [q.x, q.y]; }, [x, y, sel]);
  const press = async (x, y, sel) => { const a = await at(x, y, sel); await p.mouse.click(...a); await p.waitForTimeout(20); };
  const drag = async (a, z, sel, mod) => { const A = await at(...a, sel), B = await at(...z, sel); await p.mouse.move(...A); await p.mouse.down(); if (mod) await p.keyboard.down(mod); await p.mouse.move((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); await p.mouse.move(...B); await p.mouse.up(); if (mod) await p.keyboard.up(mod); await p.waitForTimeout(30); };
  const set = (k, v) => p.click(`[data-set=${k}][data-v="${v}"]`), letter = n => p.click(`#letters [data-n="${n}"]`), key = k => p.keyboard.press(k);
  // a picture of every state of the letter, to see what an edit changed
  const all = n => p.evaluate(n => { const o = {}; for (const x of opts(n)) for (let k = 1; k <= 10; k++) for (const b of [0, .5, 1]) { const f = inkTest(n, val(n, x, (k - 1) / 8, b)); let s = ''; for (let y = .25; y < 15; y += .5) for (let i = -1.75; i < M[n].w + 2; i += .5) s += f(i, y) ? 1 : 0; o[x.i + k + '/' + b] = s; } return o; }, n);
  const diff = (a, z) => Object.keys(a).filter(k => a[k] !== z[k]), area = (a, z, k) => { let n = 0; for (let i = 0; i < a[k].length; i++) n += +z[k][i] - +a[k][i]; return n / 4; };
  const undo = () => key('Control+z'), count = n => p.evaluate(n => [T[n].N, M[n].sh.length, M[n].w], n);
  // makes one change, checks which states it touched and that undo brings everything back
  const only = async (name, n, touched, f, inkBy) => { const a = await all(n), c = await count(n); await f(); const z = await all(n), d = diff(a, z), want = Array.isArray(touched) ? touched : Object.keys(a).filter(touched); ok(JSON.stringify(d.sort()) === JSON.stringify(want.sort()) && (inkBy === undefined || Math.abs(area(a, z, d[0]) - inkBy) < .3), name, { d, ink: d[0] && area(a, z, d[0]), n: await count(n) }); return { a, z, c }; };
  const back = async (n, r, m = 'undo') => { await undo(); ok(!diff(r.a, await all(n)).length && String(await count(n)) === String(r.c), '   ' + m); };

  const at7 = k => k.startsWith('font7'), any = () => true, no = [], tool = async k => { await key('Escape'); await key('Escape'); await key(k); };
  // a line on the edge of the ink: its two ends, and the middle
  const edges = n => p.evaluate(n => { const v = now(), st = T[n]; return [...edgeOf(n, v, -1).e].map(i => { const A = st.p[i]; return { i, a: [X(v, A), Y(v, A)], b: [X(v, i), Y(v, i)], m: [(X(v, A) + X(v, i)) / 2, (Y(v, A) + Y(v, i)) / 2], h: flat(st, v, i) }; }); }, n);

  // ---- new shapes, on ד: only its 700 was drawn, so the other weights follow it ----
  await letter('ד'); await set('view', 'one'); await tool('v'); await key('7');
  let r = await only('rectangle outside the ink adds ink', 'ד', any, async () => { await tool('m'); await drag([1, 6], [3, 9]); }, 6); await shot('rect'); await back('ד', r);
  r = await only('rectangle inside the ink is white', 'ד', any, async () => { await tool('m'); await drag([4, 6], [6, 9]); }, -6); await shot('hole');
  const hole = (await count('ד'))[1] - 1; let r2 = await only('   turning it over fills the hole', 'ד', any, () => p.click(`[data-flips="${hole}"]`), 6); await undo();
  r2 = await only('   dragging the whole shape', 'ד', any, async () => { await p.click(`[data-shp="${hole}"]`); await drag([5, 7.5], [5, 10.5]); }); await undo();
  r2 = await only('   deleting it with the key', 'ד', any, async () => { await p.click(`[data-shp="${hole}"]`); await key('Delete'); }, 6); ok((await count('ד'))[1] === hole, '   and it is gone from the list'); await undo(); await back('ד', r);

  // ---- the same, on ח at 700: only that weight changes ----
  await letter('ח'); await key('7'); const V = await p.evaluate(() => ({ m: numsOf('ח', now()), b: S.b })); console.log('ח', V);
  r = await only('rectangle in one weight leaves the others', 'ח', ['font7/0', 'font7/0.5'], async () => { await tool('m'); await drag([1, 8], [3, 11]); }, -6); await back('ח', r);
  r = await only('pen: a bite out of the bottom of the left stem, only where the stem is wide enough', 'ח', ['font7/0', 'font7/0.5'], async () => { await tool('p'); for (const q of [[2, 15], [2, 12], [4, 12], [4, 15]]) await press(...q); }, -6); await shot('pen'); await back('ח', r);
  r = await only('pen: a bump on the left side', 'ח', at7, async () => { await tool('p'); for (const q of [[0, 7], [-1, 7], [-1, 9], [0, 9]]) await press(...q); }, 2); await back('ח', r);
  r = await only('pen: a corner cut off, one turn', 'ח', ['font7/0', 'font7/0.5'], async () => { await tool('p'); await press(7, 13); await press(5, 15); }, -4); await shot('corner'); await back('ח', r);
  r = await only('pen: a closed shape in the white', 'ח', ['font7/0'], async () => { await tool('p'); for (const q of [[8, 9], [9, 9], [9, 11], [8, 11], [8, 9]]) await press(...q); }, 2); await back('ח', r);
  r = await only('pen: Esc stops it', 'ח', no, async () => { await tool('p'); await press(2, 15); await press(2, 12); await key('Escape'); });

  const line = async (n, f) => (await edges(n)).find(f), mark = async (n, f) => { await tool('v'); const e = await line(n, f); await press(...e.m); return e; };
  r = await only('a step in the middle of a line', 'ח', at7, async () => { await mark('ח', e => !e.h && e.a[0] === 7 && e.b[0] === 7); await p.click('[data-act=step]'); }); await shot('step'); await back('ח', r);
  r = await only('deleting a line: the bottom of the right stem', 'ח', at7, async () => { await mark('ח', e => e.h && e.m[1] === 15 && e.m[0] > 9); await key('Delete'); }); await shot('del'); await back('ח', r);
  r = await only('deleting a round corner makes it sharp', 'ח', at7, async () => { await tool('c'); await press(.9, 2.9); await key('Delete'); }); await back('ח', r);
  r = await only('F bends a curve the other way', 'ח', () => true, async () => { await tool('c'); await press(.9, 2.9); await key('f'); }); await shot('flip'); await back('ח', r);

  // ---- width, for all the options and weights ----
  const wide = async n => p.evaluate(n => opts(n).flatMap(o => [1, 5, 7, 9].map(k => { const v = val(n, o, (k - 1) / 8, 0); return Math.min(...[...T[n].p.keys()].map(i => X(v, i))); })), n), fold = k => p.evaluate(k => { document.querySelector(`details[data-k=${k}]`).open = true; }, k);
  await fold('letter'); let l0 = await wide('ח'), c0 = await count('ח'); await p.click('[data-wide="l,1"]'); let l1 = await wide('ח'), c1 = await count('ח'); ok(c1[2] === c0[2] + 1 && l1.every((x, i) => x === l0[i] + 1), 'a cube of width on the left moves the letter in every weight', [c0, c1, l0, l1]); await undo(); ok((await count('ח'))[2] === c0[2], '   undo');
  await fold('letter'); await p.click('[data-wide="r,1"]'); ok((await count('ח'))[2] === c0[2] + 1 && String(await wide('ח')) === String(l0), 'a cube of width on the right moves nothing'); await undo();

  // ---- the lower guide line: it stands on the foot of the shared table, and moves with it (the table itself: lab_table.js) ----
  const others = await p.evaluate(() => Object.keys(DATA)), states = async () => { const o = {}; for (const n of others) o[n] = await all(n); return o; }, moved = (a, z) => others.filter(n => diff(a[n], z[n]).length).join('');
  const s0 = await states(), lineY = () => p.evaluate(() => { S.guides = true; go(); const y = +document.querySelector('.bd.on path[stroke="var(--low)"]').getAttribute('d').match(/ (\d+)H/)[1]; S.guides = false; go(); return y; }); ok(await lineY() === 8, 'the lower guide line at 700 is row 8'); await fold('table'); await p.click('[data-m="t-foot"] [data-st="-1"]'); const m1 = moved(s0, await states());
  ok(await lineY() === 9 && m1.includes('מ') && m1.includes('ס') && m1.includes('א') && !m1.includes('ח') && !m1.includes('ד'), '   a lower foot in the table takes it down, with what sits on it', m1); await undo(); ok(await lineY() === 8 && !moved(s0, await states()), '   undo brings back the line and all the letters');

  // ---- מ: moving, locks, corners, options, balances. Only 100, 400 and 600 to 900 are locked here ----
  await letter('מ'); await p.evaluate(() => { const f = opt('font'); delete f.L[2]; delete f.L[3]; delete f.L[5]; S.b = 0; S.want = [.75, 0]; go(); }); await set('view', 'one'); await tool('v');
  const G = (o, k, i) => p.evaluate(([o, k, i]) => +meas('מ').find(m => m.id === i).get(val('מ', opt(o), (k - 1) / 8, bAt(k))).toFixed(3), [o, k, i]), row = async (o, i) => { const r = []; for (let k = 1; k <= 9; k++) r.push(await G(o, k, i)); return r; }, locks = o => p.evaluate(o => Object.keys(opt(o).L).join(''), o);
  const foot = () => p.evaluate(() => { const v = now(), st = T['מ'], e = [...edgeOf('מ', v, -1).e].find(i => flat(st, v, i) && Y(v, i) > 6 && Y(v, i) < 14.9); return [(X(v, e) + X(v, st.p[e])) / 2, Y(v, e)]; }), slit = () => p.evaluate(() => { const v = now(); return [X(v, M['מ'].ix[4]), 14.5]; });
  await key('1'); const f0 = await row('font', 'f'); let q = await foot(); await drag(q, [q[0], q[1] - 2]); const f1 = await row('font', 'f'); ok(f1[0] === f0[0] + 2 && f1[3] === f0[3] && f1[1] >= f0[1] && f1[2] >= f0[2], 'the foot by hand at 100: 200 and 300 fill in, 400 stays', [f0, f1]);
  await undo(); ok(String(await row('font', 'f')) === String(f0), '   undo'); await key('Control+Shift+z'); ok(String(await row('font', 'f')) === String(f1), '   redo'); await undo();
  await key('3'); ok(!(await locks('font')).includes('3'), '300 is open'); let z = await slit(), w3 = await G('font', 3, 's'); await drag(z, [z[0] + 1.4, z[1]]); const w4 = await G('font', 3, 's'); ok((await locks('font')).includes('3') && w4 > w3 && w4 <= w3 + 2, '   an edit locks it', [w3, await G('font', 3, 's'), await locks('font')]); await p.click('#lockB'); ok(await G('font', 3, 's') === w3, '   opening the lock fills it again');
  await key('4'); z = await slit(); const s4 = await G('font', 4, 's'); await drag(z, [z[0] + .5, z[1]], undefined, 'Alt'); ok(await G('font', 4, 's') === s4 + .5, 'half a cube with Alt', [s4, await G('font', 4, 's')]); await undo();
  await key('1'); await tool('c'); const c = await p.evaluate(() => { const v = now(), i = M['מ'].ix[7]; return cornerOf(T['מ'], v, i); }); await drag([c[0] - .1, c[1] - .1], [c[0] - 3, c[1] - 3]); ok(await G('font', 1, 'r7') >= 2, 'an inner corner rounded by hand', await G('font', 1, 'r7')); await undo();
  await drag([10.9, .1], [8.4, 2.6]); ok(await p.evaluate(() => radius(T['מ'], now(), M['מ'].ix[1])) >= 2, 'a corner that was always sharp can be rounded'); await undo(); await tool('v');
  await p.click('[data-m="f"] .num'); await p.keyboard.type('5'); await key('Enter'); ok(await G('font', 1, 'f') === 5, 'a measure typed as a number', await G('font', 1, 'f')); await undo();
  await p.fill('#wtv', '250'); await key('Enter'); ok(Math.abs(await p.evaluate(() => S.t) - .1875) < 1e-9, 'a weight typed as a number: 250'); await p.fill('#wtv', '700'); await key('Enter'); await p.fill('#blv', '50'); await key('Enter'); ok(await p.evaluate(() => S.b === .5 && S.t === .75), 'a balance typed as a number: 50', await p.evaluate(() => [S.t, S.b]));
  await p.click('[data-ax="t,1"]'); ok(await p.evaluate(() => S.t) === .875, 'the plus beside the weight'); await p.click('[data-ax="t,-1"]'); await p.click('[data-ax="b,1"]'); ok(Math.abs(await p.evaluate(() => S.b) - .5833) < .01, 'the plus beside the balance moves half a cube', await p.evaluate(() => S.b)); await p.click('[data-ax="b,-1"]');
  const mid = () => p.evaluate(() => [0, .5, 1].map(b => meas('מ').find(m => m.id === 'f').get(val('מ', opt('font'), .75, b)))), b0 = await mid(); await set('oneB', 'true'); await p.click('[data-m="f"] [data-st="-1"]'); const b1 = await mid(); ok(b1[0] === b0[0] && b1[2] === b0[2] && b1[1] === b0[1] - 1, 'only this balance', [b0, b1]); await p.click('#freeB'); ok(String(await mid()) === String(b0), '   and letting it go', [b0, await mid()]); await undo(); await undo(); await set('oneB', 'false');
  await p.evaluate(() => { S.want = [.75, 0]; setB(0); }); await set('allW', 'true'); const h0 = await row('font', 'f'); await p.click('[data-m="f"] [data-st="-1"]'); const h1 = await row('font', 'f'); ok(h1.filter((x, i) => x < h0[i]).length >= 7, 'all the weights at once', [h0, h1]); await undo(); await set('allW', 'false');
  await set('view', 'opts'); await key('1'); const n1 = await G('1', 1, 'f'), xi = await p.evaluate(() => list().findIndex(c => c.o.i === '1')); await p.evaluate(() => { S.o = '1'; go(); }); q = await foot(); await p.evaluate(() => { S.o = 'font'; go(); }); await drag(q, [q[0], q[1] - 1], `.bd[data-x="${xi}"]>svg`); ok(await G('1', 1, 'f') === n1 + 1 && await p.evaluate(() => S.o) === '1', 'another option edited right in the comparison', [n1, await G('1', 1, 'f')]); await shot('opts');
  await p.click('.bd.on [data-take]'); ok(await p.evaluate(() => inFont(opt('1'), 1)), 'its 100 goes into the font'); await undo(); await undo();
  await key('Control+d'); ok(await p.evaluate(() => opts().length === DATA['מ'].o.length + 1 && /מהפונט|2/.test(opt().n)), 'Ctrl D copies an option'); await fold('opt'); await p.fill('#nameI', 'ניסיון'); await p.click('[data-drop]'); ok(await p.evaluate(() => opts().length === DATA['מ'].o.length), '   and it can be removed'); await undo(); ok(await p.evaluate(() => opts().some(o => o.n === 'ניסיון')), '   and brought back with its name'); await undo(); await undo(); await undo();
  await set('view', 'wts'); await letter('ר'); await key('1'); await p.waitForTimeout(40); const e0 = (await edges('ר')).find(e => !e.h && e.m[0] > 2 && e.m[0] < 9); await drag(e0.m, [e0.m[0] - 2, e0.m[1]]); ok((await p.evaluate(() => Object.keys(opt('font', 'ר').L).join(''))) === '17', 'a light weight for ר, right in the row of weights'); await undo();

  // ---- whatever he changes, all that is kept stands on whole and half cubes ----
  await letter('מ'); await set('view', 'one'); await tool('v'); const eq = (k, b) => p.evaluate(([k, b]) => { S.o = 'eq'; S.want = [(k - 1) / 8, 0]; setT((k - 1) / 8); typeB(b * 100); }, [k, b]), was = await p.evaluate(() => JSON.stringify(M));
  const off = () => p.evaluate(() => Object.entries(opt().L).flatMap(([k, l]) => l.filter(s => s.v.some(x => Math.abs(2 * x - Math.round(2 * x)) > 1e-6) || k > 1 && s.b % 1 && Math.abs(s.b - snapB((k - 1) / 8, s.b)) > .001).map(s => [k, s.b])));
  const stem = async d => { const l = await p.evaluate(() => numsOf('מ', now())[0]), e = (await edges('מ')).find(e => !e.h && Math.abs(e.m[0] - l) < .01 && Math.abs(e.a[1] - e.b[1]) > 5); await drag(e.m, [e.m[0] + d, e.m[1]]); }, leftAt = () => p.evaluate(() => opt().L[7].map(s => numsOf('מ', s.v)[0]));
  await eq(7, 0); await p.evaluate(() => { toggleLock(); toggleLock(); }); ok(!(await off()).length, 'a weight that is locked again keeps its balances on the cubes', await off()); await undo(); await undo();
  await eq(7, .25); const left0 = await leftAt(); await stem(1); ok(!(await off()).length && (await leftAt()).every((x, i) => x === left0[i] + 1), 'a line moved between two kept balances moves by a whole cube in all of them', [left0, await leftAt()]); await undo();
  await eq(8, 5 / 7); await p.evaluate(() => { S.allW = S.oneB = true; go(); }); await stem(1); ok(!(await off()).length, 'one balance in all the weights lands on the cubes of each weight', await off()); await undo();
  await p.evaluate(() => { S.allW = S.oneB = false; S.o = 'font'; S.want = [.75, 0]; setT(.75); }); ok(await p.evaluate(() => JSON.stringify(M)) === was, '   and undo brought all of it back');

  // ---- the anchor points show only while he edits ----
  await letter('ח'); await set('view', 'one'); await tool('v'); await key('7'); const pts = () => p.locator('#boards .pt').count(), sel = () => p.evaluate(() => !!S.sel || S.shp >= 0), big = () => p.locator('#boards').boundingBox();
  ok(await pts() === 0, 'at rest there are no points'); const side = [3, 8], empty = [9, 13], grey = async () => { const q = await big(); await p.mouse.click(q.x + 20, q.y + q.height / 2); await p.waitForTimeout(20); };
  const markIt = async () => { const e = (await edges('ח')).find(e => !e.h && e.m[0] === 0); await press(...e.m); return await pts() > 5 && await sel(); };
  ok(await markIt(), '   a press on a line shows them'); await press(...empty); ok(await pts() === 0 && !await sel(), '   a press on an empty place of the board hides them', [await pts(), await sel()]);
  await markIt(); await press(...side); ok(await pts() === 0 && !await sel(), '   and in the middle of the ink'); await markIt(); await grey(); ok(await pts() === 0 && !await sel(), '   and on the grey around the letter', [await pts(), await sel()]);
  await markIt(); await p.mouse.click(700, 100); ok(await pts() === 0, '   and on the empty part of the top bar'); await markIt(); await key('Escape'); ok(await pts() === 0 && !await sel(), '   and Esc');
  await markIt(); await p.click('[data-ax="t,1"]'); ok(await pts() === 0 && await sel(), '   moving on the axes hides them, and the marked line stays', [await pts(), await sel()]); await p.click('[data-ax="t,-1"]'); await grey(); ok(!await sel(), '   until a press outside');
  await markIt(); await p.click('[data-go=text]'); await p.click('[data-go=letter]'); ok(await pts() === 0, '   and going to the text and back'); await markIt(); await grey();
  await set('tool', 'round'); ok(await pts() > 5, 'the round tool shows its corners'); await grey(); ok(await pts() === 0, '   a press outside hides them'); await set('tool', 'move'); ok(await pts() === 0, 'choosing the arrow alone shows nothing');
  await set('view', 'opts'); await p.mouse.click(...await at(3, 8, '.bd[data-x="1"]>svg')); await p.waitForTimeout(30); ok(await pts() === 0 && await p.evaluate(() => S.o !== 'font'), 'choosing another option shows no points', await pts()); await set('view', 'one');

  // ---- a new letter, deleting it, and the notebook sketch ----
  await letter('ה'); await p.click('[data-new=""]'); ok(await p.evaluate(() => M['ה'] && S.tool) === 'rect', 'an empty letter starts with the rectangle'); await drag([0, 0], [11, 2]); await tool('m'); await drag([8, 2], [11, 15]); await tool('m'); await drag([0, 4], [3, 15]); await shot('new'); ok(await p.evaluate(() => Object.values(opt('font', 'ה').L).length === 1 && M['ה'].sh.length === 3 && inkTest('ה', val('ה', opt('font', 'ה'), 0, 0))(1, 8)), 'three rectangles make a letter, in every weight', await count('ה'));
  await fold('letter'); await p.click('[data-dropl]'); ok(await p.evaluate(() => !M['ה']), 'the letter is deleted'); await undo(); ok(await p.evaluate(() => M['ה']?.sh.length === 3), '   and brought back'); await p.evaluate(() => { while (M['ה']) back(past, next); }); await letter('ב'); await p.click('[data-new="כ"]'); ok(await p.evaluate(() => JSON.stringify(M['ב'].sh) === JSON.stringify(M['כ'].sh)), 'a letter can start from another one'); await p.evaluate(() => { while (M['ב']) back(past, next); });
  await letter('ח'); await set('view', 'one'); await fold('sk'); await set('sk', '2'); await shot('sketch'); ok(await p.locator('.bd image, .bd img').count() > 0, 'the notebook sketch beside the letter'); await set('sk', '0');

  // ---- looking ----
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.down('Space'); ok(await p.evaluate(() => S.clean), 'Space shows the clean letter'); await shot('clean'); await p.keyboard.up('Space'); ok(!await p.evaluate(() => S.clean), '   until it is let go');
  for (const t of ['w', 'b', 'all', 'a', 'word']) { await set('tab', t); await p.waitForTimeout(60); await shot('tab-' + t); ok(await p.evaluate(() => $('draw').querySelectorAll('path').length) > 0, 'the panel below: ' + t); }
  await p.fill('#wordL', 'חמה'); await p.waitForTimeout(40); await set('tab', 'w'); await p.click('[data-go=text]'); await p.waitForTimeout(60); await shot('text'); await p.click('[data-w]'); await p.click('[data-go=letter]');
  await p.evaluate(() => document.activeElement.blur()); await key('Tab'); ok(await p.evaluate(() => $('letters').hidden && $('draw').hidden && $('panel').hidden), 'Tab hides the panels'); await key('Tab'); ok(await p.evaluate(() => !$('panel').hidden), '   and brings them back');
  await p.click('#helpB'); await shot('help'); await p.click('#loadAll'); const t0 = await p.evaluate(() => allText()); await p.fill('#loadT', 'שלום'); await p.click('#loadGo'); ok(/לא נקרא/.test(await p.textContent('#copyS')), 'text that is not letters is refused'); await p.fill('#loadT', t0); await p.click('#loadGo'); ok(await p.evaluate(t => JSON.stringify(M) === JSON.stringify(JSON.parse(t).letters), t0), 'all the letters come back from text');
  await p.click('#allB'); await p.waitForTimeout(50); await shot('letters'); await p.click('#allB');
  const text = () => p.evaluate(() => JSON.stringify(Object.keys(M).sort().map(n => [n, M[n]]))), j = await text(); await p.reload(); await p.waitForTimeout(300); const j2 = await text(); let d = 0; while (j[d] === j2[d] && d < j.length) d++; ok(j2 === j, 'everything is there after a reload', [j.slice(d - 60, d + 60), j2.slice(d - 60, d + 60)]);
  console.log('errors', er); await b.close(); process.exit(bad || er.length ? 1 : 0);
})();
