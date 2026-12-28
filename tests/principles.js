// Every principle of the spec against every letter, in all weights, balances, heights and widths (his request, 28.12 17:20 and 17:21: when a principle changes, make sure the others and the letters still hold; first the principles, then the letters)
// Usage: node tests/principles.js [another tools folder] [--json]. It prints, for each principle, in how many states every letter breaks it, and one example
const path = require('path'), dir = process.argv[2] && !process.argv[2].startsWith('--') ? path.resolve(process.argv[2]) : path.join(__dirname, '../tools'), A = require(path.join(dir, 'even_rules'));
const { corner } = require('./one_corner_measure'), L = [...'חתסםמכנורד'], E = .02, Q = [0, .125, .25, .375, .5], H = [0, .125, .25, .375, .5, .625, .75, .875, 1], WS = [9, 13, 17];
const of = (n, k, q, W, h) => { const z = A.nums(n, k, q, W, h); if (n === 'ת') return { z, roof: z.R, base: 15 - z.y, thick: z.L - z.out, thin: z.W - z.a, white: z.a - z.L }; if ('כנ'.includes(n)) return { z, roof: z.R, base: 15 - z.y, thick: z.r, opening: z.y - z.R }; if ('ורד'.includes(n)) return { z, roof: z.R, thick: z.end - z.a, deep: z.d, high: z.h };
  return { z, roof: z.R, base: n === 'ח' ? undefined : 15 - z.end, thick: z.l, thin: z.W - z.x, white: z.x - z.l, slit: n === 'מ' ? z.sr - z.sl : undefined, foot: n === 'מ' ? z.x - z.sr : undefined, opening: n === 'ח' ? undefined : z.end - z.R }; };
// each principle: its place in the spec, its words, and what is wrong with a letter in a state (or nothing)
const RULES = [
  ['4', 'הגג באותו עובי בכל האותיות', (n, m, all) => Math.abs(m.roof - all['ח'].roof) > E && `גג ${m.roof} ליד ${all['ח'].roof}`],
  ['4', 'כל הבסיסים על קו אחד', (n, m, all) => m.base !== undefined && Math.abs(m.base - all['ם'].base) > E && `בסיס ${m.base} ליד ${all['ם'].base}`],
  ['4', 'אף קו לא דק מקובייה, וגם לא הלבן', (n, m) => m.z.full ? '' : Object.entries(m).filter(([i, v]) => ['roof', 'base', 'thick', 'thin', 'white', 'slit', 'foot', 'opening'].includes(i) && v < 1 - E).map(([i, v]) => `${i} ${v.toFixed(2)}`).join()],
  ['4', 'ב-Balance 100 כל הגזעים שווים', (n, m, all, s) => s.q === .5 && s.k < 10 && s.h === .5 && Math.abs(m.thick - all['ח'].thick) > .5 + E && `גזע ${m.thick.toFixed(1)} ליד ${all['ח'].thick.toFixed(1)}`],
  ['5', 'הגזע העבה ממשיך להתעבות עד 900', (n, m, all, s) => s.k > 1 && s.k < 10 && s.h === .5 && s.q === 0 && m.thick < of(n, s.k - 1, s.q, s.W, s.h).thick + .1 && `גזע ${m.thick.toFixed(1)}, כמו משקל אחד לפני`],
  ['5', 'הלבן מתעגל לפי הצורה החיצונית, ופינה לא נקרעת', (n, m, all, s) => !m.z.full && corner(A, n, m.z)],
  ['5', 'בחוץ חד, בפנים חד (חוץ מהרגל של מ, חריג שלו מ-28.12 13:37)', (n, m) => 'חתם'.includes(n) && !m.z.full && m.z.lr > E && `עיגול ${m.z.lr.toFixed(1)} מול פינה חדה`],
  ['5', 'החריץ התחתון לפי עובי הגזעים', (n, m) => n === 'מ' && !m.z.full && Math.abs(m.slit - Math.max(1, Math.min(m.white - 1, 5 - m.thick - m.thin))) > .5 + E && `חריץ ${m.slit.toFixed(1)}, הגזעים ${m.thick.toFixed(1)} ו-${m.thin.toFixed(1)}`],
  ['4', 'גזע יחיד לפחות 2 קוביות מ-200 (בצר מ-300, בחירה שלו מ-28.12 17:37), ובכל גזע כזה יש חריץ', (n, m, all, s) => 'ורד'.includes(n) && s.k > 1 && (s.q === 0 && s.h <= .5 && !(s.W === 9 && s.k === 2) && m.thick < 2 - E ? `גזע ${m.thick.toFixed(1)}` : m.thick >= 2 - E && m.deep < E && 'אין חריץ')],
  ['4', 'החלל של מ כמו של שאר האותיות', (n, m) => n === 'מ' && !m.z.full && m.z.top !== undefined && m.z.top > m.z.R + E && 'פס קצר במקום חלל'],
];
const res = RULES.map(([ch, name]) => ({ ch, name, n: 0, letters: Object.fromEntries(L.map(c => [c, { n: 0, at: '' }])) })); let states = 0;
for (const W of WS) for (let k = 1; k <= 10; k++) for (const q of Q) for (const h of H) { const all = Object.fromEntries(L.map(c => [c, of(c, k, q, W, h)])); states++; RULES.forEach(([, , f], i) => { for (const c of L) { const w = f(c, all[c], all, { k, q, W, h }); if (w) { const o = res[i].letters[c]; o.n++; if (!o.at || (W === 13 && !o.at.includes('13'))) o.at = `${k * 100}, Balance ${q * 200}, Gravity ${h * 100}, רוחב ${W}: ${w}`; } } }); }
if (process.argv.includes('--json')) console.log(JSON.stringify({ states, res })); else { console.log(`${states} states`); for (const r of res) { const b = L.filter(c => r.letters[c].n); console.log(`${b.length ? '✗' : '✓'} ${r.name}`); for (const c of b) console.log(`    ${c} ${r.letters[c].n}  ${r.letters[c].at}`); } }
