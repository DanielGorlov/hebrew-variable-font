// PROPOSAL of 29.12, waits for his yes: what was left uneven between the weights after a scan of every part of every letter along every slider
// 0 every measure stands on a quarter of a cube (his question of 29.12 17:52, why the lines are not on the grid any more): the stem of כ, the roofs of ו and נ and the depth of the slit stood on eighths, sixteenths and sevenths. It moves no line by more than an eighth
// 1 the lower slit of מ: 3 2½ 2 1½ 1 until 500 and then one cube as today. The slit that closed all the way to 800 was looked at and dropped, "מ looks better now, maybe only the light weights" (17:52)
// 2 the upper slit of ו ר ד does not grow and shrink again (1 1 1½ 1½ 1½ 1½ 1 1): tall, it is as high as it is deep, 1 at 200 to 2 at 900; flat, one cube always
// 3 the stems of ו נ ר ד: one cube at 100, two at 200 (room for slit and neck), and from there even steps to the same end
// 4 the inner top round and the ones below go away by one cube a weight from 600, 3 2 1 0, as in כ נ
// 5 the lower left round of ס goes away in two steps, 2 1 0, and not at once
const { change } = require('./before_roof'), { source } = require('./even_rules');
const quarter = x => Math.round(4 * x + 1e-6) / 4, even = (a, b) => Array.from({ length: 9 }, (_, i) => quarter(a + (b - a) * i / 8));
const line = (a, b) => Array.from({ length: 9 }, (_, i) => i ? quarter(a + (b - a) * (i - 1) / 7) : 1);
const pieces = { slitMem: ["if (n === 'מ') { const t = ", "if (n === 'מ') { if (k < 9) { const s = Math.max(1, Math.min(3 - (k - 1) / 2, w - 1)); o.sr = z.sr = z.sl + s; o.lr = z.lr = Math.min(z.lr, Math.max(0, w - s)); } const t = "],
  tall: ['SLIT = [1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1, 1]', `SLIT = ${JSON.stringify(line(1, 2))}`], flat: ['SLIT = [1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1, 1]', 'SLIT = [1, 1, 1, 1, 1, 1, 1, 1, 1]'],
  slitRound: ['c: k > 8 ? 0 : whole(Math.min(d, h))', 'c: k > 8 ? 0 : whole(Math.min(d, h, 9 - k))'],
  round: ['o = { ...z, up: Math.max(z.up,', 'soft = (z.x - z.l - 1) * Math.min(1, 3 / (({ 9: 3.34, 13: 4.75, 17: 6.25 })[z.W] - 1)), o = { ...z, up: Math.max(Math.min(z.up, whole(soft)),'],
  roundLow: ["if (n !== 'ס') return o;\n    const right = Math.min(inside(z.lr,", "if (n !== 'ס') return o;\n    const right = Math.min(inside(Math.min(z.lr, whole(soft)),"],
  samekh: ['left = Math.min(inside(z.ll,', 'left = Math.min(Math.max(k === 2 ? 1 : 0, inside(z.ll,'], samekhEnd: ['z.l, b, z.bl), Math.max(0, z.end - z.R - o.up))', 'z.l, b, z.bl)), Math.max(0, z.end - z.R - o.up))'],
  leg: [/"ר":\[[^\]]*\],"ד":\[[^\]]*\],"ו":\[[^\]]*\],"נ":\[[^\]]*\]/.exec(source)[0], `"ר":${JSON.stringify(line(2, 9))},"ד":${JSON.stringify(line(2, 8))},"ו":${JSON.stringify(line(2, 7))},"נ":${JSON.stringify(line(2, 7))}`],
  width: [/const width = n === 'ו' \? .*?;/.exec(source)[0], /const width = n === 'ו' \? .*?;/.exec(source)[0].replace(/\[[\d.,]+\]/, JSON.stringify([3.5, 4.25, 4.75, 5.5, 6, 6.5, 7, 7.5, 8]))] };
{ const W = pieces.width[0], slim = [1, 2, 3, 3.75, 4.5, 5.25, 6, 6.5, 7], roof = /width - \(1 \+ .*?\/ 10\)/.exec(source)[0];
  Object.assign(pieces, { widthNow: [W, W.replace(/\[[\d.,]+\]/, JSON.stringify(slim.map((x, i) => quarter(x + 2.5 - 1.5 * i / 8))))], roofNun: [roof, roof.replace(/\[[\d.,]+\]/, JSON.stringify(even(5, 8.5)))],
    kaf: ["1 + .9 * (thick - 1)", 'Math.round(4 * (1 + .9 * (thick - 1)) + 1e-6) / 4'], depth: ['(1 + (Math.min(k, 9) - 2) / 7) * w', 'Math.round(4 * (1 + (Math.min(k, 9) - 2) / 7)) / 4 * w'] }); }
module.exports = { pieces, make: names => change(names.map(n => pieces[n])) };
// what is offered together, each step on its own, for the pictures and the live comparison
const { source: _, ...rest } = module.exports, rounds = ['slitRound', 'round', 'roundLow', 'samekh', 'samekhEnd'], legs = ['leg', 'width'], on = ['roofNun', 'kaf', 'depth'];
module.exports = { ...rest, ...rest.make([...on, 'slitMem', 'tall', ...rounds, ...legs]), mem: rest.make([...on, 'widthNow', 'slitMem']), tall: rest.make([...on, 'widthNow', 'tall', 'slitRound']), flat: rest.make([...on, 'widthNow', 'flat', 'slitRound']), legs: rest.make([...on, ...legs]), rounds: rest.make([...on, 'widthNow', ...rounds]), grid: rest.make([...on, 'widthNow']), calm: rest.make([...on, 'widthNow', 'slitMem', 'tall', ...rounds]) };
