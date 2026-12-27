// A proposal on a copy of tools/closed_rules.js, from an idea of Danny's of 27.12 21:35, waits for his word: the bottom of the white of כ נ stands in the middle, between the bottom of the white of ס and the bottom of the upper slit of ו ר ד.
// Between the two lines there are 14 - k - slit cubes in every balance of the height, so the opening goes by the weight alone, as before.
// Taken to the letter, in every weight from 200, the base is 6 to 7 cubes even at 200, because the slit is high up there already: exact() below, drawn for the page. So here the line is in the middle from 700 on. Before that it leaves the line of ס by equal parts, from 100, where there is no slit.
const { core, rules, ALL, SLIT } = require('./closed_rules');
const between = part => SLIT.map((s, i) => +(13 - i - part(i + 1) * (13 - i - s)).toFixed(4));
const put = open => { let src = core.toString(); const old = /OPEN = \[[^\]]*\]/.exec(src)[0]; if (src.split(old).length !== 2) throw Error('not found: ' + old); return src.replace(old, `OPEN = [${open.join(', ')}]`); };
const source = put(between(k => Math.min(6, k - 1) / 12)), make = src => rules(new Function('return ' + src)());
module.exports = { ...make(source), exact: () => make(put(between(k => k < 2 ? 0 : .5))), source, ALL, about: 'התחתית של החלל ב-כ ו-נ היא בין זו של ס לבין החריץ של ו, ר, ד. מ-700 בדיוק באמצע.' };
