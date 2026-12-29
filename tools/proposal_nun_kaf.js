// נ by the logic of כ (his idea, 29.12 21:18: "it is really more like כ, simply with a shorter roof"). WAITS for his yes, nothing of it is in the font
// In כ the stem closes the white in even steps and the roof goes over all of it. In נ the roof goes over a part of it, so the base always comes out before it
// width of נ, its stem at 100 and 900 (Balance 0), and how much of the white the roof covers. thousand: at 1000 only a notch one cube high is left under the roof, as in כ
const { source, build } = (() => { const { change } = require('./before_notch'), { source } = require('./even_rules'); return { source, build: l => change(l, source) }; })();
const even = (a, b) => Array.from({ length: 9 }, (_, i) => a + (b - a) * i / 8), J = JSON.stringify, SLIM = '"נ":[1,2,3,3.75,4.5,5.25,6,6.5,7]', roofNow = /width - \(1 \+ \(\[5,[^:]*?\/ 10\)(?= : 0)/.exec(source)[0];
const make = ({ W, stem, cover, thousand }) => build([['כ: 12, נ: 10, ו: 8', `כ: 12, נ: ${W}, ו: 8`], [SLIM, `"נ":${J(stem)}`],
  [roofNow, `(width - Math.min(1 + (${J(stem)}[Math.min(k, 9) - 1] - 1) * (W - 3) / 10, width - 1)) * ${1 - cover}`],
  ...(thousand ? [["if (n === 'כ') return { ...z, r: Math.max(z.r, z.W - 1), y: z.R + 1, c: 0 };", "if (n === 'כ') return { ...z, r: Math.max(z.r, z.W - 1), y: z.R + 1, c: 0 }; if (n === 'נ') return { ...z, y: z.R + 1, c: 0 };"]] : [])]);
// ten keeps the width of today. eleven makes נ a cube narrower than כ, as כ is a cube narrower than ח, and then the stem is the number of the weight in cubes and the roof grows by half a cube a weight
// Tried and left out: 12 wide as כ with its stem to 11 (one cube of white at 900, so no room for a roof that is shorter and still comes out), and 10 wide with the stem to 9 (half a cube of roof and half a cube of base at 900)
// 29.12 22:40 he said that ten is better than eleven, and asked for a narrower one: nine and eight, by the same law. The stem ends two cubes before the width in all of them, so the roof and the base come out by one cube each at 900
const WAYS = { nine: { W: 9, stem: even(1, 7), cover: .5, thousand: 1 }, eight: { W: 8, stem: even(1, 6), cover: .5, thousand: 1 }, ten: { W: 10, stem: even(1, 8), cover: .5, thousand: 1 }, eleven: { W: 11, stem: even(1, 9), cover: .5, thousand: 1 } };
module.exports = { WAYS, ...Object.fromEntries(Object.entries(WAYS).map(([n, w]) => [n, make(w)])) };
