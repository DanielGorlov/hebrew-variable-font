// A proposal on a copy of tools/closed_rules.js, waits for Danny's word: the opening under the roof, the one that goes into the stem of ו ר ד ת.
// 27.12 22:10 he asked if it should be smaller, and does it help. Then it was drawn closing from 2 at 200 to 1 at 900 by equal steps (`steps` here). 28.12 07:39: "the proposal is fine overall. Maybe a more whole radius? And maybe not a change in every weight, say 1 1 1.5 1.5 2 2".
// So it has three heights only: 2 till 500, 1.5 at 600 and 700, 1 at 800 and 900. The round is as high as the slit itself, a whole quarter of a circle from the bottom of the slit to the roof. Where the stem is still too thin for it (200, and ו till 500) the round is as wide as the slit is deep.
// The price: from 700 it does not stand on the line of כ נ (closed 27.12 14:02), and at 900 it is round while the other whites are sharp there.
const { core, rules, ALL } = require('./closed_rules');
const change = (src, a, b) => { if (src.split(a).length !== 2) throw Error('not found: ' + a); return src.replace(a, b); }, make = src => rules(new Function('return ' + src)());
const put = slit => change(core.toString(), /SLIT = \[[^\]]*\]/.exec(core.toString())[0], `SLIT = [${slit.join(', ')}]`), full = src => change(src, 'c: whole(Math.min(TURN[k - 1], d, h))', 'c: whole(Math.min(d, h))');
const source = full(put([2, 2, 2, 2, 2, 1.5, 1.5, 1, 1]));
// for the pictures beside it: the proposal of 27.12, and the same pairs the other way, small in the light weights and large in the heavy ones
const steps = make(put([2, 2, 3, 4, 5, 6, 7, 8, 9].map((k, i) => i ? +(2 - (i - 1) / 7).toFixed(4) : 2))), opens = make(full(put([1, 1, 1, 1.5, 1.5, 2, 2, 2, 2])));
module.exports = { ...make(source), steps, opens, source, ALL, about: 'הפתח שמתחת לגג ב-ו, ר, ד, ת נסגר בזוגות: 2, 1.5, 1. הרדיוס שלו מלא.' };
