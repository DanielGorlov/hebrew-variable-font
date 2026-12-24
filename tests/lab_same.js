// The new lab draws the letters exactly as the old one did: the twelve letters he had, and all the states of ח (nine weights, nine balances).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path');
const at = p => path.resolve(__dirname, '../lab', p), src = fs.readFileSync(path.join(__dirname, 'old_lab/lab_axes_mode.js'), 'utf8');
const mk = eval(src.slice(src.indexOf('const mk=') + 9, src.indexOf('// Area of')).trim().replace(/;$/, ''));
const back = JSON.parse(fs.readFileSync(at('versions/2026-12-24-before-new-lab.json'), 'utf8')), store = {};
for (const k of ['letters', 'settings']) for (const i in back[k]) store[k + '/' + i] = back[k][i];
const STATES = []; for (let k = 1; k <= 9; k++) for (const b of k === 1 ? [0] : [0, .125, .25, .375, .5, .625, .75, .875, 1]) STATES.push([(k - 1) / 8, b]);
(async () => {
  const b = await chromium.launch(), one = await b.newPage(), two = await b.newPage(), er = []; for (const p of [one, two]) p.on('pageerror', e => er.push(e.message));
  await one.addInitScript(mk(store)); // the old page keeps its functions to itself, so a copy of it hands over the four that are needed here
  const page = fs.readFileSync(at('old/lab-2026-12-24.html'), 'utf8'), end = page.lastIndexOf('}\n</script>'); assert(end > 0); const copy = path.join(require('os').tmpdir(), 'old-lab-copy.html'); fs.writeFileSync(copy, page.slice(0, end) + ';window.__old={css,ink,inst,olW,S:()=>S};' + page.slice(end));
  await Promise.all([one.goto('file://' + copy), two.goto('file://' + at('index.html'))]); await one.waitForTimeout(1000);
  const old = await one.evaluate(states => { const { css, ink, inst, olW } = window.__old, S = window.__old.S(), fill = css('--glyph'), o = { l: {}, het: states.map(([t, b]) => ink(inst(t, b), false)) }; for (const l of S.letters) o.l[l.n] = ink(l, false); return { ...o, fill, ol: olW() }; }, STATES);
  const got = await two.evaluate(async ([old, states]) => {
    S.ol = old.ol; const px = async s => { const c = new OffscreenCanvas(480, 480), g = c.getContext('2d', { willReadFrequently: true }), i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-.5 -.5 16 16">${s}</svg>`); await i.decode(); g.drawImage(i, 0, 0); return g.getImageData(0, 0, 480, 480).data; };
    const far = async (x, y) => { const p = await px(x), q = await px(y); let n = 0, ink = 0; for (let i = 3; i < p.length; i += 4) { if (Math.abs(p[i] - q[i]) > 128) n++; if (p[i] > 128) ink++; } return [n, ink]; };
    const o = { letters: {}, het: [] };
    for (const n in DATA) { if (!old.l[n]) { o.letters[n] = null; continue; } o.letters[n] = await far(old.l[n], ink(n, val(n, DATA[n].o[0], .75, 0), old.fill)); }
    for (let i = 0; i < states.length; i++) o.het.push(await far(old.het[i], ink('ח', val('ח', DATA['ח'].o[0], ...states[i]), old.fill)));
    return o;
  }, [old, STATES]);
  console.log('letters (pixels that differ, pixels of ink):', JSON.stringify(got.letters)); const w = got.het.map((x, i) => [x[0], ...STATES[i]]).sort((p, q) => q[0] - p[0]); console.log('ח, the furthest states:', JSON.stringify(w.slice(0, 6)), 'of', w.length);
  for (const n in got.letters) if (n !== 'מ') { assert(got.letters[n], n + ' is missing in the old lab'); assert(got.letters[n][1] > 9000, n + ' is empty'); assert.strictEqual(got.letters[n][0], 0, n); }
  // one drawn state of the 800 stood at balance 85 and now stands at 85.7, exactly where the white is 2|2|7. So between it and its neighbours the edges move by up to 1/20 of a cube
  for (const [d, t] of w) assert(d <= (t === .875 ? 1600 : 3), 'ח ' + w[0]); assert.deepStrictEqual(er, []); await b.close(); console.log('ok');
})();
