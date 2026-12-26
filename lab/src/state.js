/* ---- what the lab holds: the letters, the place on the axes, undo and saving ---- */
const $=i=>document.getElementById(i),r1=v=>+(+v).toFixed(2),copy=o=>JSON.parse(JSON.stringify(o)),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ABC='אבגדהוזחטיכךלמםנןסעפףצץקרשת',FAM={'ש':14,'ת':12,'ט':11,'ב':11,'ה':11,'פ':11,'ק':11,'ע':11,'צ':10,'ף':10,'ץ':10,'ל':9,'ך':9,'ז':6,'י':3,'ן':3};
/* M holds the letters, T how the points of each one are joined */
let M=copy(DATA);const T={},tie=n=>{if(!M[n]){delete T[n];return}T[n]=bare(M[n]);T[n].least=i=>leastOf(n,i);if(M[n].kd?.some(q=>q[0]==='heel'))T[n].follow=(a,b,k)=>follow(n,a,b,k)};
const S={place:'letter',n:'מ',o:'font',t:.75,b:0,want:[.75,0],view:'one',tool:'move',on:false,sel:null,shp:-1,allW:false,oneB:false,by:'w',tab:'all',grid:true,bal:true,guides:false,nums:true,cmp:null,ghost:0,ol:.1,sk:0,skOp:.5,words:'סוחר נחמד מוכר מנגו אדום',size:96,sp:1,play:null,ax:{n:'מ',k:7,p:.5,W:11,d:0,R:2},an:{way:'all',speed:1},ui:{top:[1,76],bot:[1,214],side:[1,304]},open:{meas:1,sel:1}};
const UIKEY='hf-lab4-ui',phone=()=>innerWidth<=760;
try{const u=JSON.parse(localStorage.getItem(UIKEY)||'null');if(u)for(const k of['n','view','by','tab','grid','bal','guides','nums','cmp','ghost','ol','sk','skOp','words','size','sp','an','ui','open','whl','views','viewsAt','ax'])if(k in u)S[k]=u[k];else;else if(phone()){S.ui.bot[0]=0;S.ui.top[1]=60}}catch{}
const keepUi=()=>{try{localStorage.setItem(UIKEY,JSON.stringify(S))}catch{}};
const K=()=>Math.round(1+8*S.t),opts=(n=S.n)=>M[n]?.o||[],opt=(i=S.o,n=S.n)=>opts(n).find(o=>o.i===i)||opts(n)[0];
const val=(n,o,t,b)=>shape(T[n],o.L,t,b),now=()=>val(S.n,opt(),S.t,S.b);

/* moving on the axes: whole cubes in the weight, half cubes in the balance, and the white stays centred where it is */
const keepB=t=>{const[u,b]=[Math.min(1,S.want[0]),S.want[1]];t=Math.min(1,t);return t===0?0:b===0||b===1?b:to01((1-u*(1-2*b)/t)/2)},bAt=k=>snapB((k-1)/8,keepB((k-1)/8));
/* the marked line stays marked from weight to weight, its points do not */
const rest=()=>{if(S.tool==='move')S.on=false};
const setT=v=>{stop();rest();S.t=Math.round(toT(v)*8)/8;S.b=snapB(S.t,keepB(S.t));go()},setB=v=>{stop();rest();S.b=snapB(S.t,to01(v));S.want=[S.t,S.b];go()};
/* a place between the steps, only by typing a number. An edit goes back to the nearest step */
const typeT=v=>{stop();rest();S.t=toT((v-100)/800);S.b=keepB(S.t);go()},typeB=v=>{stop();rest();S.want=[1,to01(v/100)];S.b=keepB(S.t);go()},onStep=()=>{const t=Math.round(S.t*8)/8;if(t!==S.t||S.oneB){S.t=t;S.b=snapB(t,S.b)}};
const balances=t=>t?[...new Set([0,.17,.33,.5,.67,.83,1].map(b=>snapB(t,b)))]:[0];

/* undo */
const past=[],next=[];let lastKey='',lastAt=0,hold=false;
const remember=(key,n=S.n,j)=>{const at=Date.now();if(key&&key===lastKey&&(hold||at-lastAt<900)){lastAt=at;return}lastKey=key;lastAt=at;past.push({n,j:j||JSON.stringify(n==='*'?{M,MT}:M[n]??null)});if(past.length>200)past.shift();next.length=0};
function back(from,to){const x=from.pop();if(!x)return;stop();to.push({n:x.n,j:JSON.stringify(x.n==='*'?{M,MT}:M[x.n]??null)});lastKey='';S.sel=null;S.shp=-1;pen=null;
  if(x.n==='*'){const o=JSON.parse(x.j),all=new Set([...Object.keys(M),...Object.keys(o.M)]);M=o.M;MT=o.MT;pushSet('measures');for(const n of all){tie(n);save(n)}}else{const l=JSON.parse(x.j);if(l)M[x.n]=l;else delete M[x.n];tie(x.n);S.n=x.n;save(x.n)}
  if(!opts().some(o=>o.i===S.o))S.o='font';go()}

const outline=l=>l.w+JSON.stringify(l.sh.map(rs=>rs.map(r=>r.map(q=>q.length>2?q[2]:'')))),SEED=Object.fromEntries(Object.values(DATA).map(l=>[outline(l),l]));
/* a letter from outside (the cloud, a pasted text) is taken in only when it holds together */
function sound(l){try{
  if(!l||!(l.w>0&&l.w<=60)||!Array.isArray(l.o)||!l.o.length)return null;const n=x=>{if(typeof x!=='number'||!isFinite(x))throw 0;return x},s=x=>String(x??'').slice(0,40);
  const o={w:n(l.w),sh:l.sh.map(rs=>rs.map(r=>r.map(q=>q.map(n)))),q:l.sh.map((_,i)=>l.q?.[i]?1:0)},N=mkST(o.w,o.sh).N;
  o.o=l.o.map((p,j)=>{const L={};for(let k=1;k<=10;k++)if(p.L[k]){L[k]=p.L[k].map(st=>{if(st.v.length!==3*N)throw 0;return{b:to01(n(st.b)),v:st.v.map(n)}});if(!L[k].length)throw 0}if(!Object.keys(L).length)throw 0;
    const r={i:j?s(p.i).replace(/[^\w-]/g,'')||'u'+j:'font',n:s(p.n)||'בלי שם',L};if(p.from)r.from=s(p.from);if(p.fr)r.fr=Object.fromEntries(Object.entries(p.fr).filter(([k])=>/^([1-9]|10)$/.test(k)).map(([k,v])=>[k,s(v)]));return r});
  if(MEAS_OF[l.ms]&&Array.isArray(l.ix)){o.ms=l.ms;o.ix=l.ix.map(n)}
  // a letter that was saved before it had kinds and names gets those of the same outline
  const seed=SEED[outline(o)]||{},at=p=>p.every(i=>Number.isInteger(i)&&i>=0&&i<N);o.kd=(Array.isArray(l.kd)?l.kd:seed.kd||[]).filter(q=>[...ROWS,HEEL].some(r=>r[0]===q[0])&&q.length>1&&at(q.slice(1))).map(q=>q.slice());
  const e=l.e10??seed.e10;if(Array.isArray(e)&&at(e.slice(0,2))&&(e.length===1||e.length===2||e.length===3&&e[2]===0))o.e10=e.slice();
  const nm=l.nm??seed.nm;if(Array.isArray(nm)&&nm.length===o.sh.length)o.nm=nm.map(s);
  if(l.sk)o.sk={x:+l.sk.x||0,y:+l.sk.y||0,s:l.sk.s>0?+l.sk.s:1,...(/^[\w-]{8,64}$/.test(l.sk.img||'')?{img:l.sk.img,a:l.sk.a>0?+l.sk.a:.7}:{})};
  return o}catch{return null}}

/* saving: in this browser at once, and in the lab's own database, one document per letter. The latest change to a letter wins */
const KEY='hf-lab4-',AT={},wait={},busy={},idx=n=>'l'+ABC.indexOf(n);let db=null,assets=null,pen=null;
const say=s=>$('saved').textContent=s;
function save(n=S.n){AT[n]=Date.now();try{localStorage.setItem(KEY+idx(n),JSON.stringify({at:AT[n],l:M[n]??null}))}catch{}say(db?'שומר…':'נשמר במכשיר');later(n,500)}
const later=(n,ms)=>{if(!db)return;clearTimeout(wait[n]);wait[n]=setTimeout(()=>push(n),ms)};
async function push(n,tries=0){if(busy[n]){later(n,400);return}busy[n]=1;const at=AT[n];
  try{await db.doc('font/'+idx(n)).set(M[n]?{at,n,j:JSON.stringify(M[n])}:{at,n,del:true});if(AT[n]===at)say('נשמר')}
  catch{say('נשמר רק במכשיר, עוד לא בענן');clearTimeout(wait[n]);wait[n]=setTimeout(()=>push(n,tries+1),Math.min(60,4*2**tries)*1000)}busy[n]=0}
for(const n of ABC)try{const s=JSON.parse(localStorage.getItem(KEY+idx(n))||'null');if(s&&(s.l===null||sound(s.l))){if(s.l)M[n]=sound(s.l);else delete M[n];AT[n]=s.at}}catch{}
for(const n of ABC)tie(n);if(!ABC.includes(S.n))S.n='מ';
slit10=()=>MT.slit[9];
/* the outline and the table of measures are shared by all the letters */
const SET={outline:{at:0,get:()=>({v:S.ol,off:false}),put:d=>{S.ol=d.off?0:Math.min(.5,Math.max(0,+d.v||0))}},measures:{at:0,get:()=>({v:MT}),put:putTable}},setW={};
try{const s=JSON.parse(localStorage.getItem(KEY+'measures')||'null');if(s?.at){putTable(s);SET.measures.at=s.at}}catch{}
function pushSet(k){SET[k].at=Date.now();if(k==='measures')try{localStorage.setItem(KEY+k,JSON.stringify({at:SET[k].at,v:MT}))}catch{}if(!db)return;clearTimeout(setW[k]);setW[k]=setTimeout(()=>db.doc('settings/'+k).set({...SET[k].get(),at:SET[k].at}).catch(()=>{}),500)}
(async()=>{try{assets=await window.claude?.use?.('assets')||null}catch{}})();
/* what the cloud sends waits while something is being dragged */
let late=null,first=true;
function arrive(s){if(D){late=s;return}let c=false;const seen={};
  for(const d of s.docs){const n=ABC[+d.id.slice(1)],x=d.data();if(!n||!x)continue;seen[n]=x.at;if(!(x.at>(AT[n]||0)))continue;let l=null;if(!x.del){try{l=sound(JSON.parse(x.j))}catch{}if(!l)continue}
    if(l)M[n]=l;else delete M[n];tie(n);AT[n]=x.at;if(n===S.n){S.sel=null;S.shp=-1;pen=null;if(!opts().some(o=>o.i===S.o))S.o='font'}c=true}
  if(first){first=false;say('נשמר');for(const n in AT)if(AT[n]>(seen[n]||0))later(n,300)}if(c)go()}
const onDragEnd=()=>{if(late){const s=late;late=null;arrive(s)}};
(async()=>{try{db=await window.claude?.use?.('db')||null;if(!db)return;db.collection('font').onSnapshot(arrive,()=>say('נשמר במכשיר'));db.collection('states').onSnapshot(arriveS,()=>{});
  let one=true;db.collection('settings').onSnapshot(s=>{let c=false;if(one){one=false;for(const k of['measures','views'])if(SET[k].at>(s.docs.find(d=>d.id===k)?.data()?.at||0)){const at=SET[k].at;pushSet(k);SET[k].at=at}}for(const d of s.docs){const o=SET[d.id],x=d.data();if(o&&x&&x.at>o.at){o.at=x.at;o.put(x);c=true}}if(c)go()},()=>{})}catch{}})();
