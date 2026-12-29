// The proposal that waits (his words, 29.12 12:29: the roof of נ should match the roof of ו. And 12:16: in the heavy weights the 8 cubes of נ look too short, in the light ones far too long)
// So ו is again as wide as the roof of נ in every weight and every width, and both go from 5 at 100 to 9 at 900, half a cube a weight. The base of נ sticks out one cube at 900 and five at 100. The price: ו at 900 is 9 and not 8, nearer to ר, which is 11
// eight is the same with ו as it is in the font, 5 to 8. There the roof of נ at 900 stays the 8 that looked too short
const { change } = require('./before'), roof = ["width - widthOf('ו', W)", "width - (widthOf('ו', W) - slim)"];
module.exports = { ...change([roof, ['כ: 12, נ: 10, ו: 8', 'כ: 12, נ: 10, ו: 9'], ['ו: .7, נ: .75', 'ו: .75, נ: .75'], ['const slim = 3 *', 'const slim = 4 *']]), eight: change([roof]) };
