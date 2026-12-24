// The pen, the round tool and Delete in the axes mode: the drawn master changes as drawn, every other master keeps its shape.
const {chromium}=require('playwright');const assert=require('assert');(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage(),er=[];p.on('pageerror',e=>er.push(e.message));p.setDefaultTimeout(3000);
await p.goto('file://'+require('path').resolve(__dirname,'../../lab/old/lab-2026-12-24.html'));await p.click('[data-md=axes]');await p.waitForTimeout(300);
const S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax);
const X=async(x,y)=>p.evaluate(([x,y])=>{const c=document.getElementById('canvas').getScreenCTM();return[x*c.a+c.e,y*c.d+c.f]},[x,y]);
const cl=async(x,y)=>p.mouse.click(...await X(x,y));
const inkAt=(k,x,y)=>p.evaluate(([k,x,y])=>{const v=document.querySelector(`#glyphs [data-m=${k}] svg path`);const q=v.ownerSVGElement.createSVGPoint();q.x=x;q.y=y;return v.isPointInFill(q)},[k,x,y]);
const shapes=async()=>p.$$eval('#glyphs [data-m]:not([data-m=live])',g=>Object.fromEntries(g.map(e=>[e.dataset.m,e.querySelector('svg path').getAttribute('d')])));
const s0=await S(),g0=await shapes();
const others=async(me,ref)=>{const g=await shapes();for(const k in ref)if(k!==me)assert.equal(g[k],ref[k],'other master changed '+k)};
// 0 the points show only while editing: after a press on the letter, until Escape, a press outside, or another master
{const marks=()=>p.$$eval('#canvas [data-g]',()=>document.querySelectorAll('#canvas rect[stroke-width="1.5"],#canvas circle[stroke-width="1.5"]').length);
assert.equal(await marks(),0);await cl(3,9);assert(await marks()>8);await p.keyboard.press('Escape');assert.equal(await marks(),0);await cl(3,9);await cl(-1.5,9);assert.equal(await marks(),0);
await cl(3,9);await p.click('[data-m=h]');assert.equal(await marks(),0);await p.click('[data-m=m]');await p.keyboard.press('KeyP');assert(await marks()>8);await p.keyboard.press('Escape');assert.equal(await marks(),0);
// a press straight on a line edits at once
const A=await X(7,9),B=await X(6,9);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:4});await p.mouse.up();assert.equal((await S()).m.m.c[14],6);assert(await marks()>8);await p.keyboard.press('Control+z');await p.keyboard.press('Escape');await p.keyboard.press('Escape');
await p.click('#vParts');await p.screenshot({path:'/tmp/calm.png'});await p.click('#vBlack');console.log('calm ok')}
// 1 foot: ink added on the left stem's right side into the white (7..9, 11..15)
await p.keyboard.press('KeyP');
await cl(7,11);await cl(9,11);await p.mouse.move(...await X(9,15));await cl(9,15);await p.waitForTimeout(50);
await cl(7,15).catch(()=>{});await p.waitForTimeout(100);let a=await S();console.log('foot',a.k.length,a.m.m.c.join(' '));assert(await inkAt('m',8,13));assert(!await inkAt('m',8,9));await others('m',g0);
const n1=await p.textContent('#axsel');console.log(n1);
for(let i=0;i<4&&JSON.stringify((await S()).m)!==JSON.stringify(s0.m);i++)await p.keyboard.press('Control+z');assert.deepEqual((await S()).m,s0.m);
// 2 notch cut in the left outer side: (0,8)->(3,8)->(3,11)->(0,11)
await cl(0,8);await cl(3,8);await cl(3,11);await cl(0,11);a=await S();assert(!await inkAt('m',1.5,9.5));assert(await inkAt('m',1.5,7));await others('m',g0);console.log('notch ok',a.k.length);
// 3 tongue outside the letter on the right: widens
await cl(11,5);await cl(13,5);await cl(13,8);await cl(11,8);a=await S();assert.equal(a.m.m.w,13);assert(await inkAt('m',12,6));await others('m',g0);console.log('tongue ok w',a.m.m.w);
await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');assert.deepEqual((await S()).m,s0.m);
// 4 cut across: from the roof top (4,0) down... cut top left corner: (0,1)->(4,1)->(4,0)
await cl(0,1);await cl(4,0);a=await S();assert(!await inkAt('m',2,.5));assert(await inkAt('m',6,.5));await others('m',g0);console.log('corner ok',a.k.length);await p.keyboard.press('Control+z');
// 5 path that swallows the inner curve: fill the white's head: (7,6)->(10,6)
await cl(7,6);await cl(10,6);a=await S();assert(await inkAt('m',8.5,4));assert(!await inkAt('m',8.5,8));await others('m',g0);console.log('swallow ok',a.k.length);await p.keyboard.press('Control+z');
// 6 drag style
{const A=await X(0,12),B=await X(2,12);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:4});await p.mouse.up();await cl(2,15);a=await S();assert(!await inkAt('m',1,14));console.log('drag ok')}
await p.keyboard.press('Control+z');assert.deepEqual((await S()).m,s0.m);
// escape, wrong start
await cl(8.5,9);console.log('note:',await p.textContent('#axsel'));await cl(0,8);await p.keyboard.press('Escape');assert.deepEqual((await S()).m,s0.m);
// 7 round tool: the other top corner of the white, in the medium and then where one curve fills the width
await p.keyboard.press('KeyC');await cl(10,2);a=await S();console.log('round m',a.k.length,a.m.m.c.slice(8,16).join(' '));await others('m',g0);
await p.keyboard.press('Control+z');
await p.evaluate(()=>0);await p.keyboard.press('KeyV');await cl(8.4,3);// pick arc? then grow to the full width 3
for(let i=0;i<2;i++)await p.click('[data-ar="6,0.5"]');a=await S();console.log('inner 3',a.m.m.c.slice(8,14).join(' '));
await p.keyboard.press('KeyC');await cl(10,2);a=await S();console.log('shared',a.k.length,a.m.m.c.slice(6,18).join(' '));assert(a.k.length===13);
// drag it bigger: the other yields
{const A=await X(10,2),B=await X(8,4);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:5});await p.mouse.up();a=await S();console.log('grown',a.m.m.c.slice(6,18).join(' '))}

while(JSON.stringify((await S()).m)!==JSON.stringify(s0.m))await p.keyboard.press('Control+z');
// 8 delete: notch, then delete its inner edge -> back
await p.keyboard.press('KeyP');await cl(0,8);await cl(3,8);await cl(3,11);await cl(0,11);await p.keyboard.press('KeyV');await cl(3,9.5);await p.keyboard.press('Delete');a=await S();assert.deepEqual(a.k,s0.k);const g=await shapes();console.log('delete edge ok',g.m===g0.m);
// 8b a point moves: alone by default, with straight lines by the switch or with Shift
{await p.keyboard.press('Escape');const d=async(F,G,key)=>{const A=await X(...F),B=await X(...G);if(key)await p.keyboard.down(key);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:5});await p.mouse.up();if(key)await p.keyboard.up(key);return(await S()).m.m.c};
const c0=(await S()).m.m.c;let c=await d([7,4],[5,6]);assert.deepEqual(c,c0.map((v,i)=>i===12?5:i===13?6:v));assert(/אלכסוני/.test(await p.textContent('#axw')));await p.screenshot({path:'/tmp/solo.png'});
c=await d([7,15],[5,15]);assert.deepEqual(c.slice(12,16),[5,6,5,15]);assert(!/אלכסוני/.test(await p.textContent('#axw')));
c=await d([10,2],[9.6,4.2]);await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');assert.deepEqual((await S()).m.m.c,c0);
// a slanted line can be made straight again
await d([7,4],[5,4]);await cl(6,9.5);await p.click('[data-xa=level]');assert(!/אלכסוני/.test(await p.textContent('#axw')));await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');assert.deepEqual((await S()).m.m.c,c0);await p.keyboard.press('Escape');
c=await d([7,4],[5,4],'Shift');assert.deepEqual(c.slice(10,16),[7,2,5,4,5,15]);await p.keyboard.press('Control+z');
await p.click('.solo [data-so="0"]');c=await d([7,4],[5,4]);assert.deepEqual(c.slice(10,16),[7,2,5,4,5,15]);c=await d([5,4],[5,5]);assert.deepEqual(c.slice(10,16),[8,2,5,5,5,15]);c=await d([5,5],[6,4]);assert.deepEqual(c.slice(10,16),[8,2,6,4,6,15]);
c=await d([0,5],[-1,5]);assert.equal((await S()).m.m.w,12);for(let i=0;i<4;i++)await p.keyboard.press('Control+z');await p.click('.solo [data-so="1"]');console.log('points ok')}
// 8b2 a radius goes by half cubes without Alt: by its curve, by its end, with the round tool, in the field; a line still by whole ones
{const d=async(F,G)=>{const A=await X(...F),B=await X(...G);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:5});await p.mouse.up();return(await S()).m.m.c.slice(10,14)},back=async n=>{while(n--)await p.keyboard.press('Control+z')};
assert.deepEqual(await d([7.59,2.59],[8.05,2.7]),[9.5,2,7,4.5]);assert.equal(await p.inputValue('[data-xf=r]'),'2.5');await p.fill('[data-xf=r]','1.5');await p.keyboard.press('Enter');assert.deepEqual((await S()).m.m.c.slice(10,14),[8.5,2,7,3.5]);await back(2);
assert.deepEqual(await d([7,4],[7.1,4.55]),[9,2,7,4.5]);await back(1);
await p.keyboard.press('KeyC');assert.deepEqual(await d([7.59,2.59],[9.5,3]),[9.5,2,7,4.5]);await p.keyboard.press('KeyV');await back(1);
await p.keyboard.press('Escape');await d([10,9],[9.4,9]);assert.equal((await S()).m.m.c[6],9);await back(1);assert.deepEqual((await S()).m.m.c.slice(6,14),[10,15,10,2,9,2,7,4]);console.log('half ok')}
// 8c a curve turns over and back; the others keep their shape
{const g1=await shapes();await p.keyboard.press('KeyP');await cl(7,5);await cl(9,5);await cl(9,8);await cl(7,8);await p.keyboard.press('KeyC');await cl(9,5);await p.keyboard.press('KeyV');assert(await inkAt('m',8.3,5.7)&&!await inkAt('m',8.8,5.2));
await p.click('[data-xa=turn]');assert(!await inkAt('m',8.3,5.7)&&await inkAt('m',7.3,6.5));await others('m',g1);const k=(await S()).k;assert(k.some(x=>x[3]==='~'));
// between the masters the block keeps its heights
const mid=await p.evaluate(()=>{const c=inst(.9,0).c;return Math.min(...c.filter((v,i)=>i%2&&v>4))});assert(mid>=4.9&&mid<=5.1,'block slides: '+mid);
await p.keyboard.press('KeyF');assert(await inkAt('m',8.3,5.7));for(let i=0;i<4;i++)await p.keyboard.press('Control+z');const z=await shapes();assert.deepEqual(z,g1);console.log('turn ok')}
// 9 blank state
await p.evaluate(()=>{const a=document.getElementById('axT');a.value=500;a.oninput({target:a})});console.log('live:',await p.textContent('#axsel'));await p.click('#mAdd');assert.equal(Object.keys((await S()).m).length,6);
// a slanted line left by an earlier version is put right when it loads
await p.evaluate(()=>{const k='hebfont-lab-v1',s=JSON.parse(localStorage.getItem(k));s.ax={at:1,k:['v','h','v','h','v','h','H++','v','h','v','V++','h'],m:{f:{t:1,b:1,w:11,c:[0,0,11,0,11,15,7,15,7,2,5,2,3,5,1,15,0,15,0,5,3,2,0,2]},h:{t:1,b:0,w:11,c:[0,0,11,0,11,15,10,15,10,2,9,2,9,2,9,15,0,15,0,5,3,2,0,2]},l:{t:0,b:0,w:11,c:[0,0,11,0,11,15,10,15,10,2,4,2,1,5,1,15,0,15,0,5,3,2,0,2]}}};window.__s=JSON.stringify(s)});
const st=await p.evaluate(()=>window.__s);const q=await b.newPage();await q.addInitScript(t=>{if(!localStorage.getItem('x')){localStorage.setItem('hebfont-lab-v1',t);localStorage.setItem('x','1')}},st);await q.goto('file://'+require('path').resolve(__dirname,'../../lab/old/lab-2026-12-24.html'));await q.waitForTimeout(400);
assert.deepEqual((await q.evaluate(()=>JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax.m.f.c)).slice(8,16),[7,2,5,2,1,5,1,15]);console.log('upright ok');
// a path from the first version of the pen, waiting in one point, is laid along its line; no shape changes
const old={v:2,at:5,k:["v","h","v","h","v","h","H--","v","h","H++","v","h","v","V++","h"],m:{f:{b:1,t:1,w:11,c:[0,0,11,0,11,15,2,15,2,5,4,5,5,4,5,2,3,2,1,4,1,15,0,15,0,5,3,2,0,2]},h:{b:0,t:1,w:11,c:[0,0,11,0,11,15,10,15,10,15,10,15,10,15,10,2,9,2,9,2,9,15,0,15,0,5,3,2,0,2]},l:{b:0,t:0,w:11,c:[0,0,11,0,11,15,10,15,10,15,10,15,10,15,10,2,5,2,1,5,1,15,0,15,0,5,3,2,0,2]}}};
const r=await(await b.newContext()).newPage();r.on('pageerror',e=>er.push(e.message));await r.addInitScript(o=>{if(!localStorage.getItem('x')){localStorage.setItem('hebfont-lab-v1',o);localStorage.setItem('x','1')}},JSON.stringify({...JSON.parse(st),ax:old}));await r.goto('file://'+require('path').resolve(__dirname,'../../lab/old/lab-2026-12-24.html'));await r.waitForTimeout(400);
{const a=await r.evaluate(()=>JSON.parse(localStorage.getItem('hebfont-lab-v1')).ax);assert.deepEqual(a.m.f.c,old.m.f.c);for(const k of 'hl')assert.deepEqual(a.m[k].c.slice(6,16),[10,15,10,5,10,5,10,5,10,2]);assert.deepEqual(a.m.h.c.slice(16),old.m.h.c.slice(16));console.log('flat ok')}
assert.deepEqual(er,[]);console.log('pen ok');await b.close()})().catch(e=>{console.log(String(e.stack).slice(0,700));process.exit(1)})
