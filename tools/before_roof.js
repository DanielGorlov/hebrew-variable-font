// The font before his yes of 29.12 13:52, for the live comparison of the page: ו 5 to 8 wide by three eighths a weight, the roof of נ always 8, and a deep slit in ו ר ד (what was left of the stem beside a thin neck)
// change gives a law with a few pieces of its text replaced: of the font of today, or of the text it is given. The older fonts (tools/before.js, tools/before_kaf.js) go on from this one
const { source: now } = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const change = (l, from = now) => { let s = from; for (const [a, b] of l) { if (s.split(a).length !== 2) throw Error('the law has changed here: ' + a); s = s.replace(a, () => b); } return { ...rules(new Function('return ' + s)()), source: s, ALL }; };
const width = /const width = n === 'ו' \? .*?;/.exec(now)[0], roof = /width - \(1 \+ .*?\/ 10\)/.exec(now)[0], slit = /d\.slit = .*? w; /.exec(now)[0];
module.exports = { ...change([[width, "const slim = 3 * Math.max(0, 9 - k) / 8 * (W - 3) / 10, width = widthOf(n, W) - (n === 'ו' ? slim : 0);"], [roof, "width - widthOf('ו', W)"], [slit, '']]), change };
