// The font before its last change, for the live comparison of the page of pictures when nothing waits (tools/live_compare.js with the names לפני,עכשיו). It is the law of today with the last change taken out of its text
// The last change, his choice of 28.12 21:41: the roof of ת ends half a cube before the end of its foot, and the gap after it is a quarter of a cube less than after ח. Before that the roof went over the whole foot, and the gap was that of ח
// A new proposal is made in the same way, the other way round: `change` gives the law with a few pieces of its text replaced, and after a yes the pieces go into tools/even_rules.js
const { source } = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const change = l => { let s = source; for (const [a, b] of l) { if (s.split(a).length !== 2) throw Error('the law has changed here: ' + a); s = s.replace(a, () => b); } return { ...rules(new Function('return ' + s)()), source: s, ALL }; };
module.exports = { ...change([['`M0.5 0H${f(z.W)}V15', '`M0 0H${f(z.W)}V15'], ["A3 3 0 0 1 4 ${f(R)}H0.5Z`", "A3 3 0 0 1 4 ${f(R)}H0Z`"],
  ["right === 'ת' ? Math.max(1, P.gap('ח', left, k, W) - .25) : P.gap(right, left, k, W)", "P.gap(right === 'ת' ? 'ח' : right, left, k, W)"]]), change };
