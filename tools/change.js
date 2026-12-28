// V3, a change of V2 (tools/even_rules.js) that waits for Danny's word: Gravity below 50 in the letters without a base, 28.12
// In V2 the weight of ם ס מ כ נ goes down there: the stems get thin and the base thick. ח ת ו ר ד have no base, so they kept thick stems and stood beside the others as if from another font
// The law: the weight of these letters goes down too, into the lower part of their stems. Over the line of the base of ם they are as ם: the same thin stems, the same white. Under it their stems are as thick as in V2. So nothing is new here, neither a line nor a number, and from Gravity 50 up nothing changes
const V2 = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const law = (P, T) => { const f = x => +x.toFixed(3);
  // dl and dx are the edges of the white under the line of the base, dy that line, b the edge of the lower part of a single stem
  const het = (k, q, W, h) => { const z = P.nums('ח', k, q, W, h), m = P.nums('ם', Math.min(k, 9), q, W, h), low = h < .5 ? { l: m.l, x: m.x, up: m.up } : {}; return { ...z, dl: z.l, dx: z.x, dy: m.end, ...low }; };
  const nums = (n, k, q, W = 13, h = .5) => {
    if (n === 'ח') return het(k, q, W, h);
    if (n === 'ת') { const z = het(Math.min(k, 9), q, W, h); return { ...T.of(z, z.dy), dl: z.dl + 1, dx: z.dx + 1, dy: z.dy }; }
    const z = P.nums(n, k, q, W, h); if (!'ורד'.includes(n)) return z; const s = z.end - z.a, m = P.nums('ם', Math.min(k, 9), q, W, h).end, thin = h < .5 ? Math.min(s, P.nums(n === 'ו' ? 'נ' : 'כ', k, q, W, h).r) : s, deep = thin - s + z.d, d = thin === s ? z.d : deep < 1 ? 0 : deep;
    return { ...z, a: z.end - thin, b: z.a, dy: m, d, c: Math.min(z.c, d) }; };
  const white = (l, x, R, c, z) => `M${f(l)} ${f(R + c)}${c > .001 ? `A${f(c)} ${f(c)} 0 0 1 ${f(l + c)} ${f(R)}` : ''}H${f(x)}V${f(z.dy)}H${f(z.dx)}V15.2H${f(z.dl)}V${f(z.dy)}H${f(l)}Z`, step = (a, b) => Math.abs(a - b) > .001;
  const draw = (n, z) => { if (n === 'ח') return step(z.l, z.dl) || step(z.x, z.dx) ? [P.draw(n, z)[0], white(z.l, z.x, z.R, z.up, z)] : P.draw(n, z); if (n === 'ת') return step(z.L, z.dl) || step(z.a, z.dx) ? [T.draw(z)[0], white(z.L, z.a, z.R, z.c, z)] : T.draw(z);
    if (!'ורד'.includes(n) || !step(z.a, z.b)) return P.draw(n, z); const y = z.R + z.h, x = z.a + z.d;
    return [`M0 0H${f(z.W)}V${f(z.R)}H${f(z.end)}V15H${f(z.b)}V${f(z.dy)}H${f(z.a)}${z.d > .001 ? `V${f(y)}H${f(x - z.c)}${z.c > .001 ? `A${f(z.c)} ${f(z.c)} 0 0 0 ${f(x)} ${f(y - z.c)}` : ''}` : ''}V${f(z.R)}H0Z`]; };
  return { ...P, nums, draw }; };
const source = `FORM=>(${law})((${V2.source})(FORM),(${V2.footed})())`;
module.exports = { ...rules(new Function('return ' + source)()), source, ALL, name: 'V3', about: 'כמו V2, ורק ב-Gravity מתחת ל-50 גם ב-ח, ת, ו, ר ו-ד המשקל יורד למטה: הגזע דק עד הקו של הבסיס, ומתחתיו עבה.' };
