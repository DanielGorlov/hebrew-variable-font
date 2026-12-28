// PROPOSAL, not in the font: alternate כ and נ, chosen by hand (his idea, 28.12 15:54 and 19:27: "like the concept of the original נ כ"). They are the כ נ of the law before 28.12: a thin stem, and the weight in the base
// They stand inside the law and need no measures of their own: the stem is one cube, the opening is the one that כ נ have at Contrast 100 in that weight, the roof is the roof of all the other letters, and all the rest is base. So they answer Weight, Width, Contrast and Gravity, and not Balance
const even = require('./even_rules'), { rules } = require('./closed_rules');
const alt = P => ({ ...P, nums: (n, k, q, W = 13, h = .5, con = 0) => { const z = P.nums(n, k, q, W, h, con); if (!'כנ'.includes(n)) return z; const o = P.nums(n, k, .5, W, .5, 1); return { ...o, R: z.R, y: z.R + o.y - o.R }; } });
const source = `FORM=>(${alt})((${even.source})(FORM))`;
module.exports = { ...rules(new Function('return ' + source)()), source, ALL: even.ALL };
