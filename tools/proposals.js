// What waits for his word, each as a small change in the text of the law (tools/even_rules.js), so that the law itself stays as it is. After a yes the change goes into the law and out of here, and tools/before.js gets the way back
const { change } = require('./before');
module.exports = {
  // His idea of 28.12 21:38: the roof of ת stands out a little too much; let it end at the left side of the left stem and not at the end of the foot. So the roof is that of ח too, and only the foot goes out
  // My addition: over the foot there is white now, so the gap after ת is half a cube less than after ח and never less than one, the rule he chose 28.12 12:59 for a ת of this kind
  tav: change([['`M0 0H${f(z.W)}V15', '`M1 0H${f(z.W)}V15'], ["A3 3 0 0 1 4 ${f(R)}H0Z`", "A3 3 0 0 1 4 ${f(R)}H1Z`"], ["P.gap(right === 'ת' ? 'ח' : right, left, k, W)", 'P.gap(right, left, k, W)']]) };
