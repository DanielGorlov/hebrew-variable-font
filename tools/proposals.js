// What waits for his word, each as a small change in the text of the law (tools/even_rules.js), so that the law itself stays as it is. After a yes the change goes into the law and out of here, and tools/before.js gets the way back
const { change } = require('./before'), step = (from, by) => Array.from({ length: 9 }, (_, i) => from - by * i);
// Even steps from weight to weight. He saw, 28.12 21:51, that 400 to 500 and 200 to 300 are about double their neighbours: white and gap are each rounded to half cubes, and there both jump at once. So the white closes by the same measure in every weight, and the gap by a quarter until 500. The states at 100, 300, 500, 700 and 900 keep their white and their gap at the usual width
// In the narrowest letter the white at 800 stays 2, or the foot of מ would be thinner than a cube beside its slit
// At the widest the gap goes from 3 to 1 at 700, as today, but by a third each time
const WHITES = { 9: [7, 6.25, 5.5, 4.75, 4, 3.25, 2.5, 2, 1], 13: step(11, 1.25), 17: step(15, 1.75) }, GAPS = [[2, 1.75, 1.5, 1.25, 1, 1, 1, 1, 1], [3, 8 / 3, 7 / 3, 2, 5 / 3, 4 / 3, 1, 1, 1]];
// The heavy stems of the letters with one stem: a step of one measure until 500 and of a smaller one after it. ר and כ go with ח until 500, so כ is 6 there and not 6½. ו stays as it is, it is left open (21:51)
const FIT = { ר: [1, 2.25, 3.5, 4.75, 6, 6.75, 7.5, 8.25, 9], ד: [1, 2, 3, 4, 5, 5.75, 6.5, 7.25, 8], כ: [1, 2.25, 3.5, 4.75, 6, 7, 8, 9, 10], נ: [1, 2, 3, 3.75, 4.5, 5.25, 6, 6.5, 7] }, OLD = { ו: [1, 2, 3, 3.5, 4, 4.5, 5, 5, 5], ר: [1, 2, 3.5, 4.5, 6, 7, 7.5, 8, 9], ד: [1, 2, 3, 4, 5, 6, 6.5, 7, 8], כ: [1, 2, 3.5, 5, 6.5, 7.5, 8, 9, 10], נ: [1, 2, 3, 3.5, 4.5, 5, 5.5, 6.5, 7] };
// His idea, 28.12 21:54: ו is נ without its base, with the upper slit of ד and ר. So ו is as wide as the roof of נ, 8 and not 6, in every width, and it has the stem of נ in every weight. Its stem goes on until 900 and never fills the roof, two things that were wrong in it
// His idea, 28.12 21:55: כ one cube wider, as most of the wide letters. So it is as wide as ח, 13, in every width. My addition: it has the stem of ח too, so the heavy stem is one measure in ח ת מ ם ס כ
const LETTERS = [['כ: 12, נ: 10, ו: 6', 'כ: 13, נ: 10, ו: 8'], [`"כ":${JSON.stringify(OLD.כ)}`, '"כ":[1,2,3.5,4.5,6,7,8.5,9.5,11]'], ['ו: .5, נ: .75', 'ו: .7, נ: .75'], ["width - widthOf('ו', W) - 2 * (W - 3) / 10", "width - widthOf('ו', W)"], [`"ו":[1,2,3,3.5,4,4.5,5,5,5]`, `"ו":${JSON.stringify(OLD.נ)}`]];
const EVEN = fit => [
  ['of = f => made[f] = made[f] || FORM(Array(10).fill(f))', `of = f => { if (!made[f]) { made[f] = FORM(Array(10).fill(f)); Object.assign(made[f].WHITES, ${JSON.stringify(WHITES)}); } return made[f]; }`],
  ['GAP = [WHITE.map(fifth), WHITES[17].map(fifth)]', `GAP = ${JSON.stringify(GAPS)}`],
  // the closed law rounds a stem to quarters, and one of two equal stems is now on eighths. So it is taken from the white, which is not rounded
  ["t = C.nums('ח', k, .5, W, .5).l,", "t = (z => (W - z.x + z.l) / 2)(C.nums('ח', k, .5, W, .5)),"],
  ...Object.keys(fit).map(n => [`"${n}":${JSON.stringify(OLD[n])}`, `"${n}":${JSON.stringify(fit[n])}`])];
// Both together: כ has the even stem of ח, and ו that of נ
const BOTH = { ...FIT, כ: step(1, -1.25), ו: FIT.נ };
// What the search of 29.12 found: the same kind of jump in three more places (he asked for more faults like the one that the even steps mend). The opening at Contrast 100 closed 2 cubes a weight until 500 and then 1, so the steps there fell to half at 600. Now 1½ in every weight. ר slowed down at once after 500, now by degrees. In the narrowest letter the white kept its half steps before 900, now it closes evenly until 800
const SMOOTH = s => s.replace('"9":[7,6.25,5.5,4.75,4,3.25,2.5,2,1]', '"9":[7,6.25,5.5,4.75,4,3.34,2.67,2,1]').replace('"ר":[1,2.25,3.5,4.75,6,6.75,7.5,8.25,9]', '"ר":[1,2.25,3.5,4.75,5.75,6.75,7.5,8.25,9]');
const ALLOF = [...LETTERS.filter(x => !/^"[כו]"/.test(x[0])), ...EVEN(BOTH)];
module.exports = { letters: change(LETTERS), even: change(EVEN(FIT)), both: change(ALLOF), smooth: change([...ALLOF.map(([a, b]) => [a, SMOOTH(b)]), ['OPEN = [13, 11, 9, 7, 5, 4, 3, 2, 1]', `OPEN = ${JSON.stringify(step(13, 1.5))}`]]) };
