// A change of the proposal in tools/even_rules.js, waits for Danny's word: the new ת. 28.12 15:54, his idea: its thick stem on the left, as in ח ם ס מ, with a straight shoulder. 16:08 he chose the way where the foot grows with the weight until it is one with the stem, with a sharp inner corner at the left stem, and maybe the round "like ח but mirrored"
// ת is ח, one cube wider on the left: the stems, the white and the roof are those of ח in every state. The round of the white is on the right, as large as that of ח. The white at the left side is as high as the opening of כ נ in the closed law, never under 3
const E = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const law = P => { const f = x => +x.toFixed(3);
  // flip marks it for the sketch: L the inner edge of the left stem, a that of the right one, y the top of the foot, c the round
  const nums = (n, k, q, W = 13, h = .5) => { if (n !== 'ת') return P.nums(n, k, q, W, h); const z = P.nums('ח', Math.min(k, 9), q, W, h); return { W: W + 1, end: W + 1, R: z.R, out: 1, L: z.l + 1, a: z.x + 1, y: Math.min(14, z.R + Math.max(3, P.OPEN[Math.min(k, 9) - 1])), c: z.up, d: 0, h: 0, e: 0, flip: 1 }; };
  const draw = (n, z) => n !== 'ת' ? P.draw(n, z) : [`M0 0H${f(z.W)}V15H${f(z.a)}V${f(z.R + z.c)}${z.c > .001 ? `A${f(z.c)} ${f(z.c)} 0 0 0 ${f(z.a - z.c)} ${f(z.R)}` : ''}H${f(z.L)}V15H0V${f(z.y)}H1V${f(z.R)}H0Z`];
  // its left side is closed now, so the gap after it is that of ח
  return { ...P, nums, draw, gap: (right, left, k, W) => P.gap(right === 'ת' ? 'ח' : right, left, k, W) }; };
const source = `FORM=>(${law})((${E.source})(FORM))`;
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, name: 'עם ת חדשה', about: 'הצעה, ובה הגזע העבה של ת משמאל, כמו ב-ח. העיגול בלבן שלה מימין, כמו ח במראה.' };
