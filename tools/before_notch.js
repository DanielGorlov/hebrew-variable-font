// The font before his yes of 29.12 20:56 (and before that of 23:18 for נ), for the live comparison of the page: the stem of כ goes at nine tenths of the pace of ח, 1 to 10, and at 1000 its white is one cube wide and as high as at 900
// change gives a law with a few pieces of its text replaced: of this font, or of the text it is given. The older fonts (tools/before_roof.js and on) and the proposals of 29.12 go on from here
const { source: now } = require('./before_nun'), { rules, ALL } = require('./closed_rules');
const build = (l, s) => { for (const [a, b] of l) { if (s.split(a).length !== 2) throw Error('the law has changed here: ' + a); s = s.replace(a, () => b); } return { ...rules(new Function('return ' + s)()), source: s, ALL }; };
const font = build([["n === 'כ' ? thick :", "n === 'כ' ? 1 + .9 * (thick - 1) :"], ["z.W - (n === 'כ' ? 1 : 2)", 'z.W - 2'],
  ["if (n === 'כ') return { ...z, r: Math.max(z.r, z.W - 1), y: z.R + 1, c: 0 };", "if (n === 'כ') { const w = (x => x.x - x.l)(nums('ח', 9, q, W, h, con)), r = Math.max(z.r, z.W - w); return { ...z, r, c: Math.min(z.c, Math.max(0, z.W - r - 1)) }; }"]], now);
module.exports = { ...font, change: (l, from = font.source) => build(l, from) };
