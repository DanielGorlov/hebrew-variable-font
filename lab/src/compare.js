/* ---- comparing (spec, chapter 10): one table, large and clean, and beside it the state that is marked, large. Only to look at: a press marks, a double press opens the letter where it is edited ---- */
const CMPB=[100,75,50,25,0],
/* the views that are ready. 'vs' is live: all the weights at the marked balance, and all the balances at the marked weight. 'ba' has two rows for each one, before and now */
VIEW=[['all','כל המצבים'],['vs','אות מול אות'],['ba','לפני ואחרי'],['ends','הקצוות']],PRESET={all:[WTS,CMPB],vs:[WTS,CMPB],ba:[WTS,[75,25]],ends:[[10,9,7,1],[100,50,0]]},
/* the one number that stands under each letter */
NUMS=[['','בלי'],['stems','גזעים וחלל'],['up','פינה ליד הגג'],['heel','פינה ליד הרגל'],['lo','פינה למטה'],['sh','כתף'],['big','עיגול גדול'],['leg','עיגול מעל כף רגל'],['slit','רוחב חריץ']];
const drawn=()=>[...ABC].filter(n=>M[n]);
const soundCmp=c=>{const pick=(l,from,d)=>{const o=Array.isArray(l)?from.filter(x=>l.includes(x)):[];return o.length?o:d},old=!c?.v,z=+c?.z;
  return{n:pick(c?.n,[...ABC],['ח','מ']),k:old?WTS:pick(c.k,WTS,WTS),b:old?CMPB:pick(c.b,CMPB,CMPB),v:VIEW.some(q=>q[0]===c?.v)?c.v:c?.way&&c.way!=='table'?'vs':'all',own:String(c?.own||''),num:NUMS.some(q=>q[0]===c?.num)?c.num:'stems',ln:!!c?.ln,z:z>=.4&&z<=2.5?z:1,ref:String(c?.ref||''),m:ABC.includes(c?.m)?c.m:''}};
S.cmp=soundCmp(S.cmp);
/* views he saved by name. They go with him from one computer to another */
const soundViews=l=>(Array.isArray(l)?l:[]).filter(v=>v?.id&&v.c).slice(0,40).map(v=>({id:String(v.id).slice(0,20),name:String(v.name||'').slice(0,30)||'בלי שם',c:soundCmp(v.c)}));
S.views=soundViews(S.views);SET.views={at:S.viewsAt||0,get:()=>({v:S.views}),put:d=>{S.views=soundViews(d.v)}};
const keepViews=()=>{pushSet('views');S.viewsAt=SET.views.at};
const kept3=['n','k','b','v','num','ln','z'];
function setView(v,ref){const o=S.views.find(x=>x.id===v);stop();if(o){Object.assign(S.cmp,copy(o.c),{own:v,ref:S.cmp.ref,m:''})}else{S.cmp.own='';S.cmp.v=v;[S.cmp.k,S.cmp.b]=copy(PRESET[v]);S.cmp.z=1}S.cmp.n=S.cmp.n.filter(n=>M[n]);if(!S.cmp.n.length)S.cmp.n=[M[S.n]?S.n:drawn()[0]];if(S.cmp.v==='ba')toChange(!o,ref);S.cy=[0,0];go()}
function saveView(name){const id='v'+Date.now().toString(36),c={};for(const k of kept3)c[k]=copy(S.cmp[k]);S.views.push({id,name:name.trim().slice(0,30)||'תצוגה '+(S.views.length+1),c:soundCmp(c)});S.cmp.own=id;keepViews();go()}
function dropView(id){S.views=S.views.filter(v=>v.id!==id);S.cmp.own='';keepViews();go();toast('התצוגה נמחקה.')}

/* ---- states that were kept, to compare with. One document for each, in the lab's own database, and a copy in this browser until it is there ---- */
const STATES={},SKEY=KEY+'states',wasOf=new Map();
const keepS=()=>{try{localStorage.setItem(SKEY,JSON.stringify(Object.values(STATES)))}catch{}};
try{for(const s of JSON.parse(localStorage.getItem(SKEY)||'[]'))if(s?.id&&s.j)STATES[s.id]=s}catch{}
const stateList=()=>Object.values(STATES).sort((a,b)=>b.at-a.at),clock=at=>new Date(at).toLocaleString('he-IL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}).replace(/\//g,'.');
const pushState=s=>{if(!db)return;db.doc('states/'+s.id).set({at:s.at,name:s.name,j:s.j}).then(()=>{delete s.p;keepS()}).catch(()=>{})};
function keepState(){const at=Date.now(),s={id:'s'+at.toString(36),at,name:clock(at),j:JSON.stringify(M),p:1};STATES[s.id]=s;S.cmp.ref=s.id;keepS();pushState(s);go();toast('המצב נשמר. משווים אליו ב״לפני ואחרי״.')}
function dropState(id){delete STATES[id];S.cmp.ref='';keepS();db?.doc('states/'+id).delete().catch(()=>{});if(S.cmp.v==='ba')toChange(true);go();toast('המצב השמור נמחק.')}
let one_=true;
function arriveS(s){const there=new Set;for(const d of s.docs){const x=d.data();if(!x?.j)continue;there.add(d.id);const was=STATES[d.id];if(!was||was.at!==x.at||was.name!==x.name||was.p)STATES[d.id]={id:d.id,at:+x.at||0,name:String(x.name||clock(x.at)).slice(0,60),j:String(x.j)}}
  if(!s.metadata?.fromCache)for(const id in STATES)if(!there.has(id)){if(STATES[id].p){if(one_)pushState(STATES[id])}else delete STATES[id]}one_=false;keepS();if(S.place==='cmp'&&S.cmp.v==='ba'&&!D)go()}
/* a letter as it was. 'last' is the state before the last change of each letter */
function refOf(n){const r=S.cmp.ref;if(r==='last')return before(n)||M[n];const s=STATES[r];if(!s)return null;const id=r+s.at+n;if(!wasOf.has(id)){let l=null;try{const o=JSON.parse(s.j)[n];l=o?sound(o):null}catch{}wasOf.set(id,l)}return wasOf.get(id)}
const lookOf=(n,t,b)=>{const v=val(n,opt('font',n),t,b);return paths(T[n],v).map((d,i)=>d&&(T[n].white[i]?'-':'+')+d).join('')};
/* where a letter differs from what it was, among the weights and balances of the table */
const DF=new Map();
function changes(n){const l=refOf(n);if(!l||!M[n])return new Set;const id=JSON.stringify([l.sh,l.o[0].L,M[n].sh,opt('font',n).L,l.q,M[n].q]);if(DF.has(id))return DF.get(id);const st=WTS.flatMap(k=>CMPB.map(b=>[k,b,(k-1)/8,snapB((k-1)/8,bFor(b/100,(k-1)/8))])),was=as(n,l,()=>st.map(q=>lookOf(n,q[2],q[3]))),r=new Set(st.filter((q,i)=>lookOf(n,q[2],q[3])!==was[i]).map(q=>q[0]+','+q[1]));if(DF.size>200)DF.clear();DF.set(id,r);return r}
const changed=()=>drawn().filter(n=>refOf(n)&&changes(n).size);
/* what to compare with, and then the letters, the balances and the state where something changed */
function toChange(rows,ref){const c=S.cmp,try_=r=>{c.ref=r;return changed().length};if(ref)c.ref=ref;else if(c.ref!=='last'&&!STATES[c.ref]||!changed().length){const all=[...stateList().map(s=>s.id),...past.length?['last']:[]],was=all.includes(c.ref)?c.ref:all[0]||'';if(!all.some(try_))c.ref=was}
  const l=changed();if(!l.length)return;const mine=c.n.filter(n=>l.includes(n));c.n=mine.length?mine:l.slice(0,3);c.m=c.n[0];const at=changes(c.m);if(rows){const bs=CMPB.filter(b=>[...at].some(q=>+q.split(',')[1]===b)),two=[75,25].filter(b=>bs.includes(b));c.b=two.length?two:bs.slice(0,2)}
  const best=[...at].map(q=>q.split(',').map(Number)).sort((p,q)=>(c.b.includes(q[1])-c.b.includes(p[1]))||Math.abs(p[0]-7)-Math.abs(q[0]-7)||p[1]-q[1])[0];stand(best[0],best[1]);
  // the number that shows what changed: the one he chose, if it did, or else the first that did
  const now_=val(c.m,opt('font',c.m),S.t,S.b),was=as(c.m,refOf(c.m),()=>{const v=val(c.m,opt('font',c.m),S.t,S.b);return NUMS.map(([r])=>numOf(c.m,v,r))}),moved=NUMS.filter(([r],i)=>r&&numOf(c.m,now_,r)!==was[i]).map(q=>q[0]);if(moved.length&&!moved.includes(c.num))c.num=moved[0]}

/* ---- the table ---- */
const stand=(k,b)=>{S.t=(k-1)/8;S.want=[1,b/100];S.b=S.t?snapB(S.t,bFor(b/100,S.t)):0};
/* a letter that was drawn at one weight only looks the same at all of them, and that is said beside it */
const only=(n,o)=>{const k=Object.keys(o.L);return k.length===1&&o.L[k[0]].length<2?+k[0]:0},optFor=(n,live)=>live&&n===S.n?opt():opt('font',n);
const numsFor=ns=>NUMS.filter(([r])=>!r||(r==='stems'?ns.some(n=>stemsOf(n,val(n,opt('font',n),.75,.5))):ns.some(n=>rowOf(n,r).length)));
/* a space that is closed at 1000 has no corners */
const shut=(n,v,i)=>{if(i===undefined)return false;const r=ringAt(T[n],i);let a=0;for(let j=0;j<r.n;j++){const q=r.o+j,p=T[n].p[q];a+=X(v,p)*Y(v,q)-X(v,q)*Y(v,p)}return Math.abs(a)<.02};
function numOf(n,v,r=S.cmp.num){const say=x=>String(+x.toFixed(2)).replace(/(\.\d)\d$/,(m,a)=>+m===+a?a:m);if(!r)return'';if(r==='stems'){const m=stemsOf(n,v);return m?m.slice(1).map(x=>+x.toFixed(1)).join(' | '):''}
  return[...new Set(rowOf(n,r).filter(m=>r==='slit'?m.get(v)>.01:!shut(n,v,m.i)).map(m=>say(m.get(v))))].join(' / ')}
const corner=ns=>S.place==='letter'?'<span></span>':`<button class="lnk corner" data-alln>${ns.length<drawn().length?'כל האותיות':'רק אות אחת'}</button>`;
const PAD=.25,TALL=15+2*PAD;
/* one letter of the table. k may stand between two weights. was takes the letter from the state that was kept */
function cell2({n,k,b,at,was,one},u,live,cls=''){const t=(k-1)/8,draw=()=>{const v=val(n,optFor(n,live),t,at??snapB(t,bFor(b/100,t))),w=T[n].w,f={mx:PAD,my:PAD,mb:PAD,fs:1.25};return`<svg width="${r1(u*(w+2*PAD))}" height="${r1(u*TALL)}" viewBox="${-PAD} ${-PAD} ${w+2*PAD} ${TALL}" aria-hidden="true">${ink(n,v)}${S.cmp.ln?lines(n,t,v,f,false,true,true):''}</svg><span class="nn"><bdi dir="ltr">${numOf(n,v)||'&nbsp;'}</bdi></span>`},l=was&&refOf(n);
  return`<button class="tc ${cls} ${one&&k!==one&&!(k===10&&T[n].end)?'dim':''}" data-cell="${n},${k},${b}${was?',was':''}" aria-label="${n}, משקל ${Math.round(100*k)}, איזון ${Math.round(b)}${was?', לפני':''}">${was?l?as(n,l,draw):'<span class="nn">לא הייתה</span>':draw()}</button>`}
const cmpNs=()=>drawn().filter(n=>S.cmp.n.includes(n));
/* how large a cube is: as wide as the columns let it be, not larger than what fits the height, but never small only because there are many rows. The rest scrolls */
function cube(el,cols,rows,wide,lab,parts=1){const W=el.clientWidth-(phone()?18:40)-lab,H=el.clientHeight-20-parts*(parts>1?62:34),w=(W/cols-13)/(wide+2*PAD),h=(H/rows-(S.cmp.num?37:16))/TALL,least=(phone()?58:46)/TALL;return Math.max(least,Math.min(w,Math.max(h,150/TALL)))*S.cmp.z}
let tableAt='',drawnAt=0,took=0;
function table(el,live,quick){const c=S.cmp,ns=cmpNs(),cross=c.v==='vs',ba=c.v==='ba';if(quick&&!cross){mark(el);return}
  // in motion a large table is drawn as often as there is time for, and the large letters never wait for it
  const began=performance.now();if(quick&&began-drawnAt<3*took)return;
  if(!ns.length){el.innerHTML='<p class="none">בוחרים אות בפס שלמעלה.</p>';return}
  if(ba&&!ns.some(n=>refOf(n))){tableAt='';el.innerHTML='<div class="none"><b>עוד אין מצב שמור להשוות אליו</b><p>שומרים את המצב של עכשיו, עורכים את האותיות, וחוזרים לכאן. כל מה שהשתנה יסומן.</p><button class="go" data-saves>לשמור את המצב של עכשיו</button></div>';return}
  const sig=JSON.stringify([c,el.id,el.clientWidth,el.clientHeight,S.ol,c.ln&&[S.grid,S.bal,S.guides],live&&[S.n,S.o],cross&&[S.t,S.b,S.want],ba&&[c.ref,ns.map(n=>refOf(n)?.o[0].L)],ns.map(n=>[M[n].w,M[n].q,optFor(n,live).L,M[n].kd])]);if(sig===tableAt&&el.querySelector('.tt')){mark(el);if(live)follow_(el);return}tableAt=sig;
  const wide=Math.max(...ns.map(n=>T[n].w)),lab=phone()?58:88,once=Object.fromEntries(ns.map(n=>[n,only(n,optFor(n,live))]));
  const name=(n,first,sub)=>`<div class="tl">${first?`<b>${n}</b>`:''}${sub}</div>`,cols=(u,k)=>`grid-template-columns:${lab}px repeat(${k},${Math.ceil(u*(wide+2*PAD))+12}px)`;
  if(cross){const p=100*balance(),bs=stopsB(),kt=1+8*S.t,u=cube(el,10,2*ns.length,wide,lab,2),near=k=>k===Math.round(kt),atB=b=>Math.abs(b-S.b)<.02;
    const part=(t,s,heads,row,i)=>`<h3>${t} <span>${s}</span></h3><div class="tt" style="${cols(u,10)}">${i?'<span></span>':corner(ns)}${heads.map(([x,on])=>`<span class="th ${on?'on':''}">${x}</span>`).join('')}${'<i></i>'.repeat(10-heads.length)}${ns.map(n=>{const r=row(n);return name(n,true,once[n]?`<span>רק ב-${once[n]}00</span>`:'')+r.map(x=>cell2({n,one:once[n],...x},u,live,x.now?'on':'')).join('')+'<i></i>'.repeat(Math.max(0,10-r.length))}).join('')}</div>`;
    el.innerHTML=part('כל המשקלים',`באיזון ${Math.round(p)}`,WTS.map(k=>[k+'00',near(k)]),n=>WTS.map(k=>({k,b:p,now:near(k)})))+part('כל האיזונים',`במשקל ${Math.round(100*kt)}`,bs.slice(0,10).map(b=>[Math.round(100*atOf(S.t,b)),atB(b)]),n=>(once[n]?[S.b]:bs.slice(0,10)).map(b=>({k:kt,b:100*atOf(S.t,b),at:b,now:atB(b)})),1);drawnAt=performance.now();took=drawnAt-began;return}
  const ks=WTS.filter(k=>c.k.includes(k)),bs=CMPB.filter(b=>c.b.includes(b)),rows=ns.flatMap(n=>(once[n]&&!ba?bs.slice(0,1):bs).flatMap((b,i)=>ba?[{n,b,was:1,first:!i},{n,b}]:[{n,b,first:!i}])),u=cube(el,ks.length,rows.length,wide,lab);
  const df=ba&&Object.fromEntries(ns.map(n=>[n,changes(n)])),hide=(a,x,t,on)=>`<button data-hide="${a},${x}" title="להסתיר את ${t}" ${on?'':'disabled'}>${t}</button>`;
  el.innerHTML=`<div class="tt ${ba?'ba':''}" style="${cols(u,ks.length)}">${corner(ns)}${ks.map(k=>`<span class="th" data-k="${k}">${hide('k',k,k+'00',ks.length>1)}</span>`).join('')}${rows.map(r=>name(r.n,r.first,ba?`<strong>${r.was?'לפני':'עכשיו'}</strong><span>איזון ${r.b}</span>`:once[r.n]?`<span>רק ב-${once[r.n]}00</span>`:hide('b',r.b,'איזון '+r.b,bs.length>1))+ks.map(k=>cell2({...r,k,one:once[r.n]},u,live,ba&&df[r.n].has(k+','+r.b)?'df':'')).join('')).join('')}</div>`;mark(el);if(live)follow_(el)}
/* under the letter that is edited, the table goes to where he is */
let went='';function follow_(el){const key=[S.n,S.t,S.b,S.tab].join(),e=el.querySelector('.tc.on,.tc.nr');if(key===went||!e)return;went=key;const r=e.getBoundingClientRect(),q=el.getBoundingClientRect(),top=el.querySelector('.th').offsetHeight;if(r.top<q.top+top||r.bottom>q.bottom)el.scrollTop+=r.top-q.top-top-Math.max(4,(q.height-top-r.height)/2)}
/* the frame around the state that is marked. When it stands between the states of the table, the nearest one has a light frame */
function mark(el){const kt=1+8*S.t,p=100*balance(),cs=[...el.querySelectorAll('.tc')],at=cs.map(e=>e.dataset.cell.split(',')),near=(x,l,far)=>{const o=l.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a,1e9);return Math.abs(o-x)<=far?o:null},k=near(kt,at.map(q=>+q[1]),.5),b=near(p,at.map(q=>+q[2]),12.5),exact=Math.abs(k-kt)<.01&&(Math.abs(b-p)<.6||k===1);
  if(S.cmp.v!=='vs')cs.forEach((e,i)=>{const[n,x,y,w]=at[i],me=k!==null&&+x===k&&(b!==null&&+y===b||S.cmp.v!=='ba'&&only(n,opt('font',n)))&&!w&&(S.cmp.v!=='ba'||n===(S.cmp.n.includes(S.cmp.m)?S.cmp.m:cmpNs()[0]))&&(S.place==='cmp'||n===S.n);e.classList.toggle('on',!!me&&exact);e.classList.toggle('nr',!!me&&!exact)});
  el.querySelectorAll('.th[data-k]').forEach(e=>e.classList.toggle('on',+e.dataset.k===Math.round(kt)))}

/* ---- the state that is marked, large, in the side panel ---- */
const bigLetter=(n,t,v,h,f)=>`<svg style="height:${h}px;width:${h*(T[n].w+2*f.mx)/(15+f.my+f.mb)}px" viewBox="${-f.mx} ${-f.my} ${T[n].w+2*f.mx} ${15+f.my+f.mb}" role="img" aria-label="${n}">${ink(n,v)}${lines(n,t,v,f,h>320,true)}</svg>`;
function big(quick){const el=$('big'),ns=cmpNs();if(!sideOf()[0])return;if(!quick)$('bigT').innerHTML=togs();const W=el.clientWidth-28,H=el.clientHeight-22;if(!ns.length){el.innerHTML='';return}if(S.cmp.v==='ba'&&ns.some(n=>refOf(n))){bigBA(el,W);return}
  const mb=S.nums?2.3:.7,f={mx:.7,my:.7,mb,fs:1.25},tall=15.7+mb,wide=Math.max(...ns.map(n=>T[n].w))+1.4,N=ns.length,cap=30,fit=c=>Math.min(H/Math.ceil(N/c)-cap-8,(W/c-8)*tall/wide);let c=1;for(let i=2;i<=N;i++)if(fit(i)>fit(c)+.5)c=i;const h=Math.max(70,fit(c)),room=Math.floor(W/c)-8;
  el.innerHTML=`<div class="bg" style="grid-template-columns:repeat(${c},${room<150?room+'px':'max-content'})">${ns.map(n=>{const o=opt('font',n),one=only(n,o);return`<figure><button class="bl" data-big="${n}" aria-label="${n}">${bigLetter(n,S.t,val(n,o,S.t,S.b),h,f)}</button><figcaption>${one&&room>=150?`<span>רק ב-${one}00</span>`:''}<button class="lnk" data-edit="${n}">${room<84?'לערוך':'לערוך את '+n}</button></figcaption></figure>`}).join('')}</div>`}
/* before and now, from close by: the place where the two differ in this state */
const DB_=10;function raster(n,v){const w=T[n].w,c=HC,W=(w+4)*DB_,H=19*DB_;c.canvas.width=W;c.canvas.height=H;c.setTransform(DB_,0,0,DB_,2*DB_,2*DB_);const ds=paths(T[n],v);for(const white of[0,1]){c.globalCompositeOperation=white?'destination-out':'source-over';ds.forEach((d,i)=>{if(d&&!!T[n].white[i]===!!white)c.fill(new Path2D(d),'evenodd')})}c.globalCompositeOperation='source-over';return{W,H,a:c.getImageData(0,0,W,H).data}}
function differ(p,q){if(p.W!==q.W)return null;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<p.H;y++)for(let x=0;x<p.W;x++){const i=4*(y*p.W+x)+3;if(Math.abs(p.a[i]-q.a[i])>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}return x1<0?null:[x0,y0,x1+1,y1+1].map(z=>z/DB_-2)}
function bigBA(el,W){const n=S.cmp.n.includes(S.cmp.m)?S.cmp.m:cmpNs().find(n=>refOf(n)),l=refOf(n);if(!l){el.innerHTML='';return}const v0=()=>val(n,opt('font',n),S.t,S.b),was=as(n,l,()=>({v:v0(),r:raster(n,v0()),x:numOf(n,v0())})),v=v0(),d=differ(was.r,raster(n,v)),half_=Math.min(420,(W-14)/2),x=numOf(n,v);
  const pair=(title,f)=>`${title?`<h4>${title}</h4>`:''}<div class="two">${as(n,l,()=>f(was.v,true))}${f(v,false)}</div>`,near=()=>{const[a,b,c,e]=d,s=Math.max(6,Math.min(17,Math.max(c-a,e-b)+3)),X0=(a+c)/2-s/2,Y0=(b+e)/2-s/2;return pair(`מקרוב: ${n}, ${Math.round(100+800*S.t)} באיזון ${Math.round(100*balance())}`,(v,old)=>{let g='';for(let i=Math.ceil(X0);i<=X0+s;i++)g+=`M${i} ${Y0}V${Y0+s}`;for(let j=Math.ceil(Y0);j<=Y0+s;j++)g+=`M${X0} ${j}H${X0+s}`;return`<figure><svg class="near" viewBox="${X0} ${Y0} ${s} ${s}" style="width:${half_}px;height:${half_}px">${ink(n,v)}<path d="${g}" stroke="#8d8d89" stroke-opacity=".45" stroke-width="${s/170}" fill="none"/></svg></figure>`})};
  const f={mx:.7,my:.7,mb:.7,fs:1.25},h=half_*16.4/(Math.max(T[n].w,l.w)+1.4);
  el.innerHTML=`<div class="bb">${d?near():`<p>${was.r.W!==raster(n,v).W?'הרוחב של האות השתנה.':'במצב הזה אין הבדל. מה שהשתנה מסומן בכחול בטבלה.'}</p>`}${pair('',(v,old)=>`<figure>${bigLetter(n,S.t,v,h,{...f,mb:.7})}<figcaption><b>${old?'לפני':'עכשיו'}</b>${(old?was.x:x)?` <bdi dir="ltr">${old?was.x:x}</bdi>`:''}</figcaption></figure>`)}<button class="lnk" data-edit="${n}">לערוך את ${n}</button></div>`}

/* the bar above the table */
let naming=false;
function cmpBar(){const c=S.cmp,ns=cmpNs(),on=c.own||c.v,l=numsFor(ns);
  const ref=c.v!=='ba'?'':`<label class="pk">להשוות אל <select id="refS">${stateList().map(s=>`<option value="${esc(s.id)}" ${c.ref===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}${past.length||c.ref==='last'?`<option value="last" ${c.ref==='last'?'selected':''}>לפני השינוי האחרון</option>`:''}${!stateList().length&&!past.length?'<option value="">עוד אין מצב שמור</option>':''}</select></label><button class="pk" data-saves>לשמור מצב</button>${STATES[c.ref]?'<button class="lnk" data-dropst>למחוק</button>':''}`;
  const gone=c.v==='vs'?'':[...WTS.filter(k=>!c.k.includes(k)).map(k=>['k',k,k+'00']),...CMPB.filter(b=>!c.b.includes(b)).map(b=>['b',b,'איזון '+b])].map(([a,x,t])=>`<button data-hide="${a},${x}">${t}</button>`).join('');
  return`<div class="seg" role="group" aria-label="תצוגות מוכנות">${[...VIEW,...S.views.map(v=>[v.id,esc(v.name)])].map(([k,n])=>`<button data-view="${k}" class="${on===k?'on':''}">${n}</button>`).join('')}</div>${c.own?'<button class="lnk" data-dropv>למחוק את התצוגה</button>':naming?`<input type="text" id="viewN" maxlength="30" placeholder="שם לתצוגה" aria-label="שם לתצוגה"><button class="pk" data-savev>לשמור</button>`:'<button class="lnk" data-namev>+ לשמור תצוגה שלי</button>'}<label class="pk">מספר <select id="numS">${l.map(([r,t])=>`<option value="${r}" ${c.num===r?'selected':''}>${t}</option>`).join('')}</select></label><button class="pk ${c.ln?'on':''}" data-ln aria-pressed="${c.ln}">קווים</button><label class="pk sz">גודל<input type="range" id="zoomI" min=".4" max="2.5" step=".1" value="${c.z}" aria-label="גודל האותיות"></label><button class="pk" data-pic>להעתיק תמונה</button>${gone||ref?`<div class="gone">${ref}${gone?`<span>להחזיר:</span>${gone}`:''}</div>`:''}${c.v==='vs'&&ns.length<2?'<div class="gone"><span>לוחצים על עוד אות בפס שלמעלה, והיא מצטרפת לכאן.</span></div>':''}`}
const zoom=z=>{S.cmp.z=Math.round(10*Math.min(2.5,Math.max(.4,z)))/10;if($('zoomI'))$('zoomI').value=S.cmp.z;table($('cmpv'));keepUi()};
const allLetters=()=>{const l=drawn();S.cmp.n=S.cmp.n.filter(n=>M[n]).length<l.length?l:[l.includes(S.cmp.m)?S.cmp.m:l.includes(S.n)?S.n:l[0]];go()};
function pickLetter(n){if(!M[n]){toast('האות הזו עוד לא עוצבה.');return}const l=S.cmp.n.filter(x=>M[x]);if(l.includes(n)&&l.length<2){toast('צריך לפחות אות אחת.');return}S.cmp.n=l.includes(n)?l.filter(x=>x!==n):[...l,n];if(!numsFor(S.cmp.n).some(q=>q[0]===S.cmp.num))S.cmp.num='stems';go()}
function hideOne(s){const[a,x]=s.split(','),l=S.cmp[a];if(l.includes(+x)&&l.length<2)return;S.cmp[a]=l.includes(+x)?l.filter(y=>y!==+x):[...l,+x];go()}
/* a press marks the state. A second one at the same place opens the letter there, and coming back finds the table as it was. The browser's own double press is not enough, because the first press may draw the table again */
let tap={at:-1e4,x:0,y:0};const twice=e=>{const now=performance.now(),r=now-tap.at<450&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8;tap={at:r?-1e4:now,x:e.clientX,y:e.clientY};return r};
function pickCell(s){const[n,k,b]=s.split(',');if(S.play)stop();S.cmp.m=n;stand(+k,+b);go()}
const leaveCmp=()=>{const el=$('cmpv');if(S.place==='cmp')S.cy=[el.scrollLeft,el.scrollTop]};
function openCmp(s){leaveCmp();const[n,k,b]=s.split(',');if(S.play)halt();if(n!==S.n){S.n=n;S.o='font'}S.sel=null;S.shp=-1;pen=null;S.on=false;S.tool='move';S.place='letter';if(k)stand(+k,+b);go()}
/* the arrows go from one state of the table to the next */
function cellArrow(dx,dy){const c=S.cmp,ks=WTS.filter(k=>c.k.includes(k)),bs=CMPB.filter(b=>c.b.includes(b)),kt=1+8*S.t,p=100*balance();let k=kt,b=p;
  if(dx)k=dx>0?ks.filter(x=>x>kt+.01).at(-1)??kt:ks.find(x=>x<kt-.01)??kt;if(dy)b=dy<0?bs.filter(x=>x>p+.6).at(-1)??p:bs.find(x=>x<p-.6)??p;if(S.play)stop();stand(k,b);go();$('cmpv').querySelector('.tc.on,.tc.nr')?.scrollIntoView({block:'nearest',inline:'nearest'})}

/* the table as a picture: into the clipboard, or if the browser does not let it, on the screen to be copied by hand */
function picture(){const el=$('cmpv'),box=el.getBoundingClientRect(),css=getComputedStyle(document.documentElement),X0=box.left-el.scrollLeft,Y0=box.top-el.scrollTop,parts=[...el.querySelectorAll('.tt,h3')],R=parts.map(e=>e.getBoundingClientRect()),m=20,x0=Math.min(...R.map(r=>r.left))-m,y0=Math.min(...R.map(r=>r.top))-m,W=Math.max(...R.map(r=>r.right))+m-x0,H=Math.max(...R.map(r=>r.bottom))+m-y0;let o='';
  for(const e of el.querySelectorAll('.tc.df')){const r=e.getBoundingClientRect();o+=`<rect x="${r.left-x0}" y="${r.top-y0}" width="${r.width}" height="${r.height}" rx="8" fill="#e7f0ff"/>`}
  for(const e of el.querySelectorAll('.tc svg')){const r=e.getBoundingClientRect(),dim=e.closest('.dim')?'opacity=".32"':'';o+=`<svg x="${r.left-x0}" y="${r.top-y0}" width="${r.width}" height="${r.height}" viewBox="${e.getAttribute('viewBox')}"><g ${dim}>${e.innerHTML}</g></svg>`}
  for(const e of el.querySelectorAll('.nn,.th,.tl>*,h3')){const t=e.textContent.trim(),r=e.getBoundingClientRect(),c=getComputedStyle(e),mid=e.matches('.nn,.th');if(t)o+=`<text x="${(mid?r.left+r.width/2:r.right)-x0}" y="${r.top+r.height/2+parseFloat(c.fontSize)*.35-y0}" font-size="${c.fontSize}" font-weight="${c.fontWeight}" fill="${c.color}" text-anchor="${mid?'middle':'end'}" direction="ltr">${esc(t)}</text>`}
  return{W,H,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Heebo,Arial,sans-serif"><rect width="100%" height="100%" fill="#fff"/>${o}</svg>`.replace(/var\((--[\w-]+)\)/g,(_,v)=>css.getPropertyValue(v).trim()||'#000').replace(/&nbsp;/g,' ')}}
async function pngOf({svg,W,H}){const im=new Image;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();const k=Math.min(2,8000/W,8000/H),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return new Promise(f=>c.toBlob(f,'image/png'))}
async function copyPic(){toast('מכין את התמונה…');const png=pngOf(picture());try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);toast('התמונה הועתקה. אפשר להדביק אותה בכל מקום.')}
  catch{const r=new FileReader;r.onload=()=>{$('help').innerHTML='<h2>התמונה של הטבלה</h2><p>לחיצה ימנית על התמונה, ואז העתקה או שמירה.</p><img alt="הטבלה כתמונה" style="width:100%;margin-top:12px">';$('help').querySelector('img').src=r.result;$('help').hidden=$('shade').hidden=false};r.readAsDataURL(await png)}}

/* the place he scrolled to waits for him when he comes back. With Ctrl or ⌘ the wheel changes the size of the letters, around the pointer */
{const el=$('cmpv');let z=1,at=-1e4;el.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const g=el.querySelector('.tt'),now=performance.now();if(!g)return;if(now-at>300)z=S.cmp.z;at=now;z=Math.min(2.5,Math.max(.4,z*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*(Math.abs(e.deltaY)<40?.01:.0016))));
  const a=g.getBoundingClientRect(),fx=(e.clientX-a.left)/a.width,fy=(e.clientY-a.top)/a.height;zoom(z);const c=el.querySelector('.tt').getBoundingClientRect();el.scrollLeft+=c.left+fx*c.width-e.clientX;el.scrollTop+=c.top+fy*c.height-e.clientY},{passive:false})}
/* before and after opens on what changed since he was here last */
let edits=0;const enterCmp=()=>{const e=Object.values(AT).join();if(S.cmp.v==='ba'&&(e!==edits||!S.cmp.n.some(n=>M[n]&&refOf(n)&&changes(n).size)))toChange(true);edits=e;go();const[x,y]=S.cy||[0,0],el=$('cmpv');el.scrollLeft=x;el.scrollTop=y};
