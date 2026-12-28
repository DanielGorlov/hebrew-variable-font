// All the bases stand on one line and all the roofs are one roof, in every state, also between the places of the sliders. Rewritten 28.12 for the law of thicknesses: until then it asked for the numbers of the law before it
// Run: node tests/one_line.js [another law, such as tools/proposal_wide.js]
const A = require(require('path').resolve(process.argv[2] || __dirname + '/../tools/even_rules.js')), bad = {}, near = (a, b) => Math.abs(a - b) < .01, miss = (rule, at) => (bad[rule] = bad[rule] || []).push(at); let count = 0;
for (const W of [9, 11, 13, 15, 17]) for (let k = 1; k <= 9; k += .5) for (let q = 0; q <= .5; q += .0625) for (let h = 0; h <= 1; h += .0625) for (const con of [0, .25, .5, .75, 1]) { count++; const at = `${k * 100}, Width ${W}, Contrast ${con * 100}, Balance ${q * 200}, Gravity ${h * 100}`, z = Object.fromEntries([...A.ALL].map(n => [n, A.state(n, k, q, W, h, con)])), low = n => 'תכנ'.includes(n) ? z[n].y : z[n].end;
  for (const n of A.ALL) if (!near(z[n].R, z.ח.R)) miss('one roof', `${n} ${at}`);
  // the foot of מ leaves the line from 800 on, by his choice of 28.12 19:13
  for (const n of 'סתכנמ') if (!(n === 'מ' && k > 8) && !near(low(n), low('ם'))) miss('one base', `${n} ${at}`); }
for (const r in bad) console.log(`${r}: ${bad[r].length}\n   ${bad[r].slice(0, 6).join('\n   ')}`); console.log(count, 'states,', Object.keys(bad).length ? 'broken' : 'one roof and one line of base'); process.exit(Object.keys(bad).length ? 1 : 0);
