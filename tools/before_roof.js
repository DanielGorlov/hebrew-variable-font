// The font before his yes of 29.12 13:52, for the live comparison of the page: ו 5 to 8 wide by three eighths a weight, the roof of נ always 8, and a deep slit in ו ר ד (what was left of the stem beside a thin neck)
// It goes on from tools/before_notch.js, and the older fonts (tools/before.js, tools/before_kaf.js) go on from this one
const { source: now, change } = require('./before_notch');
const width = /const width = n === 'ו' \? .*?;/.exec(now)[0], roof = /width - \(1 \+ .*?\/ 10\)/.exec(now)[0], slit = /d\.slit = .*? w; /.exec(now)[0];
module.exports = { ...change([[width, "const slim = 3 * Math.max(0, 9 - k) / 8 * (W - 3) / 10, width = widthOf(n, W) - (n === 'ו' ? slim : 0);"], [roof, "width - widthOf('ו', W)"], [slit, '']]), change };
