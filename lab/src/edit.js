/* ---- changing the letters ---- */
/* measures: handles on groups of points, nothing more. They are named by the points of the letter as it was first drawn, and ix says where those are now */
const mv=(v,ps,k,d)=>{v=v.slice();for(const i of ps)v[2*i+k]=num(v[2*i+k]+d);return v};
/* a point moves with the points that stand exactly on it: on the screen they are one */
const movePoint=(st,v,i,dx,dy)=>{const ps=new Set([i]);for(const way of[st.nx,st.p])for(let j=way[i];!ps.has(j)&&apart(v,i,j)<1e-6;j=way[j])ps.add(j);return mv(mv(v,ps,0,dx),ps,1,dy)};
/* even: the measure is one number for the whole weight. The stems are not: they change with the balance */
const Rm=(st,name,i,id='r'+i)=>({id,n:name,s:.5,even:1,i,get:v=>radius(st,v,i),set:(v,x)=>setR(st,v,i,x),lim:v=>[0,Math.min(8,roomFor(st,v,i))]});
const MEAS_OF={
  'מ':(st,I)=>{const x=(v,k)=>X(v,I(k)),y=(v,k)=>Y(v,I(k)),slit=v=>{v=v.slice();for(const k of[4,5])v[2*I(k)]=Math.min(v[2*I(k)],x(v,7));return setR(st,v,I(7),radius(st,v,I(7)))},go=(v,ks,a,d)=>slit(mv(v,ks.map(I),a,d));return[
    {id:'l',n:'גזע שמאל',s:1,use:[4,5,8,10,11,12],get:v=>x(v,12),set:(v,z)=>go(v,[4,5,10,11,12],0,z-x(v,12)),lim:v=>[1,x(v,8)-1]},
    {id:'r',n:'גזע ימין',s:1,use:[1,6,7,8,9,12],get:v=>x(v,1)-x(v,8),set:(v,z)=>go(v,[6,7,8,9],0,x(v,1)-z-x(v,8)),lim:v=>[1,x(v,1)-1-x(v,12)]},
    {id:'s',n:'רוחב החריץ',s:1,even:1,use:[4,5,7,8,12],get:v=>x(v,4)-x(v,12),set:(v,z)=>go(v,[4,5],0,x(v,12)+z-x(v,4)),lim:v=>[1,x(v,8)-x(v,12)]},
    {id:'f',n:'גובה הרגל',s:1,even:1,use:[5,6,7,8],get:v=>15-y(v,5),set:(v,z)=>go(v,[5,6,7],1,15-z-y(v,5)),lim:v=>[1,14-y(v,8)]},
    ['פינה פנימית של הרגל',7],['פינה חיצונית של הרגל',3],['פינה פנימית למעלה',11],['כתף',15]]},
  'ח':(st,I)=>{const x=(v,k)=>X(v,I(k));return[
    {id:'l',n:'גזע שמאל',s:1,use:[7,11],get:v=>x(v,11),set:(v,z)=>moveEdge(st,v,I(11),z-x(v,11)),lim:v=>[1,x(v,7)-1]},
    {id:'r',n:'גזע ימין',s:1,use:[1,7,8,11],get:v=>x(v,1)-x(v,7),set:(v,z)=>moveEdge(st,v,I(8),x(v,1)-z-x(v,7)),lim:v=>[1,x(v,1)-1-x(v,11)]},
    ['פינה פנימית משמאל',10],['פינה פנימית מימין',4],['כתף',14]]}};
const meas=(n=S.n)=>{const l=M[n];if(!l||!MEAS_OF[l.ms])return[];const I=k=>l.ix[k],st=T[n];return MEAS_OF[l.ms](st,I).map(m=>Array.isArray(m)?I(m[1])>=0?Rm(st,m[0],I(m[1]),'r'+m[1]):null:m.use.every(k=>I(k)>=0)?m:null).filter(Boolean)};
const numsOf=(n,v)=>{const m=meas(n);if(m[0]?.id!=='l'||m[1]?.id!=='r')return null;const a=m[0].get(v),c=m[1].get(v);return[a,T[n].w-a-c,c]};
/* what is marked on the letter is a measure too */
const boxOf=(st,v,s)=>{const p=ofShape(st,s);return[0,1].map(k=>Math.min(...p.map(i=>v[2*i+k])))};
function marked(){const s=S.sel,n=S.n;if(!s||!M[n])return[];const st=T[n];if(s.t!=='s'&&s.i>=st.N||s.t==='s'&&s.i>=M[n].sh.length)return[];
  if(s.t==='c')return[Rm(st,'רדיוס הפינה',s.i,'mc')];const name=k=>k?'מרחק מלמעלה':'מרחק משמאל',at=(k,get,set)=>({id:'m'+k,n:name(k),s:1,get,set,lim:()=>[k?-2:-4,k?17:st.w+4]});
  if(s.t==='s')return[0,1].map(k=>at(k,v=>boxOf(st,v,s.i)[k],(v,x)=>mv(v,ofShape(st,s.i),k,x-boxOf(st,v,s.i)[k])));
  if(s.t==='p')return[0,1].map(k=>at(k,v=>v[2*s.i+k],(v,x)=>movePoint(st,v,s.i,k?0:x-v[2*s.i],k?x-v[2*s.i+1]:0)));
  const v=now();if(slanted(st,v,s.i))return[];const k=flat(st,v,s.i)?1:0;return[at(k,v=>v[2*s.i+k],(v,x)=>moveEdge(st,v,s.i,x-v[2*s.i+k]))]}

const mine=o=>{if(o.i==='font'){o.fr??={};if(S.allW){o.from='';o.fr={}}else o.fr[K()]=''}},where=()=>({w:S.allW,b:S.oneB&&K()>1});
/* the state a change starts from: when only this balance is to change, the way it will be kept */
const base=()=>{const w=where();return w.b?reached(T[S.n],copy(opt().L),K(),S.b,{b:true})[0].v:now()};
/* one change, at the weight and balance on the screen, or wider if he asked for it */
function edit(op,key){stop();onStep();remember(key);const o=opt();change(T[S.n],o.L,K(),S.b,op,where());mine(o);save();go()}
/* a change of the points themselves. f gets the letter and the states that are to look different */
function reshape(f,{wide,all}={}){stop();onStep();remember('');const l=M[S.n],o=opt(),good=new Set;everyState(l,s=>{if(onCubes(s.v))good.add(s)});const r=f(l,new Set(all?[]:reached(T[S.n],o.L,K(),S.b,wide?{w:true}:where())));
  if(r===false){const x=past.pop();M[S.n]=JSON.parse(x.j);tie(S.n);return false}tie(S.n);everyState(l,s=>{const st=T[S.n],v=neat(st,s.v);if(good.has(s)&&String(paths(st,v))===String(paths(st,s.v)))s.v=v});if(!all)mine(o);save();return r}
const hasInk=()=>paths(T[S.n],now()).some(d=>d);

/* where a new shape waits, with no size, in the states that do not use it: a corner of a cube that touches the ink, nearest to its place */
function waiter(l,box,white){const st=T[S.n],[x0,y0,x1,y1]=box,cx_=(x0+x1)/2,cy=(y0+y1)/2;return v=>{const ok=inkTest(S.n,v);let best=[Math.round(cx_),Math.round(cy)],d=1e9;
    for(let x=0;x<=st.w;x++)for(let y=0;y<=15;y++){const f=Math.hypot(x-cx_,y-cy);if(f>=d)continue;const t=[[1,1],[1,-1],[-1,1],[-1,-1]].filter(([a,b])=>ok(x+a*.01,y+b*.013)).length;if(white?t===4:t){best=[x,y];d=f}}return best}}
/* drawn inside the ink it is white, otherwise it is ink. The list of shapes can turn it over */
function newShape(pts){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];if(pts.length<4||areaOf(pts.map(([x,y])=>({x,y})))<.2)return false;
  const v=now(),ok=inkTest(S.n,v),P=new Path2D('M'+pts.map(p=>p.join(' ')).join('L')+'Z');let all=0,inside=0;for(let x=box[0]+.125;x<box[2];x+=.25)for(let y=box[1]+.125;y<box[3];y+=.25)if(cx.isPointInPath(P,x,y)){all++;if(ok(x,y))inside++}
  const white=all>0&&inside===all,s=reshape((l,m)=>addShape(l,pts,white,m,waiter(l,box,white)),{wide:!hasInk()});if(s===false)return false;S.tool='move';S.on=true;S.shp=s;S.sel={t:'s',i:s};S.open.shapes=1;go();toast(white?'צורה לבנה, חותכת את הדיו.':'צורה חדשה של דיו.');return true}
/* the actions on what is marked */
const ACT={
  step(){const i=S.sel.i,l=base();if(apart(l,T[S.n].p[i],i)<1){toast('הקו קצר מקובייה אחת, ואין בו מקום למדרגה.');return}const n=reshape((l,m)=>addStep(l,i,m));if(n!==false){S.sel={t:'e',i:n};go()}},
  del(){const s=S.sel;if(!s)return;if(s.t==='s'){ACT.dropS(s.i);return}const v=now(),st=T[S.n],w=erase(st,v,s.t,s.i);if(String(w)===String(v)){toast('אי אפשר למחוק את זה בלי לשבור את הצורה.');return}
    reshape((l,m)=>{for(const x of m)x.v=fix(st,erase(st,x.v,s.t,s.i));tidy(l)});S.sel=null;if(S.shp>=M[S.n].sh.length)S.shp=-1;go()},
  level(){const i=S.sel.i,st=T[S.n],k=flat(st,now(),i)?1:0;edit(v=>{v=v.slice();v[2*i+k]=v[2*st.p[i]+k];return v},'')},
  turn(){const i=S.sel.i,st=T[S.n];if(st.arc[i]){reshape(l=>{turnArc(l,i)},{all:1});go();toast('העיגול התהפך בכל המשקלים.')}else edit(v=>{v=v.slice();v[2*st.N+i]=-v[2*st.N+i];return v},'')},
  sharp(){const i=S.sel.i,st=T[S.n];edit(v=>setR(st,v,i,0),'')},
  whole(){S.shp=T[S.n].of[S.sel.i];S.sel={t:'s',i:S.shp};S.tool='move';go()},
  dropS(s){if(M[S.n].sh.length<2){toast('זו הצורה היחידה באות. אפשר למחוק את האות כולה, תחת ״האות״.');return}reshape(l=>dropShape(l,s),{all:1});S.sel=null;S.shp=-1;go();toast('הצורה נמחקה מכל המשקלים. אפשר להחזיר עם החץ למעלה.')},
  flipS(s){reshape(l=>{l.q=l.sh.map((_,j)=>(l.q?.[j]?1:0)^(j===s?1:0))},{all:1});go()},
  /* takes the shape out of this weight only, or brings it in from the nearest weight that shows it */
  seeS(s){const st=T[S.n],ids=ofShape(st,s),v=now(),o=opt();if(paths(st,v)[s]){const p=ids.map(i=>[X(v,i),Y(v,i)]),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),w=waiter(M[S.n],[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],st.white[s]);
      const saved=S.shp;edit(u=>{const q=waitWithout(u,s,w);u=u.slice();for(const i of ids){u[2*i]=q[0];u[2*i+1]=q[1];u[2*st.N+i]=0}return u},'');S.shp=saved;return}
    const c=[];everyState(M[S.n],(x,p,k)=>{if(paths(st,x.v)[s])c.push([Math.abs(k-K())+(p===o?0:20)+Math.abs(x.b-S.b),x.v])});if(!c.length)return;const u=c.sort((a,b)=>a[0]-b[0])[0][1];edit(x=>{x=x.slice();for(const i of ids){x[2*i]=u[2*i];x[2*i+1]=u[2*i+1];x[2*st.N+i]=u[2*st.N+i]}return x},'')},
  wide(side,d){const l=M[S.n];if(l.w+d<1||l.w+d>40)return;reshape(l=>widen(l,side,d),{all:1});go()},
  dropL(){const n=S.n;stop();remember('');delete M[n];tie(n);S.sel=null;S.shp=-1;S.o='font';save(n);go();toast(`האות ${n} נמחקה. אפשר להחזיר עם החץ למעלה.`)}};
/* a white place for a shape must not count the shape itself as ink */
const waitWithout=(v,s,w)=>{const st=T[S.n],u=v.slice();for(const i of ofShape(st,s))u[2*i]=u[2*i+1]=0;return w(u)};
/* a new letter: empty, or with the shape of another one in the font */
function start(from){const n=S.n;remember('');M[n]=from?{...copy(M[from]),o:[{...copy(opt('font',from)),n:'הפונט'}]}:{w:FAM[n]||8,sh:[],q:[],o:[{i:'font',n:'הפונט',L:{7:[{b:0,v:[]}]}}]};delete M[n].sk;tie(n);S.o='font';S.t=.75;S.b=snapB(.75,keepB(.75));S.view='one';if(!from){S.tool='rect';S.on=true}save(n);go()}
/* the lower guide line, alone or together with what sits on it, in every weight: level lines of the edge, and a curve that ends level on it, such as the top of a foot */
function moveLow(d){const a=S.low,b=Math.max(6,Math.min(10,a+d));if(a===b)return;if(!S.lowMove){S.low=b;pushSet('guide');go();return}
  remember('','*');for(const n in M){const st=T[n],on=(v,i)=>Math.abs(Y(v,i)-a)<1e-6;let c=false;if(!st.N)continue;
    everyState(M[n],s=>{const v=s.v,go=new Set,vis=edgeOf(n,v,-1);for(const i of vis.e)if(on(v,i)&&flat(st,v,i)&&!slanted(st,v,i))for(const j of riders(st,v,i)[1])go.add(j);
      for(const k in st.arc){const i=+k,A=st.p[i],q=st.arc[i];if(!isRound(st,v,i))continue;for(const[e,level,way]of[[i,q.u[0],'nx'],[A,q.i[0],'p']])if(level&&on(v,e)&&vis.p.has(e)){go.add(i);go.add(A);for(let j=st[way][e];apart(v,j,e)<1e-6&&!go.has(j);j=st[way][j])go.add(j)}}
      if(go.size){c=true;s.v=fix(st,mv(v,[...go],1,b-a))}});if(c)save(n)}
  S.low=b;pushSet('guide');go()}

/* options: the font is one of them, and any weight can be taken from another one */
const same=(p,q)=>p.length===q.length&&p.every((s,i)=>Math.abs(s.b-q[i].b)<.001&&s.v.every((x,j)=>Math.abs(x-q[i].v[j])<.001));
const inFont=(o,k)=>same(kept(T[S.n],o.L,k),kept(T[S.n],opt('font').L,k));
function take(i,k){const o=opt(i),f=opt('font');remember('');if(k){f.L[k]=copy(kept(T[S.n],o.L,k));(f.fr??={})[k]=o.n;toast(`משקל ${k}00 של ${o.n} נכנס לפונט.`)}else{f.L=copy(o.L);f.fr={};f.from=o.n;toast(`${o.n} נכנסה לפונט, בכל המשקלים.`)}save();go()}
function dup(){const o=opt(),i='u'+Date.now().toString(36),base=o.i==='font'?'מהפונט':o.n;let k=2,name=base+' '+k;while(opts().some(x=>x.n===name))name=base+' '+ ++k;remember('');const l=opts();l.splice(l.indexOf(o)+1,0,{i,n:name,L:copy(o.L)});S.o=i;if(S.view==='one')S.view='opts';save();go()}
function drop(){const l=opts(),o=opt();if(o.i==='font')return;remember('');l.splice(l.indexOf(o),1);S.o='font';save();go();toast(`${o.n} הוסרה. אפשר להחזיר עם החץ למעלה.`)}
function toggleLock(o=opt(),k=K()){onStep();remember('');if(o.L[k]){if(Object.keys(o.L).length<2){past.pop();toast('צריך לפחות משקל נעול אחד.');return}delete o.L[k];if(o.fr)delete o.fr[k]}else lock(T[S.n],o.L,k);save();go()}
function step(m,x){if(!isFinite(x))return;const key=()=>S.n+S.o+K()+m.id;
  if(m.even){stop();onStep();const o=opt(),L=copy(o.L);if(!level(T[S.n],L,K(),S.b,m,x,where()))return;remember(key());o.L=L;mine(o);save();go();return}
  const v=base(),[lo,hi]=m.lim(v),d=num(Math.max(lo,Math.min(hi,x))-m.get(v));if(Math.abs(d)<.001)return;edit(u=>{const[l,h]=m.lim(u);return m.set(u,Math.max(Math.min(l,m.get(u)),Math.min(Math.max(h,m.get(u)),m.get(u)+d)))},key())}
/* one step up or down. A measure that stands between two steps goes to the nearest one */
const nudge=(m,d,s=m.s)=>{const x=m.get(now());step(m,m.even?num(d>0?Math.floor(x/s+1e-6)*s+s:Math.ceil(x/s-1e-6)*s-s):x+d*s)};
/* the notebook sketch */
function setSk(o){remember('sk');const l=M[S.n];l.sk={x:0,y:0,s:1,...l.sk,...o};save();go()}
async function addSketch(file){if(!assets){toast('כדי להעלות תמונה צריך חיבור לענן, וכרגע אין.');return}
  try{const im=await createImageBitmap(file),k=Math.min(1,1100/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);say('מעלה…');const n=S.n,r=await assets.upload(await new Promise(f=>c.toBlob(f,'image/jpeg',.86)));if(S.n!==n)return;setSk({img:r.id,a:num(c.width/c.height),x:0,y:0,s:1});if(!S.sk)S.sk=1;go()}
  catch(e){toast('התמונה לא עלתה. '+(e?.code==='unsupported_type'?e.message:'אפשר לנסות שוב, או תמונה אחרת.'))}}
/* all the letters as text, to keep or to bring back */
const allText=()=>JSON.stringify({hebrewFontLab:3,at:new Date().toISOString(),letters:M});
function loadText(t){let o;try{o=JSON.parse(t)}catch{return'הטקסט הזה לא נקרא. צריך להדביק את כל מה שהועתק.'}const L=o?.letters;if(!L)return'אין כאן אותיות של המעבדה.';const ok=Object.keys(L).filter(n=>ABC.includes(n)&&n.length===1&&sound(L[n]));if(!ok.length)return'אין כאן אותיות של המעבדה.';remember('','*');for(const n of ok){M[n]=sound(L[n]);tie(n);save(n)}S.sel=null;S.shp=-1;S.o='font';go();return''}
