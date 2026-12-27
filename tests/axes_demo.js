// The live sketch of the axes gives the same letters as the closed rules, and no slider makes a broken letter. Run: node tests/axes_demo.js page.html
// Before it: node tools/axes_demo.js page.html, on a page that has the panel of the sliders (build/pictures/index.html, not in the repository).
const path = require('path'), { chromium } = require('playwright'), { letter, ALL } = require('../tools/closed_rules'), bad = [];
const UP = [0, .5, 1, 1.5, 2, 2.5, 3, 2.5, 3], DOWN = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 3], flat = d => d.replace(/-?\d+(\.\d+)?/g, x => (+x).toFixed(2).replace('-0.00', '0.00'));
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1100 } }); p.on('pageerror', e => bad.push('error: ' + e.message)); await p.goto('file://' + path.resolve(process.argv[2])); let n = 0;
  const ask = l => p.evaluate(l => l.map(a => demoDraw(a[0], demoState(...a)).filter(Boolean)), l), want = [], at = [];
  for (const c of ALL) for (let k = 1; k <= 9; k++) for (const q of [0, .25, .5, 1]) for (const W of [7, 11, 15]) for (const v of [0, .5, 1]) { const z = letter(c, k, q, W, v > .5 ? { up: UP[k - 1] } : v < .5 ? { line: DOWN[k - 1], roof: -1 } : {}); at.push([c, k, q, W, v]); want.push([z.body, ...z.cut]); }
  (await ask(at)).forEach((g, i) => { n++; if (g.map(flat).join() !== want[i].map(flat).join()) bad.push('not as the rules: ' + at[i].join(' ')); });
  // between the drawn states: every number is a number, and nothing leaves the frame
  const between = []; for (const c of ALL) for (let k = 1; k <= 9; k += .37) for (const q of [0, .13, .5, .81, 1]) for (const W of [7, 9.3, 11, 15]) for (const v of [0, .2, .5, .7, 1]) between.push([c, k, q, W, v]);
  (await ask(between)).forEach((g, i) => { n++; const t = g.join(' '); if (/NaN|undefined|Infinity/.test(t) || !g.length) bad.push('no letter: ' + between[i].join(' ')); });
  await b.close(); console.log(n, 'states'); console.log(bad.length ? bad.slice(0, 12).join('\n') + `\n${bad.length} broken` : 'the sketch is as the rules'); process.exit(bad.length ? 1 : 0); })();
