// What waits for his word, each as a small change in the text of the law (tools/even_rules.js), so that the law itself stays as it is. After a yes the change goes into the law, and out of here
// tools/proposal_gravity.js and tools/proposal_wide.js give one of them each to tools/live_compare.js
const { source } = require('./even_rules'), { rules, ALL } = require('./closed_rules');
const change = l => { let s = source; for (const [a, b] of l) { if (s.split(a).length !== 2) throw Error('the law has changed here: ' + a); s = s.replace(a, () => b); } return { ...rules(new Function('return ' + s)()), source: s, ALL }; };
module.exports = {
  // Found 28.12 in the check of all the letters. At Contrast 0 Gravity does not only move thickness, it adds it: roof and base are one cube each at 50, and at 100 the base alone is 9 at 900. The letters without a base stay as they are, so they fall behind by 11 points of ink at 700. And the first half of Contrast does nothing at Gravity 0 and 100
  // The change: at Contrast 0 the heavy one of roof and base is only the regular thickness, and it gets to all of it at Contrast 50. No look is lost, it is at Contrast 50
  gravity: change([['far = mix(2 * r - 1, Math', 'far = mix(mix(r, 2 * r - 1, soon), Math']]),
  // נ and כ, his idea of 28.12 21:23, in place of a wider roof of נ at 800 and 900 alone: נ is one cube wider in every weight (10) and its roof one more on top of that (8, so the base stands out by 2), and כ is one cube wider (12)
  // With a wider letter alone both would get lighter, so the new cube goes to the stem too, more of it the heavier the weight: at 900 the opening beside the stem of כ stays 2 as it was, and the stem of נ is 7 and not 5. The price: the roof of נ is no longer as wide as ו, and the stem of כ is up to one cube thicker than that of ר
  wide: change([['כ: 11, נ: 9,', 'כ: 12, נ: 10,'], ["x0: n === 'נ' ? width - widthOf('ו', W) : 0", "x0: n === 'נ' ? width - widthOf('ו', W) - 2 * (W - 3) / 10 : 0"], ['"ו":[1,2,3,3.5,4,4.5,5,5,5]', '"ו":[1,2,3,3.5,4,4.5,5,5,5],"נ":[1,2,3,3.5,4.5,5,5.5,6.5,7],"כ":[1,2,3.5,5,6.5,7.5,8,9,10]'],
    ["n === 'נ' ? Math.min(even, wide(5)) : even, Math.min(wide(FIT[n === 'כ' ? 'ר' : 'ו'][i])", "n === 'נ' ? Math.min(even, wide(Math.max(5, FIT.נ[i]))) : even, Math.min(wide(FIT[n][i])"]]) };
