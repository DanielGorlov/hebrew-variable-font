// The spec's picture of the letters: every part in its colour, and the letter in black under it.
// node tools/letters_figure.js <letters.json: {letter: lab record}> <out.png>
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [, , data, out] = process.argv;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1320, height: 1200 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.resolve(__dirname, '../lab/index.html'));
  await p.waitForFunction(() => typeof M !== 'undefined' && Object.keys(M).length > 0);
  await p.evaluate(D => {
    for (const n in D) { M[n] = sound(D[n]); tie(n) }
    S.ol = .1;
    const C = { roof: '#4776dd', stem: '#3f9f5b', foot: '#9159c7', fill: '#f5c845', arm: '#21a7b3' }, UP = [4, '#e0218a'], MID = [5, '#1ba3c4'], LOW = [8, '#f08a1d'];
    // the parts that are not a stem or the roof, as boxes: x, y, width, height (chapter 3)
    const P = {
      א: [[['arm', 1, 2, 3, 2], ['arm', 1, 4, 3, 3], ['foot', 1, 6, 2, 9]], [UP, LOW]], ג: [[], [UP]], ד: [[['foot', 3, 2, 2, 13]], [UP]], ו: [[['foot', .75, 2, 2, 13]], [UP]],
      ח: [[['arm', 7, 2, 3, 3]], []], כ: [[], [MID]], מ: [[['foot', 8, 5, 2, 10]], [LOW]], ם: [[['fill', 7, 8, 3, 7]], [LOW]], נ: [[], [MID]], ס: [[['fill', 7, 5, 3, 10]], [LOW]],
      ר: [[['foot', 3, 2, 2, 13]], [UP]], ת: [[['foot', 0, 6, 2, 9], ['foot', 4, 2, 2, 13]], [LOW]] };
    let k = 0;
    const at = n => shape(T[n], opt('font', n).L, .75, 0);
    const cell = (n, colour) => {
      const v = at(n), w = M[n].w, box = `viewBox="-1.2 -.3 ${w + 2.4} 15.6" style="width:${(w + 2.4) * 17}px;margin:0 -15px"`;
      if (!colour) return `<svg ${box}>${ink(n, v, '#141414')}</svg>`;
      const id = 'q' + k++, r = ([c, x, y, a, h]) => `<rect x="${x}" y="${y}" width="${a}" height="${h}" fill="${C[c]}"/>`;
      return `<svg ${box}>${ink(n, v, '#141414')}<mask id="${id}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">${(S.ol = 0, ink(n, v, '#fff'))}${S.ol = .1, ''}</mask><g mask="url(#${id})"><rect x="-1" y="-1" width="16" height="17" fill="${C.stem}"/>${P[n][0].map(r).join('')}${r(['roof', -1, -1, 16, 3])}${n === 'א' ? r(['stem', -1, -1, 2, 4]) : ''}</g>${P[n][1].map(([y, c]) => `<path d="M-1.1 ${y}H${w + 1.1}" stroke="${c}" stroke-width=".09" stroke-dasharray=".45 .25"/>`).join('')}</svg>`;
    };
    const rows = ['אגדוחכ', 'מםנסרת'].map(t => [true, false].map(c => `<div class="r">${[...t].map(n => cell(n, c)).join('')}</div>`).join('')).join('<i></i>');
    const key = [['roof', 'גג'], ['stem', 'גזע'], ['foot', 'כף רגל'], ['fill', 'השלמה'], ['arm', 'זרוע']].map(([c, t]) => `<span><b style="background:${C[c]}"></b>${t}</span>`).join('')
      + [[UP, 'קו עליון, 4'], [MID, 'קו אמצעי, 5'], [LOW, 'קו תחתון, 8']].map(([[, c], t]) => `<span><u style="border-color:${c}"></u>${t}</span>`).join('');
    document.head.querySelectorAll('style').forEach(s => s.remove());
    document.body.innerHTML = `<style>*{margin:0;box-sizing:border-box}html,body{background:#fff;height:auto;overflow:visible}body{direction:rtl;font:19px/1.4 Heebo,'Noto Sans Hebrew',sans-serif;color:#161616;padding:34px 46px;width:1320px;display:block}.k{display:flex;gap:26px;margin-bottom:26px}.k span{display:flex;gap:9px;align-items:center}.k b{width:20px;height:20px}.k u{width:28px;border-top:3px dashed;text-decoration:none}.r{display:flex;gap:34px;margin-bottom:20px}.r svg{display:block;flex:none}i{display:block;height:24px}</style><div class="k">${key}</div>${rows}`;
  }, JSON.parse(fs.readFileSync(data, 'utf8')));
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
})();
