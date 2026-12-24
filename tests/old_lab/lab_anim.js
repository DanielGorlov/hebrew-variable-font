// The letter in motion, under the big table: it goes smoothly through the axes, stops when asked, and never changes a letter or the chosen state.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path');
const U = 'file://' + path.resolve(__dirname, '../../lab/old/lab-2026-12-24.html'), src = fs.readFileSync(path.join(__dirname, 'lab_axes_mode.js'), 'utf8');
const mk = eval(src.slice(src.indexOf('const mk=') + 9, src.indexOf('// Area of')).trim().replace(/;$/, ''));
const his = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../lab/versions', process.argv[2] || '2026-12-24-het-axes-v8.json'), 'utf8')).ax;
(async () => {
  const b = await chromium.launch(), er = [];
  await Promise.all([['desktop', { viewport: { width: 1440, height: 900 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['still', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }]].map(async ([name, o]) => {
    const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => er.push(name + ' ' + e.message)); p.setDefaultTimeout(4000);
    await p.addInitScript(mk({ 'settings/axes2': his })); await p.goto(U); assert(!await p.isVisible('#anim'), 'only for the axes'); await p.click('[data-md=axes]'); await p.waitForTimeout(1300);
    const saved = () => p.evaluate(() => JSON.stringify([localStorage.getItem('hebfont-lab-v1'), localStorage.getItem('hebfont-lab-v1-axes')])), S0 = await saved();
    const now = () => p.evaluate(() => ({ n: document.getElementById('anN').textContent.split(' | ').map(Number), t: +document.getElementById('anT').textContent.split(' ')[1], b: +document.getElementById('anB').textContent.split(' ')[1], d: document.querySelector('#anL path').getAttribute('d') }));
    const film = ms => p.evaluate(ms => new Promise(ok => { const o = [], T = performance.now(), f = x => { o.push([x, +document.getElementById('anT').textContent.split(' ')[1], +document.getElementById('anB').textContent.split(' ')[1], document.getElementById('anN').textContent.split(' | ').reduce((a, v) => a + +v, 0), document.querySelector('#anL path').getAttribute('d')]); x - T < ms ? requestAnimationFrame(f) : ok(o); }; requestAnimationFrame(f); }), ms);
    if (name !== 'phone') { const a = await now(); await p.waitForTimeout(300); assert.deepEqual(await now(), a, 'it rests while it is not on the screen'); }
    if (name === 'phone') await p.click('.tabs [data-tab=word]'); await p.click('#toBig'); await p.evaluate(() => document.getElementById('anim').scrollIntoView({ block: 'end' })); await p.waitForTimeout(500);
    if (name === 'still') { const a = await now(); await p.waitForTimeout(300); assert.deepEqual(await now(), a, 'less motion was asked for'); assert.equal((await p.textContent('#anPlay')).trim(), 'הפעלה'); await p.click('#anPlay'); }
    await p.click('[data-as="2"]');
    // a full round: heavy, flipped, light and back, with no jump from one frame to the next, and the width stays 11
    let f = await film(5600); const u = [...new Set(f.map(x => x[4]))]; assert(u.length > 60, name + ' few states ' + u.length);
    for (let i = 1; i < f.length; i++) { const k = Math.max(1, (f[i][0] - f[i - 1][0]) / 16.7); assert(Math.abs(f[i][1] - f[i - 1][1]) <= 22 * k + 1 && (Math.min(f[i][1], f[i - 1][1]) < 110 || Math.abs(f[i][2] - f[i - 1][2]) <= 3 * k + 1), `${name} jump ${f[i - 1].slice(0, 3)} > ${f[i].slice(0, 3)}`); assert(Math.abs(f[i][3] - 11) < .16, name + ' width ' + f[i][3]); }
    assert(Math.min(...f.map(x => x[1])) === 100 && Math.max(...f.map(x => x[1])) === 900 && Math.min(...f.map(x => x[2])) === 0 && Math.max(...f.map(x => x[2])) === 100, name + ' the whole way');
    // one axis at a time holds the other one where the lab stands
    await p.click('[data-aw="t"]'); f = await film(1500); assert.equal(new Set(f.map(x => x[2])).size, 1); assert(new Set(f.map(x => x[1])).size > 20);
    // and away from the sides the white stays centred while the weight moves, until a stem is at its thinnest
    await p.evaluate(() => setAx(.625, .3)); await p.click('[data-aw="t"]'); f = await p.evaluate(() => new Promise(ok => { const o = [], T = performance.now(), g = x => { o.push(document.getElementById('anN').textContent.split(' | ').map(Number)); x - T < 1500 ? requestAnimationFrame(g) : ok(o); }; requestAnimationFrame(g); }));
    for (const [l, w] of f) if (w < 6.9) assert(Math.abs(l + w / 2 - 6.5) < .12, name + ' not centred ' + [l, w]); await p.evaluate(() => setAx(.75, 0));
    await p.click('[data-aw="b"]'); f = await film(1500); assert.equal(new Set(f.map(x => x[1])).size, 1); assert(new Set(f.map(x => x[2])).size > 20);
    // stop, by the button and by a press on the letter
    await p.click('#anPlay'); let a = await now(); await p.waitForTimeout(250); assert.deepEqual(await now(), a); await p.click('#anL'); await p.waitForTimeout(400); assert.notDeepEqual(await now(), a); await p.click('#anL');
    // it draws what the lab draws, follows the coloured view, and is gone with the axes
    a = await now(); assert(await p.evaluate(a => runs(inst((a.t - 100) / 800, a.b / 100)).every((v, i) => Math.abs(v - a.n[i]) < .13), a)); await p.evaluate(() => document.querySelector('[data-bv=parts]').click()); assert(await p.$('#anL clipPath'), name + ' parts'); await p.evaluate(() => document.querySelector('[data-bv=black]').click());
    assert.equal(await saved(), S0, name + ': the motion changed something'); if (name === 'phone') await p.click('#toLab'); await p.evaluate(() => document.querySelector('[data-md=letters]')?.click()); await p.waitForTimeout(100);
    await c.close();
  }));
  await b.close(); assert.deepEqual(er, []); console.log('lab_anim ok');
})().catch(e => { console.error(String(e.stack).slice(0, 900)); process.exit(1); });
