const {chromium}=require('playwright');const assert=require('assert');
const U='file://'+require('path').resolve(__dirname,'../lab/index.html')+'';
const mk=(store)=>`(()=>{const docs=${JSON.stringify(store)};window.__docs=docs;window.__w=[];const L=[];
const snap=p=>({id:p.split('/')[1],data:()=>docs[p]&&JSON.parse(JSON.stringify(docs[p])),metadata:{}});
const col=c=>({metadata:{},docs:Object.keys(docs).filter(k=>k.startsWith(c+'/')).map(snap)});
const db={doc:p=>({set:async v=>{docs[p]=JSON.parse(JSON.stringify(v));window.__w.push(p);L.forEach(f=>f(p))},onSnapshot:f=>{L.push(q=>q===p&&f(snap(p)));setTimeout(()=>f(snap(p)),30)}}),collection:c=>({limit:()=>({onSnapshot:f=>{L.push(q=>q.startsWith(c+'/')&&f(col(c)));setTimeout(()=>f(col(c)),30)}})})};
window.claude={use:async n=>n==='db'?db:null}})()`;
const S=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('hebfont-lab-v1')));
(async()=>{const b=await chromium.launch();
const jobs={
async logic(){const c=await b.newContext({viewport:{width:1440,height:860}}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.addInitScript(mk({}));await p.goto(U);await p.waitForTimeout(500);
 const s0=await S(p),lt=JSON.stringify(s0.letters);
 await p.click('[data-md=axes]');
 // every point of the space whole
 const seen={};for(let t=0;t<=16;t+=2)for(let q=0;q<=16;q+=2){await p.evaluate(([t,q])=>{const a=document.getElementById('axT'),z=document.getElementById('axB');a.value=t/16;a.oninput({target:a});z.value=q/16;z.oninput({target:z})},[t,q]);const w=await p.textContent('#axw');seen[w]=(seen[w]||0)+1}
 console.log('drafts',seen);
 // sketches lie on the space
 for(const [t,q,n] of [[1,0,'9 | 1 | 1'],[1,.625,'4 | 1 | 6'],[.75,0,'7 | 3 | 1'],[.125,0,'2 | 8 | 1'],[0,0,'1 | 9 | 1'],[1,1,'1 | 1 | 9'],[.75,1,'1 | 3 | 7']]){await p.evaluate(([t,q])=>{const a=document.getElementById('axT'),z=document.getElementById('axB');a.value=t;a.oninput({target:a});z.value=q;z.oninput({target:z})},[t,q]);assert.equal(await p.textContent('#axnum'),n)}
 // live: no editing
 assert.equal(await p.$$eval('#canvas [data-i]',x=>x.length),0);
 // drag a part in a master changes only that master
 await p.click('[data-m=h]');const before=(await S(p)).ax.m;
 const box=await p.$eval('#canvas path[data-i="2"]',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
 await p.mouse.click(box.x,box.y);await p.keyboard.press('ArrowLeft');let a=(await S(p)).ax.m;
 assert.notDeepEqual(a.h,before.h);for(const k of 'cfml')assert.deepEqual(a[k],before[k]);
 await p.keyboard.press('Control+z');assert.deepEqual((await S(p)).ax.m,before);
 // add, reorder and delete in all
 await p.click('[data-a="3"]');a=(await S(p)).ax.m;assert(Object.values(a).every(l=>l.p.length===7));
 await p.keyboard.press('[');a=(await S(p)).ax.m;assert(Object.values(a).every(l=>l.p[5].role==='fill'));
 await p.keyboard.press('Delete');a=(await S(p)).ax.m;assert.deepEqual(a,before);
 // shoulder switch
 await p.click('[data-sh="1"]');a=(await S(p)).ax.m;assert.equal(a.f.p[5].rx,3);await p.click('[data-m=f]');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/flip.png'});await p.click('[data-sh="0"]');
 // letters untouched, masters synced
 await p.waitForTimeout(900);const s1=await S(p);assert.equal(JSON.stringify(s1.letters),lt);
 const w=await p.evaluate(()=>window.__w);console.log('writes',[...new Set(w)]);assert(w.includes('settings/axes'));assert(!w.some(x=>x.startsWith('letters/')));
 // break on purpose
 await p.click('[data-m=l]');await p.$$eval('#layers li',l=>l[1].click());await p.$eval('#insp input[data-k=r]',e=>{e.value=0;e.dispatchEvent(new Event('change',{bubbles:true}))});console.log('broken:',await p.textContent('#axw'));await p.waitForTimeout(900);await p.screenshot({path:'/tmp/broken.png'});
 await p.click('#axReset');console.log('reset:',await p.textContent('#axw'));
 // sketches
 await p.click('[data-m=c]');await p.click('#skSide');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/sketch.png'});await p.click('#skUnder');await p.click('#skOff');
 // back to letters; reload keeps mode
 await p.click('[data-md=letters]');assert.equal(await p.$$eval('#glyphs [data-t]',x=>x.length),11);await p.click('[data-md=axes]');
 const docs=await p.evaluate(()=>window.__docs);
 // a second device gets the masters
 docs['settings/axes'].m.h.p[1].w=8;docs['settings/axes'].at+=5;
 const c2=await b.newContext({viewport:{width:1440,height:860}}),p2=await c2.newPage();p2.on('pageerror',e=>er.push(e.message));await p2.addInitScript(mk(docs));await p2.goto(U);await p2.waitForTimeout(500);assert.equal((await S(p2)).ax.m.h.p[1].w,8);
 // bad data is ignored
 docs['settings/axes'].m.h.p.pop();const p3=await(await b.newContext()).newPage();await p3.addInitScript(mk(docs));await p3.goto(U);await p3.waitForTimeout(500);assert.equal((await S(p3)).ax.m.h.p.length,6);
 assert.deepEqual(er,[]);console.log('logic ok')},
async shots(){for(const [n,o] of [['desk',{viewport:{width:1440,height:860}}],['phone',{viewport:{width:393,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
 const p=await(await b.newContext(o)).newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto(U);await p.click('[data-md=axes]');await p.waitForTimeout(900);await p.screenshot({path:`/tmp/${n}1.png`});
 // drag on the map
 const m=await p.$eval('#axmap',e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width/264]});await p.mouse.move(m[0]+230*m[2],m[1]+40*m[2]);await p.mouse.down();await p.mouse.move(m[0]+140*m[2],m[1]+70*m[2],{steps:5});await p.mouse.up();console.log(n,'map',await p.textContent('#axnum'));await p.waitForTimeout(300);await p.screenshot({path:`/tmp/${n}2.png`});
 if(n==='phone')await p.click('[data-tab=word]');await p.waitForTimeout(200);await p.screenshot({path:`/tmp/${n}4.png`});await p.click('#toBig');await p.waitForTimeout(900);await p.screenshot({path:`/tmp/${n}3.png`});
 await p.click('.axgrid g[data-tb="0.5,0"]');console.log(n,'grid',await p.textContent('#axnum'),er)}}};
const r=await Promise.allSettled(Object.values(jobs).map(f=>f()));r.forEach(x=>x.reason&&console.log(String(x.reason.stack).slice(0,900)));await b.close()})()
