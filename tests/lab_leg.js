// ו ר ד, the letters with one leg (spec, chapters 5 to 7): the leg grows in even steps from one cube at 100, the width stays, and the white under the roof goes with the weight. Read from the ink
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.resolve(__dirname, '../lab/index.html');
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok ' : 'BAD', m, c ? '' : JSON.stringify(x)); };
// the letter: its width, the white to the right of the leg, and the step of the leg
const LEG = { 'ו': [4, 0, 3 / 8], 'ר': [9, 0, 5 / 6], 'ד': [10, 2, 2 / 3] }, KS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// the white under the roof is as deep as it is high: 2 with a round of 2, and in the heavy weights a slit as in כ, one cube each way at 900 (Daniel, 26.12, 22:36). A thin leg makes it smaller, so that a cube of the leg always stays
const SIDE = [2, 2, 2, 2, 2, 2, 2, 1.5, 1], ROUND = [2, 2, 2, 2, 2, 2, 2, 1, 0], near = (a, b) => Math.abs(a - b) <= .06;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 1000 } }), er = []; p.setDefaultTimeout(4000); p.on('pageerror', e => er.push(e.message)); await p.goto(U); await p.waitForTimeout(300);
  const seen = await p.evaluate(ks => { const o = {}, D = .02; for (const n of ['ו', 'ר', 'ד']) o[n] = ks.map(k => { const v = val(n, opt('font', n), (k - 1) / 8, 0), on = inkTest(n, v), w = T[n].w; let leg = 0, right = 0, left = 0; for (let x = D / 2; x < w; x += D) { if (on(x, 14.9)) leg += D; else if (leg) right += D; else left += D; } let deep = 0, high = 0; for (let x = left + D / 2; x < w && !on(x, 2.01); x += D) deep += D; for (let y = 2.01; y < 15 && !on(left + .01, y); y += D) high += D; return { w, leg, right, deep, high, round: radius(T[n], v, M[n].kd.find(q => q[0] === 'leg')[1]) }; }); return o; }, KS);
  for (const n in LEG) { const [W, right, step] = LEG[n], w = k => 1 + step * (k - 1);
    ok(await p.evaluate(n => Object.keys(opt('font', n).L).join(), n) === KS.join(), `${n} is there in nine weights`);
    ok(seen[n].every((s, i) => near(s.leg, w(i + 1))), '   the leg grows from one cube in even steps', seen[n].map(s => s.leg.toFixed(2))); ok(seen[n].every(s => s.w === W && near(s.right, right)), `   the width stays ${W}, and so does the white on the right`, seen[n].map(s => [s.w, s.right]));
    ok(seen[n].every((s, i) => [s.deep, s.high].every(x => near(x, Math.min(SIDE[i], w(i + 1) - 1)))), '   the white under the roof is as deep as it is high: 2, at 800 1.5, at 900 1, and always leaves a cube of the leg', seen[n].map(s => [s.deep.toFixed(2), s.high.toFixed(2)]));
    ok(seen[n].every((s, i) => near(s.round, Math.min(ROUND[i], w(i + 1) - 1))), '   and its corner is round, until it is sharp at 900', seen[n].map(s => s.round));
    ok(await p.evaluate(n => String(val(n, opt('font', n), 1.125, 0)) === String(val(n, opt('font', n), 1, 0)), n), '   1000 is not decided, so it stays as 900'); }
  ok(await p.evaluate(ks => ks.every(k => !strays('leg', k).some(e => 'ורד'.includes(e.n))), KS), 'none of them is an exception to the table', await p.evaluate(ks => ks.map(k => strays('leg', k)), KS));
  ok(!er.length, 'no errors', er); await b.close(); console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
})();
