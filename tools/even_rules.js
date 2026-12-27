// A proposal on a copy of tools/closed_rules.js, waits for Danny's word. 27.12 22:10, his question: maybe the opening under the roof, the one that goes into the stem of ו ר ד ת, should be smaller too, and does it help us?
// It helps the even way. Today the slit is 2 high till 500, opens to 3 at 700 and closes to 1 at 900, and so a weight adds twice as much black after 700 as before it. Here it only closes, from 2 at 200 to 1 at 900, by the same small step.
// The price: from 700 it no longer stands on the line of כ נ (closed 27.12 14:02), and the letters get a little darker, most of all at 700.
const { core, rules, ALL } = require('./closed_rules');
const put = slit => { const src = core.toString(), old = /SLIT = \[[^\]]*\]/.exec(src)[0]; if (src.split(old).length !== 2) throw Error('not found: ' + old); return src.replace(old, `SLIT = [${slit.join(', ')}]`); }, make = src => rules(new Function('return ' + src)());
const source = put([2, 2, 3, 4, 5, 6, 7, 8, 9].map((k, i) => i ? +(2 - (i - 1) / 7).toFixed(4) : 2));
// the smallest that a slit may be, one cube in every weight, for the picture beside it
const least = make(put(Array(9).fill(1)));
module.exports = { ...make(source), least, source, ALL, about: 'הפתח שמתחת לגג ב-ו, ר, ד, ת קטן יותר, ורק נסגר לאורך הדרך.' };
