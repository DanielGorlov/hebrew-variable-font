const {chromium}=require('playwright');const assert=require('assert');
const U='file://'+require('path').resolve(__dirname,'../lab/index.html')+'';
const mk=(store)=>`(()=>{const docs=${JSON.stringify(store)};window.__docs=docs;window.__w=[];const L=[];
const snap=p=>({id:p.split('/')[1],data:()=>docs[p]&&JSON.parse(JSON.stringify(docs[p])),metadata:{}});
const col=c=>({metadata:{},docs:Object.keys(docs).filter(k=>k.startsWith(c+'/')).map(snap)});
const db={doc:p=>({set:async v=>{docs[p]=JSON.parse(JSON.stringify(v));window.__w.push(p);L.forEach(f=>f(p))},onSnapshot:f=>{L.push(q=>q===p&&f(snap(p)));setTimeout(()=>f(snap(p)),30)}}),collection:c=>({limit:()=>({onSnapshot:f=>{L.push(q=>q.startsWith(c+'/')&&f(col(c)));setTimeout(()=>f(col(c)),30)}})})};
window.claude={use:async n=>n==='db'?db:null}})()`;
// Area of the straight outline through the points: a new step of size 0 must not change it
const areaOf=c=>c.reduce((s,_,i)=>i%2?s:s+c[i]*c[(i+3)%c.length]-c[(i+2)%c.length]*c[i+1],0);
const S=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('hebfont-lab-v1')));
(async()=>{const b=await chromium.launch();
const jobs={
async logic(){const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.addInitScript(mk({}));await p.goto(U);await p.waitForTimeout(500);
 const s0=await S(p),lt=JSON.stringify(s0.letters),ax=async()=>(await S(p)).ax,num=()=>p.textContent('#axnum');
 const go=(t,q)=>p.evaluate(([t,q])=>{const a=document.getElementById('axT'),z=document.getElementById('axB');a.value=300+600*t;a.oninput({target:a});z.value=q*100;z.oninput({target:z})},[t,q]);
 // black is the default view; the parts view draws no dashed sides
 assert(await p.$eval('#vBlack',e=>e.classList.contains('on')));await p.click('#vParts');assert.equal(await p.$$eval('#canvas [stroke-dasharray="0.22 0.16"]',x=>x.length),0);
 await p.click('[data-md=axes]');
 // every point of the draft space is whole
 const seen={};for(let t=0;t<=24;t+=3)for(let q=0;q<=40;q+=5){await go(t/24,q/40);const w=await p.textContent('#axw');seen[w]=(seen[w]||0)+1;assert(!/מתנתק|נסגר/.test(w),`${t} ${q} ${w}`)}
 console.log('drafts',seen);
 // the sketches lie on the space
 for(const [t,q,n] of [[1,0,'9 | 1 | 1'],[1,.625,'4 | 1 | 6'],[.75,0,'7 | 3 | 1'],[.125,0,'2 | 8 | 1'],[0,0,'1 | 9 | 1'],[1,1,'1 | 1 | 9'],[.75,1,'1 | 3 | 7']]){await go(t,q);assert.equal(await num(),n)}
 // roof and left shoulder never move, whatever the weight and balance
 const skel=await p.evaluate(()=>{const s=new Set();for(let t=0;t<=1;t+=.1)for(let q=0;q<=1;q+=.1){const c=inst(t,q).c;s.add([c[0],c[1],c[2],c[3],...c.slice(18,24)].join())}return[...s]});assert.deepEqual(skel,['0,0,11,0,0,5,3,2,0,2']);
 // between the masters there are no handles
 await go(.5,.3);assert.equal(await p.$$eval('#canvas [data-g]',x=>x.length),0);
 // dragging an edge in one master changes only that master, on whole cubes, and its curve keeps its size
 await p.click('[data-m=m]');const before=(await ax()).m;
 const mid=i=>p.$eval(`#canvas [data-g="${i}"]`,e=>{const l=e.getTotalLength(),q=e.getPointAtLength(l/2),m=e.getScreenCTM();return{x:q.x*m.a+m.e,y:q.y*m.d+m.f,u:m.a}});
 const drag=async(i,dx,dy)=>{const g=await mid(i);await p.mouse.move(g.x,g.y);await p.mouse.down();await p.mouse.move(g.x+dx*g.u*.6,g.y+dy*g.u*.6);await p.mouse.move(g.x+dx*g.u,g.y+dy*g.u);await p.mouse.up()};
 await drag(7,-2.2,0);let a=(await ax()).m;assert.equal(await num(),'5 | 5 | 1');for(const k of 'hcfl')assert.deepEqual(a[k],before[k]);assert.deepEqual(a.m.c.slice(10,14),[7,2,5,4]);
 await p.keyboard.press('ArrowRight');assert.equal(await num(),'6 | 4 | 1');await p.keyboard.press('Alt+ArrowRight');assert.equal(await num(),'6.5 | 3.5 | 1');
 await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');assert.deepEqual((await ax()).m,before);
 // a curve grows and disappears by dragging; Delete makes a sharp corner here only
 await drag(6,2,2);a=(await ax()).m;assert(a.m.c[10]-a.m.c[12]>2);await p.keyboard.press('Delete');a=(await ax()).m;assert.deepEqual(a.m.c.slice(10,14),[7,2,7,2]);assert.deepEqual(a.l,before.l);
 await p.click('[data-ar="6,1"]');await p.click('[data-ar="6,1"]');assert.deepEqual((await ax()).m,before);
 // the outer edge: the width follows and the letter starts at 0
 await drag(2,1,0);a=(await ax()).m;assert.equal(a.m.w,12);await p.keyboard.press('Control+z');
 // a new step and a new curve appear in all the masters, and can go away again
 await drag(7,-1,0);await p.keyboard.press('Control+z');await p.keyboard.press('Escape');await (async()=>{const g=await mid(7);await p.mouse.click(g.x,g.y)})();
 await p.click('[data-xa=split]');let x=await ax();assert.equal(x.k.length,14);assert(Object.values(x.m).every(l=>l.c.length===28));for(const k of 'hcfl')assert.equal(areaOf(x.m[k].c),areaOf(before[k].c));
 assert(!/מתנתק/.test(await p.textContent('#axw')));await p.screenshot({path:'/tmp/step.png'});await p.keyboard.press('Control+z');assert.deepEqual((await ax()).m,before);
 await (async()=>{const g=await p.$eval('#canvas [data-n="1"]',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});await p.mouse.click(g.x,g.y)})();
 await p.click('[data-xa=round]');x=await ax();assert.equal(x.k.length,13);await p.click('[data-xa=drop]');x=await ax();assert.deepEqual(x.k,s0.ax.k);assert.deepEqual(x.m,before);
 // ---- placing masters ----
 const pos=async(t,q)=>p.evaluate(([t,q])=>{const e=document.getElementById('axmap');e.scrollIntoView({block:'center'});const m=e.getScreenCTM(),x=132+(1-2*q)*t*100,y=36+(1-t)*116;return[x*m.a+m.e,y*m.d+m.f]},[t,q]);
 const md=async(A,B)=>{const [x,y]=await pos(...A),[X,Y]=await pos(...B);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move((x+X)/2,(y+Y)/2);await p.mouse.move(X,Y);await p.mouse.up()};
 // looking around never moves a master
 await md([.75,0],[.5,0]);assert.deepEqual((await ax()).m,before);
 await p.click('[data-mm="1"]');await md([.75,0],[.5,0]);a=(await ax()).m;assert.equal(a.m.t,.5);assert.equal(a.m.b,0);assert.deepEqual(a.m.c,before.m.c);
 await go(.75,0);assert.equal(await num(),'8 | 2 | 1');await p.keyboard.press('Control+z');assert.deepEqual((await ax()).m,before);
 // the ends stay
 await md([1,0],[.6,0]);await md([0,0],[.4,.5]);assert.deepEqual((await ax()).m,before);assert(await p.isHidden('#mDel'));
 // a new master starts as what is there, on whole cubes; numbers place it exactly; deleting brings the space back
 await go(.5,.5);const was=await num();await p.click('#mAdd');a=(await ax()).m;assert.deepEqual([a.x1.t,a.x1.b],[.5,.5]);assert(a.x1.c.every(Number.isInteger));console.log('new master',was,'->',await num());
 await p.fill('#mT','600');await p.keyboard.press('Tab');assert.equal((await ax()).m.x1.t,.5);await p.fill('#mT','700');await p.keyboard.press('Tab');assert.equal((await ax()).m.x1.t,16/24);
 await p.waitForTimeout(700);await p.screenshot({path:'/tmp/place.png'});
 await p.click('#mDel');assert.deepEqual((await ax()).m,before);
 await p.click('[data-mm="0"]');
 // letters untouched, masters synced under the new key only
 await p.waitForTimeout(900);const s1=await S(p);assert.equal(JSON.stringify(s1.letters),lt);
 const w=await p.evaluate(()=>window.__w);console.log('writes',[...new Set(w)]);assert(w.includes('settings/axes2'));assert(!w.some(x=>x.startsWith('letters/')||x==='settings/axes'));
 // break on purpose: no curve inside, so the thin stem hangs on a point
 await p.click('[data-m=l]');await p.click('[data-arc="6"]');await p.keyboard.press('Delete');console.log('broken:',await p.textContent('#axw'));await p.waitForTimeout(900);await p.screenshot({path:'/tmp/broken.png'});
 await p.click('#axReset');console.log('reset:',await p.textContent('#axw'));
 await p.click('[data-m=c]');await p.click('#skSide');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/sketch.png'});await p.click('#skUnder');await p.click('#skOff');
 await p.click('[data-md=letters]');assert.equal(await p.$$eval('#glyphs [data-t]',x=>x.length),s0.letters.length);await p.click('[data-md=axes]');
 // a second device gets the masters with their places; bad data and the old format are ignored
 const docs=await p.evaluate(()=>window.__docs);docs['settings/axes2'].m.m.t=.5;docs['settings/axes2'].at+=5;
 const second=async d=>{const q=await(await b.newContext()).newPage();q.on('pageerror',e=>er.push(e.message));await q.addInitScript(mk(d));await q.goto(U);await q.waitForTimeout(500);return(await S(q)).ax};
 assert.equal((await second(docs)).m.m.t,.5);const bad=JSON.parse(JSON.stringify(docs));bad['settings/axes2'].m.h.c.pop();assert.equal((await second(bad)).m.m.t,.75);
 assert.equal((await second({'settings/axes':{at:9e12,m:{}}})).k.length,12);
 assert.deepEqual(er,[]);console.log('logic ok')},
async shots(){for(const [n,o] of [['desk',{viewport:{width:1440,height:860}}],['phone',{viewport:{width:393,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
 const p=await(await b.newContext(o)).newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto(U);await p.click('[data-md=axes]');await p.waitForTimeout(900);await p.screenshot({path:`/tmp/${n}1.png`});
 // drag on the map
 const m=await p.$eval('#axmap',e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width/264]});await p.mouse.move(m[0]+230*m[2],m[1]+40*m[2]);await p.mouse.down();await p.mouse.move(m[0]+140*m[2],m[1]+70*m[2],{steps:5});await p.mouse.up();console.log(n,'map',await p.textContent('#axnum'));await p.waitForTimeout(300);await p.screenshot({path:`/tmp/${n}2.png`});
 if(n==='phone')await p.click('[data-tab=word]');await p.waitForTimeout(200);await p.screenshot({path:`/tmp/${n}4.png`});await p.click('#toBig');await p.waitForTimeout(900);await p.screenshot({path:`/tmp/${n}3.png`});
 await p.click('.axgrid g[data-tb="0.5,0"]');console.log(n,'grid',await p.textContent('#axnum'),er)}}};
const r=await Promise.allSettled(Object.values(jobs).map(f=>f()));r.forEach(x=>x.reason&&console.log(String(x.reason.stack).slice(0,900)));await b.close()})()
