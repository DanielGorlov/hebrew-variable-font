// The font before the last change of כ (his yes of 29.12 11:58), for the live comparison of the page: כ 13 wide as ח, with its stem, and at 1000 as at 900
const { source } = require('./even_rules'), { change } = require('./before'), heavy = /if \(n === 'כ'\) \{ const w = .*?; \} /.exec(source)[0];
module.exports = change([['כ: 12, נ: 10, ו: 8', 'כ: 13, נ: 10, ו: 8'], ["n === 'כ' ? 1 + .9 * (thick - 1) :", "n === 'כ' ? thick :"], [heavy, ''], ["const slim = 3 * Math.max(0, 9 - k) / 8 * (W - 3) / 10, width = widthOf(n, W) - (n === 'ו' ? slim : 0);", 'const width = widthOf(n, W);']]);
