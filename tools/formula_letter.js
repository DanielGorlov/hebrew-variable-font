// Older than lab/src/formula.js, which has all the formulas and is what the lab uses. Kept for the pictures of 25.12, where the stems are given freely.
// ח מ ם ס from the formulas alone, with no drawing: the outline, the space and the slit as three paths. It stands by itself, so it can be handed to a page as text.
// n the letter, W the width, l and r the stems, f the foot, k the weight in hundreds. bent: the head of the slit bends here, and one formula is still missing for it
module.exports = function formulaLetter(n, { W = 11, l, r, f, k }) {
  const R = 2, s = W - l - r, F = 15 - f, x = W - r, shut = k > 9 && n !== 'ח', c = q => Math.max(0, Math.min(3, q)), arc = (q, to) => q ? `A${q} ${q} 0 0 1 ${to}` : '';
  // the rounds: the smallest of the two thicknesses together (less 2 where the outside is sharp), 3, and the space less 1. A left stem thinner than 4 less the round makes the upper one grow
  const up = Math.max(c(Math.min(l + R, s - 1)), 4 - l > 0 && (s > 1 || l <= 3) ? Math.min(3, 4 - l) : 0), low = n === 'ס' ? c(Math.min(r + f, s - 1)) : n === 'מ' ? c(Math.min(r + f - 2, s - 1)) : 0, left = n === 'ס' && k === 1 ? 2 : 0;
  const slit = Math.max(1, 4 - k), end = n === 'ח' ? 15.2 : F, big = (n === 'מ' && k > 9) || n === 'ס' ? 3 : 0, bl = n === 'ס' ? 3 : 0;
  const body = `M0 0H${W}V${15 - big}${arc(big, `${W - big} 15`)}H${bl}${arc(bl, `0 ${15 - bl}`)}V${R + 3}${arc(3, `3 ${R}`)}H0Z`;
  const hole = shut || n === 'מ' && s === 1 ? '' : `M${l} ${R + up}${arc(up, `${l + up} ${R}`)}H${x}V${end - low}${arc(low, `${x - low} ${end}`)}H${l + left}${arc(left, `${l} ${end - left}`)}Z`;
  return { d: [body, hole, n === 'מ' && !shut ? `M${l} ${hole ? F - .1 : F}H${l + slit}V15.2H${l}Z` : ''], bent: up - s > -.001 && s < 3 && up > 0 && l < 4 && (s === 1 || up > s) };
};
