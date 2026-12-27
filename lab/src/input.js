let tm;const toast=s=>{const t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(tm);tm=setTimeout(()=>t.hidden=true,3200)};
/* ---- the pen and the rectangle ---- */
const alongEdge=(st,v,i)=>flat(st,v,i)?0:1;
/* the visible straight line nearest to the pointer, and the place on it: a whole cube, or the end of the line */
function nearLine(v,q,far,fine,ring){const st=T[S.n];let best=null;for(const i of edgeOf(S.n,v).e){if(slanted(st,v,i)||ring&&ringAt(st,i)!==ring)continue;const k=alongEdge(st,v,i),a=v[2*st.p[i]+k],b=v[2*i+k],p=[X(v,i),Y(v,i)];p[k]=Math.min(Math.max(a,b),Math.max(Math.min(a,b),fine(q[k])));const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<=far&&(!best||d<best.d))best={d,p,i}}return best}
const linesAt=(v,ring,p)=>{const st=T[S.n],o=[];for(let j=0;j<ring.n;j++){const i=ring.o+j;if(st.arc[i]||slanted(st,v,i)||apart(v,i,st.p[i])<1e-6)continue;const k=alongEdge(st,v,i),a=v[2*st.p[i]+k],b=v[2*i+k];if(Math.abs(p[1-k]-v[2*i+1-k])<1e-6&&p[k]>=Math.min(a,b)-1e-6&&p[k]<=Math.max(a,b)+1e-6)o.push(i)}return o};
const level_=(a,b)=>a[1]===b[1]?'h':'v',inside=(q,fine)=>[fine(q[0]),Math.min(15,Math.max(0,fine(q[1])))];
/* without points that repeat, or that stand in the middle of a line */
function trim(p){const o=[];for(const q of p){if(o.length&&String(o.at(-1))===String(q))continue;while(o.length>1&&level_(o.at(-2),o.at(-1))===level_(o.at(-1),q)&&(o.at(-2)[0]===q[0]||o.at(-2)[1]===q[1]))o.pop();if(!o.length||String(o.at(-1))!==String(q))o.push(q)}return o}
/* the path as far as a new point: straight if it can be, otherwise with one turn */
function penTo(q,fine){const v=now(),p=pen.pts,a=p.at(-1),z=p[0];let end=p.length>2&&Math.hypot(q[0]-z[0],q[1]-z[1])<.6?z:null,b=end;const close=!!end;if(!end&&pen.ring){const l=nearLine(v,q,.55,fine,pen.ring);if(l&&String(l.p)!==String(z))end=b=l.p}
  b??=inside(q,fine);const o=p.slice();if(a[0]!==b[0]&&a[1]!==b[1]){const before=p.length>1?level_(p.at(-2),a):pen.ring&&linesAt(v,pen.ring,a).length===1?(flat(T[S.n],v,linesAt(v,pen.ring,a)[0])?'h':'v'):Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?'v':'h';o.push(before==='h'?[a[0],b[1]]:[b[0],a[1]])}
  o.push(b);return{pts:trim(o),end:!!end,close}}
function penDraw(){const g=$('ov');if(!g)return;if(!pen){g.innerHTML='';return}if(pen.box){const[[a,b],[c,d]]=pen.box;g.innerHTML=`<rect class="mk box" x="${Math.min(a,c)}" y="${Math.min(b,d)}" width="${Math.abs(c-a)}" height="${Math.abs(d-b)}"/>`;return}
  const line=(p,c)=>p.length>1?thinLine('M'+p.map(q=>q.join(' ')).join('L'),c):'';g.innerHTML=(pen.see?line(pen.see,'see'):'')+line(pen.pts,'on')+pen.pts.map(p=>spot(...p,'on')).join('')+(pen.see?spot(...pen.see.at(-1)):'');fitMarks()}
const hint=s=>{const h=$('hint');if(h)h.textContent=s||TOOLS.find(t=>t[0]===S.tool)[3]},endPen=()=>{pen=null;hint();penDraw()};
/* one more point. Back on the letter, or on its own start, the path is finished. True when the pen is done */
function penAdd(q,fine){const{pts,end,close}=penTo(q,fine);if(close){const p=pts.slice(0,-1);if(p.length>2&&level_(p.at(-1),p[0])===level_(p[0],p[1]))p.shift();endPen();if(!newShape(p))toast('הקו הזה לא סוגר צורה. אפשר לנסות שוב.');return true}
  if(end&&pts.length>1){const v=now(),ring=pen.ring,o=pts.slice(),both=(a,b)=>linesAt(v,ring,a).some(i=>linesAt(v,ring,b).includes(i));while(o.length>1&&both(o[0],o[1]))o.shift();while(o.length>1&&both(o.at(-1),o.at(-2)))o.pop();if(o.length<2){pen.pts=[pts.at(-1)];pen.see=null;return false}
    const st=T[S.n],side=(p,d)=>{const l=linesAt(v,ring,p);return l.find(i=>(flat(st,v,i)?'h':'v')!==d)??l[0]},a=side(o[0],level_(o[0],o[1])),b=side(o.at(-1),level_(o.at(-2),o.at(-1)));endPen();
    if(a===undefined||b===undefined||reshape((l,m)=>{if(!splice(l,o,a,b,m,v))return false;tidy(l)})===false){toast('הקו הזה לא יוצר צורה. אפשר לנסות שוב.');go();return true}S.sel=null;S.shp=-1;go();return true}
  pen.pts=pts;pen.see=null;return false}

/* ---- pressing and dragging on any of the letters on the screen ---- */
let D=null;
/* nothing is marked and no point shows */
const letGo=()=>{S.sel=null;S.shp=-1;S.on=false;go()};
/* a press on the letters stops the small animation. What is pressed must not be drawn again before the press ends, or the press is lost */
document.addEventListener('pointerdown',e=>{if(S.play&&!e.button&&e.target.closest('#cmpv .tc'))halt();else if(S.play&&!e.button&&e.target.closest('#boards,#textv')){if(e.target.closest('button'))stop();else halt()}},true);
document.addEventListener('pointerdown',e=>{if(e.button||pen||!S.on&&!S.sel&&S.shp<0||e.target.closest('.bd>svg,button,a,input,textarea,label,summary,.panel,[data-rz],#map,#help,#shade'))return;letGo()});
{const B=$('boards'),at=(m,e)=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[p.x,p.y]},fine=e=>e.altKey?half:Math.round,here=e=>{const s=B.querySelector('.bd.on>svg');return s?at(s.getScreenCTM().inverse(),e):null};
 const pick=c=>{goTo(c);S.t=Math.round(c.t*8)/8;S.b=S.t?snapB(S.t,c.b):0;S.want=[S.t,S.b]};
 B.addEventListener('pointerdown',e=>{const el=e.target.closest('.bd'),svg=e.target.closest('.bd>svg');if(!el||!svg||!('x'in el.dataset)||!M[S.n]||e.target.closest('button')||e.button)return;if(e.pointerType==='touch'&&!el.classList.contains('on'))return;stop();const touch=e.pointerType==='touch';
  if(!el.classList.contains('on')){pen=null;pick(list()[+el.dataset.x]);S.sel=null;S.shp=-1;if(S.tool!=='move'&&S.tool!=='round'){S.on=true;go()}}else pick(list()[+el.dataset.x]);
  const m=(svg.isConnected?svg:B.querySelector('.bd.on>svg')).getScreenCTM().inverse(),p=at(m,e),v=now();
  if(S.tool==='rect'){const a=inside(p,fine(e));pen={box:[a,a]};S.on=true;B.setPointerCapture(e.pointerId);e.preventDefault();penDraw();return}
  if(S.tool==='pen'){S.on=true;e.preventDefault();if(!pen){const l=nearLine(v,p,touch?1.2:.6,fine(e));pen={pts:[l?l.p:inside(p,fine(e))],ring:l?ringAt(T[S.n],l.i):null}}else if(penAdd(p,fine(e)))return;pen.from=p;B.setPointerCapture(e.pointerId);penDraw();return}
  const tol=(touch?20:9)*m.a;S.on=true;const h=hit(S.n,v,...p,tol);if(!h){letGo();return}S.sel=h;
  if(h){S.open.sel=1;D={m,p,v:base(),many:S.allW||!where().b&&kept(T[S.n],opt().L,K()).length>1,L:JSON.stringify(opt().L),j:JSON.stringify(M[S.n]),d:'0,0',r:h.t==='c'?radius(T[S.n],v,h.i):0};B.setPointerCapture(e.pointerId);e.preventDefault()}go()});
 B.addEventListener('pointermove',e=>{
  if(S.tool==='rect'&&pen?.box){const q=here(e);if(!q)return;pen.box[1]=inside(q,fine(e));const[a,b]=pen.box;hint(`${r1(Math.abs(b[0]-a[0]))} רוחב, ${r1(Math.abs(b[1]-a[1]))} גובה`);penDraw();return}
  if(S.tool==='pen'&&pen&&!pen.box){const q=here(e);if(!q)return;pen.see=penTo(q,fine(e)).pts;penDraw();return}
  if(!D)return;const st=T[S.n],s=S.sel,q=at(D.m,e),g=fine(e),v=D.v,to=(x,z)=>D.many?g(z-x):num(g(z)-x),still=(k)=>Math.abs(q[k]-D.p[k])<.3&&D.d==='0,0';let op,d;
  if(s.t==='p'){const dx=to(X(v,s.i),q[0]),dy=to(Y(v,s.i),q[1]);if(still(0)&&still(1))return;d=dx+','+dy;op=u=>movePoint(st,u,s.i,dx,dy)}
  else if(s.t==='s'){if(still(0)&&still(1))return;const c=boxOf(st,v,s.i),dx=to(c[0],c[0]+q[0]-D.p[0]),dy=to(c[1],c[1]+q[1]-D.p[1]),ids=ofShape(st,s.i);d=dx+','+dy;op=u=>mv(mv(u,ids,0,dx),ids,1,dy)}
  else if(s.t==='e'){if(slanted(st,v,s.i))return;const k=flat(st,v,s.i)?1:0,x=v[2*s.i+k],y=to(x,x+q[k]-D.p[k]);if(still(k))return;d=y+',0';op=u=>moveEdge(st,u,s.i,y)}
  else{const c=cornerOf(st,v,s.i),[a,u]=dirs(st,v,s.i),f=z=>Math.max(-(z[0]-c[0])*a[0]-(z[1]-c[1])*a[1],(z[0]-c[0])*u[0]+(z[1]-c[1])*u[1]),k=!D.r?1:!st.arc[s.i]&&R(st,v,s.i)<0?Math.SQRT2:2,r=Math.max(0,Math.min(roomFor(st,v,s.i),half(D.r+(f(q)-f(D.p))*k)));d=num(r-D.r)+',0';op=r}
  if(d===D.d)return;D.d=d;const o=opt();o.L=JSON.parse(D.L);if(d!=='0,0')s.t==='c'?level(st,o.L,K(),S.b,Rm(st,'',s.i),op,where()):change(st,o.L,K(),S.b,op,where());go()});
 /* what a press would take shows before it. At rest the letter stays clean, and only the cursor tells */
 B.addEventListener('pointermove',e=>{if(D||pen||e.buttons||e.pointerType==='touch'||S.place!=='letter'||S.play||!M[S.n])return;const s=B.querySelector('.bd.on>svg');if(!s||!s.contains(e.target)){hover(null);return}const m=s.getScreenCTM().inverse(),v=now();hover(S.tool==='pen'||S.tool==='rect'?null:hit(S.n,v,...at(m,e),9*m.a),v)});B.addEventListener('pointerleave',()=>{if(!D)hover(null)});
 const end=e=>{if(S.tool==='rect'&&pen?.box){const[a,b]=pen.box;endPen();if(e.type==='pointerup'&&a[0]!==b[0]&&a[1]!==b[1]){const x=[a[0],b[0]].sort((p,q)=>p-q),y=[a[1],b[1]].sort((p,q)=>p-q);newShape([[x[0],y[0]],[x[1],y[0]],[x[1],y[1]],[x[0],y[1]]])}else go();return}
  if(S.tool==='pen'&&pen?.from){const q=here(e),f=pen.from;pen.from=null;if(q&&e.type==='pointerup'&&Math.hypot(q[0]-f[0],q[1]-f[1])>.7&&!penAdd(q,fine(e)))penDraw();return}
  if(!D)return;const x=D;D=null;if(x.d!=='0,0'){remember('',S.n,x.j);mine(opt());save()}go();onDragEnd()};B.addEventListener('pointerup',end);B.addEventListener('pointercancel',end);
 B.addEventListener('click',e=>{const el=e.target.closest('.bd');if(!el||!('x'in el.dataset)||e.target.closest('button')||el.classList.contains('on'))return;stop();const c=list()[+el.dataset.x];goTo(c);S.on=S.tool!=='move';S.sel=null;S.shp=-1;pen=null;go()})}

/* ---- resizing and hiding the panels ---- */
{let r=null;const min={top:52,bot:130,side:236},of=k=>k==='side'?sideOf():S.ui[k],show=(k,on)=>{of(k)[0]=on?1:0;go()},fresh=()=>{if(S.place==='letter')boards();else if(S.place==='cmp'){table($('cmpv'));big()}};
 document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-rz]');if(!h)return;const k=h.dataset.rz;r={k,h,x:e.clientX,y:e.clientY,v:k==='side'&&phone()?$('panel').offsetHeight:k==='bot'?low():Math.min(of(k)[1],innerWidth)};h.setPointerCapture(e.pointerId);h.classList.add('on');e.preventDefault()});
 document.addEventListener('pointermove',e=>{if(!r)return;const{k}=r;if(k==='side'&&phone()){S.ui.sheet=Math.max(120,Math.min(innerHeight*.75,r.v-(e.clientY-r.y)));frame();fresh();return}
  const v=r.v+(k==='top'?e.clientY-r.y:k==='bot'?r.y-e.clientY:e.clientX-r.x),mx={top:170,bot:innerHeight*.8,side:S.place==='cmp'?wideCmp():560}[k];let h=Math.max(min[k],Math.min(mx,v));if(k==='side'&&S.place==='cmp'&&h>mx-250)h=mx;of(k)[1]=h;r.off=v<min[k]*.6;frame();fresh();if(k==='bot')drawer()});
 const end=()=>{if(!r)return;r.h.classList.remove('on');const{k,off}=r;r=null;if(off){of(k)[1]=Math.max(min[k],{top:76,bot:214,side:304}[k]);show(k,false);toast('הפאנל נסגר. פותחים אותו בכפתורים למעלה.')}else go()};document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
 document.addEventListener('dblclick',e=>{const h=e.target.closest('[data-rz]');if(h&&!(h.dataset.rz==='side'&&phone())){show(h.dataset.rz,false);toast('הפאנל נסגר. פותחים אותו בכפתורים למעלה.')}})}
const hideAll=()=>{const u=S.ui,d=sideOf(),bot=S.place==='letter'?u.bot:[0],any=u.top[0]||bot[0]||d[0];if(any){S.was=[u.top[0],u.bot[0],d[0]];u.top[0]=d[0]=0;if(S.place==='letter')u.bot[0]=0}else[u.top[0],u.bot[0],d[0]]=S.was||[1,1,1];go()};

/* ---- help ---- */
const HELP=`<h2>איך זה עובד</h2><ul><li><b>משקל</b> קובע כמה החלל רחב, ו<b>איזון</b> קובע איפה האמצע שלו. הקו הוורוד הוא קו האיזון, והוא תמיד באמצע החלל. 50 הוא שני גזעים שווים.</li><li><b>צירים:</b> דף נקי שמראה מה כל ציר עושה, על ח מ ם ס. מזיזים מחוון, או גוררים את הקו שלו על האות. H מסתיר את הקווים ו־G את הרשת, ואז רואים רק את האות. הדף לא משנה את הפונט.</li><li><b>השוואה:</b> בוחרים אותיות בפס שלמעלה, ותצוגה מוכנה: כל המצבים, אות מול אות, לפני ואחרי או הקצוות. לחיצה על מצב בטבלה מראה אותו גדול בצד, ולחיצה כפולה פותחת אותו לעריכה. לחיצה על כותרת מסתירה משקל או איזון. את הקו הכחול גוררים: עד הסוף לצד אחד רואים רק טבלה, ועד הסוף לצד השני רק אותיות גדולות. חצים עוברים בין מצבים, <kbd>רווח</kbd> מפעיל תנועה, ו־<kbd>Ctrl</kbd> או <kbd>⌘</kbd> עם גלגלת משנים גודל.</li><li><b>לפני ואחרי:</b> ״לשמור מצב״ שומר את כל האותיות כמו שהן. אחרי שעורכים, התצוגה הזו מסמנת בכחול כל מה שהשתנה.</li><li><b>עורכים כל אות שרואים.</b> לוחצים על קו, נקודה או פינה וגוררים. זה עובד באות אחת וגם בכל האפשרויות יחד.</li><li><b>משקל שנגעתם בו ננעל ונשאר בדיוק כך.</b> משקל שלא נגעתם בו מתמלא לבד בין הנעולים. המנעול משחרר אותו.</li><li><b>המידות הן אותה אות עצמה.</b> המחוון מזיז את אותן נקודות שגוררים ביד. אפשר גם להקליד מספר.</li><li><b>מידות משותפות:</b> טבלה אחת לכל האותיות. שינוי בה מזיז כל פינה שיושבת עליה. פינה עם מספר אחר היא חריג, והיא נשארת כמו שהיא.</li><li><b>1000</b> מתמלא לבד מתוך 900, עד שנוגעים בו.</li><li><b>עט:</b> מתחילים על קו באות וחוזרים אליו, וזה מוסיף או חותך. אפשר גם לצייר צורה סגורה חדשה.</li><li><b>מלבן:</b> גוררים מפינה לפינה. מה שמצויר בתוך הדיו הוא לבן, ומה שמצויר מחוץ לו הוא דיו.</li><li><b>הפונט הוא האפשרות הראשונה.</b> לכל משקל אפשר לקחת צורה מאפשרות אחרת, בכפתור ״לפונט״.</li><li><b>בפאנל שלמטה:</b> השורה הראשונה היא תמיד המצב עכשיו, בכל המשקלים, והיא זזה בזמן שעורכים. גוררים את הקו הכחול למעלה ורואים גם את שאר האיזונים. נקודה ליד משקל אומרת שהוא נעול, ולחיצה על מצב לוקחת את האות לשם. יש שם גם אות מול אות, לפני ואחרי, והאות בתוך מילה.</li><li><b>תנועה:</b> הכפתורים שליד הסליידרים מזיזים את האות הגדולה עצמה, כל ציר לבד או שניהם יחד.</li><li><b>עכבר:</b> גלגלת מעל סליידר או מספר היא קפיצה אחת, ועם Alt צעד קטן. על המפה היא מזיזה משקל ואיזון. אפשר גם לגרור מספר לצדדים. לחיצה כפולה על סליידר מחזירה אותו לברירת המחדל. <button class="lnk" data-turnw>הגלגלת הפוכה? להחליף כיוון</button></li><li><b>פאנלים:</b> גוררים קצה כדי לשנות גודל. לחיצה כפולה על הקצה סוגרת.</li></ul>
<p><kbd>V</kbd> הזזה, <kbd>C</kbd> עיגול, <kbd>P</kbd> עט, <kbd>M</kbd> מלבן, <kbd>F</kbd> להפוך עיגול, <kbd>Delete</kbd> מחיקה, <kbd>1</kbd> עד <kbd>9</kbd> משקל, <kbd>0</kbd> הוא 1000, חצים מזיזים את מה שמסומן, וכשלא מסומן כלום הם משנים משקל ואיזון, <kbd>Z</kbd> לחוץ מראה את האות לפני השינוי האחרון, <kbd>Alt</kbd> חצי קובייה, <kbd>G</kbd> רשת, <kbd>B</kbd> קו איזון, <kbd>H</kbd> קווי גובה, <kbd>N</kbd> מספרים, <kbd>רווח</kbd> אות נקייה, <kbd>Tab</kbd> מסתיר את כל הפאנלים, <kbd>Ctrl D</kbd> שכפול אפשרות, <kbd>Ctrl Z</kbd> ביטול, <kbd>Esc</kbd> עוצר את העט.</p>
<h2>גיבוי</h2><div class="btns"><button id="copyAll">להעתיק את כל האותיות כטקסט</button><button id="loadAll">לטעון מטקסט</button></div><div id="loadBox" hidden><textarea id="loadT" rows="4" aria-label="הטקסט שהועתק" placeholder="להדביק כאן את הטקסט שהועתק"></textarea><div class="btns"><button id="loadGo" class="main">לטעון</button></div></div><p id="copyS" role="status"></p>`;
const help=on=>{$('help').innerHTML=on?HELP:'';$('help').hidden=$('shade').hidden=!on},over=on=>{$('over').hidden=!on;$('allB').setAttribute('aria-expanded',on);$('allB').textContent=on?'לסגור':'כל האותיות';rail()};

/* ---- the buttons ---- */
document.addEventListener('click',async e=>{const q=s=>e.target.closest(s);let b;
  if(q('#shade')){help(false);return}if(q('#helpB')){help(true);return}if(q('[data-turnw]')){S.whl=!S.whl;keepUi();e.target.textContent='הכיוון הוחלף. להחזיר?';return}if(q('#allB')){over($('over').hidden);return}if(!$('over').hidden&&!q('#letters'))over(false);
  if(q('#copyAll')){try{await navigator.clipboard.writeText(allText());$('copyS').textContent='הועתק. אפשר להדביק ולשמור איפה שרוצים.'}catch{$('loadBox').hidden=false;$('loadT').value=allText();$('loadT').select();$('copyS').textContent='אי אפשר להעתיק לבד כאן. הטקסט מסומן, אפשר להעתיק אותו ביד.'}return}
  if(q('#loadAll')){$('loadBox').hidden=false;$('loadT').value='';$('loadT').focus();return}if(q('#loadGo')){const s=loadText($('loadT').value);if(s)$('copyS').textContent=s;else{help(false);toast('האותיות נטענו. אפשר לבטל עם החץ למעלה.')}return}
  if(q('#undo')){back(past,next);return}if(q('#redo')){back(next,past);return}
  if(b=q('[data-pn]')){const k=b.dataset.pn,p=k==='side'?sideOf():S.ui[k],on=p[0]?0:1;p[0]=on;if(on&&phone()&&k!=='top'&&S.place==='letter')S.ui[k==='bot'?'side':'bot'][0]=0;go();return}if(q('#lockB')){toggleLock();return}
  if(q('#freeB')){remember('');const l=opt().L,k=K();l[k]=l[k].filter(s=>Math.abs(s.b-S.b)>=.012);save();go();return}
  if(b=q('[data-lock]')){const c=list()[+b.dataset.lock];goTo(c);toggleLock(c.o,Math.round(1+8*c.t));return}
  if(b=q('[data-new]')){start(b.dataset.new);return}if(b=q('[data-act]')){ACT[b.dataset.act]();return}
  if(b=q('[data-shp]')){const s=+b.dataset.shp;S.shp=S.shp===s?-1:s;S.sel=S.shp<0?null:{t:'s',i:s};S.on=true;S.tool='move';go();return}
  if(b=q('[data-sees]')){ACT.seeS(+b.dataset.sees);return}if(b=q('[data-flips]')){ACT.flipS(+b.dataset.flips);return}if(b=q('[data-drops]')){ACT.dropS(+b.dataset.drops);return}
  if(b=q('[data-wide]')){const[s,d]=b.dataset.wide.split(',');ACT.wide(s,+d);return}if(q('[data-dropl]')){ACT.dropL();return}if(b=q('[data-exc]')){const[n,i]=b.dataset.exc.split(',');stop();S.n=n;S.o='font';S.shp=-1;pen=null;S.tool='move';S.on=!!i;S.sel=i?{t:'c',i:+i}:null;S.open.sel=1;go();return}if(q('[data-skoff]')){remember('');delete M[S.n].sk;save();go();return}
  if(b=q('[data-take]')){take(b.dataset.take,K());return}if(b=q('[data-takeall]')){take(b.dataset.takeall);return}if(q('[data-dup]')){dup();return}if(q('[data-drop]')){drop();return}
  if(b=q('[data-go]')){leaveCmp();S.on=false;S.sel=null;S.shp=-1;S.place=b.dataset.go;if(S.place==='text'){S.open.txt??=1;S.open.look??=1}if(S.place==='cmp')enterCmp();else go();return}
  if(b=q('[data-cell]')){if(b.closest('#tb'))goCell(b.dataset.cell);else if(twice(e))openCmp(b.dataset.cell);else pickCell(b.dataset.cell);return}if(b=q('[data-with]')){joins(b.dataset.with);return}if(b=q('[data-hide]')){hideOne(b.dataset.hide);return}if(b=q('[data-big]')){if(twice(e))openCmp(b.dataset.big);return}if(b=q('[data-edit]')){openCmp(b.dataset.edit);return}if(q('[data-alln]')){allLetters();return}
  if(b=q('[data-view]')){naming=false;setView(b.dataset.view);return}if(q('[data-namev]')){naming=true;sub();$('viewN').focus();return}if(q('[data-savev]')){naming=false;saveView($('viewN').value);return}if(b=q('[data-dropv],[data-dropst]')){if(b.classList.contains('sure')){if('dropv'in b.dataset)dropView(S.cmp.own);else dropState(S.cmp.ref)}else{b.classList.add('sure');b.textContent='למחוק? לחיצה נוספת';setTimeout(()=>{if(b.isConnected)sub()},3000)}return}
  if(q('[data-saves]')){keepState();return}if(q('[data-ln]')){S.cmp.ln=!S.cmp.ln;go();return}if(q('[data-pic]')){copyPic();return}if(b=q('[data-film]')){film(b.dataset.film);return}if(b=q('[data-play]')){play(b.dataset.play);return}if(b=q('[data-ax]')){const[k,d]=b.dataset.ax.split(',');if(k==='t')stepT(+d,e.altKey);else stepB(+d,e.altKey);return}
  if(b=q('[data-an]')){const k=b.dataset.an;S.an[k]=k==='speed'?+b.dataset.v:b.dataset.v;if(k==='way'&&S.play==='film'){halt();film()}else go();return}
  if(b=q('[data-n]')){if(S.place==='cmp'){pickLetter(b.dataset.n);return}if(b.dataset.n===S.n&&S.place==='letter')return;S.n=b.dataset.n;S.o='font';S.sel=null;S.shp=-1;pen=null;S.on=false;S.place='letter';if(!M[S.n]&&S.view!=='one')S.view='one';if(!$('over').hidden)over(false);go();$('more').scrollTop=0;return}
  if(b=q('[data-set]')){let v=b.dataset.v;v=v==='true'?true:v==='false'?false:/^\d+$/.test(v)?+v:v;S[b.dataset.set]=v;if(b.dataset.set==='tool'){S.on=v!=='move';pen=null;if(v!=='move'){S.shp=-1;if(v!=='round'||S.sel?.t!=='c')S.sel=null}}if(b.dataset.set==='view')pen=null;go();return}
  if(b=q('[data-w]')){S.words=b.dataset.w;sig='';go();return}
  if(b=q('.sq button')){const m=handles().find(m=>m.id===b.closest('.m').dataset.m);if(m)nudge(m,+b.dataset.st,e.altKey?.5:m.s);return}
  if(b=q('[data-opt]')){S.o=b.dataset.opt;S.sel=null;go();return}
  if(b=q('[data-t]')){stop();S.t=+b.dataset.t;if('keep'in b.dataset)S.b=snapB(S.t,keepB(S.t));else{S.b=+b.dataset.b;S.want=[S.t,S.b]}go();return}
});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k){S.open[k]=e.target.open?1:0;keepUi()}},true);
$('wt').addEventListener('input',e=>setT((e.target.value-100)/800));$('bl').addEventListener('input',e=>setP(1-e.target.value/100));
const number=t=>{const x=parseFloat(String(t).replace(',','.'));return isFinite(x)?x:null};
document.addEventListener('input',e=>{const t=e.target,letters=s=>[...s].filter(c=>ABC.includes(c)||c===' ').join('');
  if(t.id==='olI'){S.ol=+t.value;pushSet('outline');go()}else if(t.id==='sizeI'){S.size=+t.value;go(true);keepUi()}else if(t.id==='gapI'){S.sp=+t.value;go(true);keepUi()}else if(t.id==='wordsI'){S.words=letters(t.value);go(true);keepUi()}else if(t.id==='wordL'){S.words=letters(t.value);drawer();keepUi()}else if(t.id==='skO'){S.skOp=+t.value;boards();keepUi()}
  else if(t.id==='zoomI')zoom(+t.value);else if(t.id==='nameI'){remember('name');opt().n=t.value.slice(0,24)||'בלי שם';save();boards();drawer();axes()}else if(t.closest('.m')&&t.type==='range'){const m=handles().find(m=>m.id===t.closest('.m').dataset.m);if(m)step(m,+t.value)}});
/* a typed number counts when it is finished: Enter, or leaving the field */
document.addEventListener('change',e=>{const t=e.target;if(t.id==='kindI'){setKind(t.value);return}if(t.id==='numS'||t.id==='numD'){S.cmp.num=t.value;go();return}if(t.id==='refD'){S.cmp.ref=t.value;go();return}if(t.id==='refS'){toChange(true,t.value);go();return}if(t.id==='skF'){if(t.files[0])addSketch(t.files[0]);return}if(!t.matches('.num'))return;const x=number(t.value);
  if(t.id==='wtv'){if(x!==null)typeT(x);else axes()}else if(t.id==='blv'){if(x!==null)typeB(x);else axes()}else if(t.dataset.sk){if(x!==null)setSk({[t.dataset.sk]:t.dataset.sk==='s'?Math.max(.1,Math.min(5,x/100)):Math.max(-30,Math.min(30,x))})}
  else{const m=handles().find(m=>m.id===t.closest('.m')?.dataset.m);if(m&&x!==null)step(m,m.s<.5?Math.round(4*x)/4:half(x));if(m)t.value=r1(m.get(now()))}});
document.addEventListener('focusin',e=>{if(e.target.matches?.('.num'))e.target.select()});
{const m=$('map');let d=false;const at=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.getScreenCTM().inverse()),t=Math.round(toT((136-q.y)/98)*8)/8;stop();S.t=t;S.b=t?snapB(t,to01((1-(q.x-132)/(Math.min(1,t)*104))/2)):0;S.want=[S.t,S.b];go()};m.addEventListener('pointerdown',e=>{d=true;m.setPointerCapture(e.pointerId);at(e)});m.addEventListener('pointermove',e=>d&&at(e));for(const k of['pointerup','pointercancel'])m.addEventListener(k,()=>d=false)}

/* ---- the keyboard ---- */
/* the numbers are weights. The arrows move on the axes when nothing is marked: to the right is heavier, up is a larger balance */
const arrow=e=>[{ArrowLeft:-1,ArrowRight:1}[e.key]||0,{ArrowUp:-1,ArrowDown:1}[e.key]||0];
function axisKey(e,a){if(/^[0-9]$/.test(e.key)){setT(((+e.key||10)-1)/8);return}const[dx,dy]=arrow(e);if(!dx&&!dy||a?.type==='range')return;e.preventDefault();if(dx)stepT(dx,e.altKey);else stepB(-dy,e.altKey)}
addEventListener('keydown',e=>{const a=document.activeElement,typing=/INPUT|TEXTAREA/.test(a?.tagName||'')&&a.type!=='range',cmd=e.ctrlKey||e.metaKey;if(typing){if(e.key==='Enter'&&a.matches('.num'))a.blur();if(a.id==='viewN'&&(e.key==='Enter'||e.key==='Escape')){naming=false;if(e.key==='Enter')saveView(a.value);else{a.blur();sub()}}return}if(a?.tagName==='SELECT')return;
  if(cmd&&e.code==='KeyZ'){back(...(e.shiftKey?[next,past]:[past,next]));e.preventDefault();return}if(cmd&&e.code==='KeyY'){back(next,past);e.preventDefault();return}if(cmd&&e.code==='KeyD'&&S.place==='letter'&&M[S.n]){dup();e.preventDefault();return}if(cmd)return;
  if(e.key==='Escape'){if(S.play)halt();else if(!$('help').hidden)help(false);else if(!$('over').hidden)over(false);else if(pen)endPen();else{if(S.sel||S.shp<0)S.tool='move';letGo()}return}
  if(e.key==='Tab'&&S.place!=='axes'&&(!a||a===document.body)){hideAll();e.preventDefault();return}
  if(S.place==='axes'){axKey(e,a);return}
  const ln=LINES.find(l=>e.code==='Key'+l[2]);if(ln&&S.place!=='text'){S[ln[0]]=!S[ln[0]];go();return}
  if(S.place==='cmp'){if(e.code==='Space'&&!(a?.tagName==='BUTTON'&&a.matches(':focus-visible'))){e.preventDefault();if(!e.repeat)film();return}const[dx,dy]=arrow(e);if(S.cmp.v==='vs'||!dx&&!dy)axisKey(e,a);else if(a?.type!=='range'){e.preventDefault();cellArrow(dx,dy)}return}
  if(S.place==='text'){axisKey(e,a);return}if(S.place!=='letter'||!M[S.n])return;
  if(e.code==='KeyZ'){if(!e.repeat&&!D)peekOn();return}
  if(e.code==='Space'&&!(a?.tagName==='BUTTON'&&a.matches(':focus-visible'))&&a?.tagName!=='SUMMARY'){e.preventDefault();if(!S.clean){S.clean=true;boards()}return}
  const t={KeyV:'move',KeyC:'round',KeyP:'pen',KeyM:'rect'}[e.code];if(t){S.tool=t;S.on=t!=='move';pen=null;if(t!=='move'){S.shp=-1;if(t!=='round'||S.sel?.t!=='c')S.sel=null}go();return}
  if(e.code==='KeyF'&&S.sel?.t==='c'){ACT.turn();return}if((e.key==='Delete'||e.key==='Backspace')&&S.sel){ACT.del();e.preventDefault();return}
  if(!S.sel||/^[0-9]$/.test(e.key)){axisKey(e,a);return}
  const[dx,dy]=arrow(e);if(!dx&&!dy||a?.type==='range')return;e.preventDefault();const st=T[S.n],s=S.sel,u=e.altKey?.5:1;
  if(s.t==='p')edit(v=>movePoint(st,v,s.i,dx*u,dy*u),'arrows');else if(s.t==='s'){const p=ofShape(st,s.i);edit(v=>mv(mv(v,p,0,dx*u),p,1,dy*u),'arrows')}else if(s.t==='e'){if(slanted(st,now(),s.i))return;const k=flat(st,now(),s.i)?1:0,d=(k?dy:dx)*u;if(d)edit(v=>moveEdge(st,v,s.i,d),'arrows')}else nudge(marked()[0],dx||-dy)});
addEventListener('keyup',e=>{if(e.code==='KeyZ')peekOff();if(e.code==='Space'&&S.clean){S.clean=false;boards()}});addEventListener('blur',()=>{peekOff();if(S.clean){S.clean=false;boards()}});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))go()},60)});
go();document.querySelector('.lt.on')?.scrollIntoView({block:'nearest',inline:'center'});
