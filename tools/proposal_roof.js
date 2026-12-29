// The proposal that waits: one slit for every letter with a single stem at the right (ו ר ד נ כ), and the roofs of ו and נ
// ו, his yes in principle 29.12 13:36 ("fine, makes sense"): the eye reads as roof all that hangs in the air, up to the neck, over the stem and over the slit together. In the font it is 4 to 5 cubes, here about 3. The roof comes out over the stem by 2½ cubes at 100 and by 1 at 900, so ו is 3½ wide at 100 and still 8 at 900
// The slit, his idea of 13:36: if ו has a shallow one, look at ר ד too; and maybe there is a slit wherever a right stem meets the roof, when it is the only stem, so in נ כ too. One depth in all: 1 cube at 200 and 2 at 900. Its height and its round are those of ו ר ד in the font
// נ, 13:36: the long roof is fine, 5 at 100 and 8½ at 900. He asked to see a middle one, and one between it and the long: 4¼ and 4⅝ at 100
// the module itself: all of it, with the slit in נ כ. plain: without it there. middle, between: the other roofs of נ
const { change } = require('./before'), STEM = [1, 2, 3, 3.75, 4.5, 5.25, 6, 6.5, 7], even = (a, b) => STEM.map((_, i) => a + (b - a) * i / 8), vav = even(2.5, 1).map((x, i) => x + STEM[i]);
const at = t => `(1 + (${JSON.stringify(t)}[Math.min(k, 9) - 1] - 1) * (W - 3) / 10)`, depth = '(1 + (Math.min(k, 9) - 2) / 7)', WIDE = `({ ו: (z.W - 1) / (${JSON.stringify(vav)}[Math.min(k, 9) - 1] - 1), ר: (z.W - 1) / 10, ד: (z.W - 2) / 10, כ: (z.W - 2) / 10, נ: (z.W - 2.5) / 7.5 }[n])`;
const law = (nun, side) => change([['const slim = 3 * Math.max(0, 9 - k) / 8 * (W - 3) / 10,', `const slim = widthOf('ו', W) - ${at(vav)},`], ["width - widthOf('ו', W)", `width - ${at(even(nun, 8.5).map((x, i) => Math.max(x, STEM[i] + 1.5)))}`],
  ['t >= 2 ? Math.max(1, t - neck) : 0;', `t >= 2 ? Math.max(1, T ? t - neck : Math.min(t - neck, ${depth} * ${WIDE})) : 0;`],
  // in נ כ the slit goes from the opening into the stem, right under the roof. A whole cube of neck stays
  ...side ? [["z.W - s.r - 1))); return s; }", `z.W - s.r - 1))); s.sd = k < 2 || s.r < 2 || s.c > s.y - R ? 0 : Math.min(s.r - 1, Math.max(1, ${depth} * ${WIDE})); s.sh = s.sd ? Math.min(s.y - R, [1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1, 1][Math.min(k, 9) - 1]) : 0; s.sc = k > 8 ? 0 : Math.min(s.sd, s.sh); return s; }`],
    ["V${N(z.R)}H${N(z.x0)}Z`]; }", "${z.sd > .001 ? `V${N(z.R + z.sh)}H${N(x + z.sd - z.sc)}${arc(z.sc, x + z.sd, z.R + z.sh - z.sc)}` : ''}V${N(z.R)}H${N(z.x0)}Z`]; }"]] : []]);
module.exports = { ...law(5, true), plain: law(5), between: law(4.625, true), middle: law(4.25, true) };
