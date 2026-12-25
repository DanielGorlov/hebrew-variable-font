/* ---- drawing the ink, and what can be marked on it ---- */
let maskN=0;
/* ink shapes with their outline. A white shape is taken out of them, and there the outline takes its share of the white */
function ink(n,v,fill='var(--glyph)'){const ds=paths(T[n],v),w=T[n].white,o=2*S.ol;
  let s=ds.map((d,j)=>d&&!w[j]?`<path d="${d}" fill="${fill}" fill-rule="evenodd"${o?` stroke="${fill}" stroke-width="${o}" stroke-miterlimit="3"`:''}/>`:'').join('');
  ds.forEach((d,j)=>{if(!d||!w[j])return;const id='k'+(maskN=(maskN+1)%1e6);s=`<mask id="${id}" maskUnits="userSpaceOnUse" x="-30" y="-30" width="120" height="80"><rect x="-30" y="-30" width="120" height="80" fill="#fff"/><path d="${d}" fill="#000" fill-rule="evenodd"/>${o?`<path d="${d}" fill="none" stroke="#fff" stroke-width="${o}"/>`:''}</mask><g mask="url(#${id})">${s}</g>`});return s}
const small=(n,o,t,b,cls='')=>{if(!M[n]){const w=FAM[n]||8;return`<svg class="${cls}" viewBox="-.45 -.45 ${w+.9} 15.9" aria-hidden="true"><rect x=".1" y=".1" width="${w-.2}" height="14.8" fill="none" stroke="#d3d3cf" stroke-width=".18" stroke-dasharray=".7 .5"/><text x="${w/2}" y="9.4" font-size="6" text-anchor="middle" fill="#a9a9a4">${n}</text></svg>`}
  return`<svg class="${cls}" viewBox="-.45 -.45 ${T[n].w+.9} 15.9" aria-hidden="true">${ink(n,val(n,o,t,b))}</svg>`};

/* editing: a press on the letter marked something, or a drawing tool is in hand. A press outside, or moving on the axes, ends it */
const editing=()=>S.on&&(!!S.sel||S.shp>=0||S.tool!=='move');

/* is a place in the ink. skip leaves one shape out */
const cx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
function inkTest(n,v,skip=-1){const P=paths(T[n],v).map((d,s)=>d&&s!==skip?new Path2D(d):null),w=T[n].white,on=(p,x,y)=>p&&cx.isPointInPath(p,x,y,'evenodd');return(x,y)=>P.some((p,s)=>!w[s]&&on(p,x,y))&&!P.some((p,s)=>w[s]&&on(p,x,y))}
const inShape=(n,v,s,x,y)=>{const d=paths(T[n],v)[s];return!!d&&cx.isPointInPath(new Path2D(d),x,y,'evenodd')};
/* which lines and points are really on the edge of the ink: parts of one shape can lie inside another. A line is looked at every half cube, because sometimes only a
   short piece of it shows. Of a shape that is marked, all of them */
function edgeOf(n,v,shp=S.shp){const st=T[n],e=new Set,p=new Set,ok=inkTest(n,v);
  for(let i=0;i<st.N;i++){const A=st.p[i],x=X(v,i),y=Y(v,i),dx=x-X(v,A),dy=y-Y(v,A),l=Math.hypot(dx,dy);if(shp>=0){if(st.of[i]===shp){p.add(i);if(!st.arc[i]&&l>=.05)e.add(i)}continue}
    let a=0;for(let q=0;q<8;q++)a+=ok(x+.07*Math.cos(q*Math.PI/4+.3),y+.07*Math.sin(q*Math.PI/4+.3));if(a&&a<8)p.add(i);
    if(st.arc[i]||l<.05)continue;for(let c=Math.max(3,Math.ceil(2*l)),h=0;h<c;h++){const f=(h+.5)/c;const mx=X(v,A)+dx*f,my=Y(v,A)+dy*f;if(ok(mx-dy/l*.05,my+dx/l*.05)!==ok(mx+dy/l*.05,my-dx/l*.05)){e.add(i);break}}}
  return{e,p}}
/* where the handle of a corner sits: on the curve itself */
const middle=(st,v,i)=>{const c=cornerOf(st,v,i),a=st.arc[i];if(a){const[p,q]=reach(st,v,i),k=1-Math.SQRT1_2;return[c[0]-a.i[0]*p*k+a.u[0]*q*k,c[1]-a.i[1]*p*k+a.u[1]*q*k]}
  const r=R(st,v,i);if(!r)return c;const[d,u]=dirs(st,v,i),k=r>0?r*(1-Math.SQRT1_2):-r*Math.SQRT1_2;return[c[0]+(u[0]-d[0])*k,c[1]+(u[1]-d[1])*k]};
/* a corner that has a curve of its own, even a closed one, is rounded by that curve */
const canRound=(st,v,i)=>!!st.arc[i]||!st.arc[st.nx[i]]&&straight(st,v,i);
/* what a press lands on: a point, a corner, a line, or a whole shape that is already marked */
function hit(n,v,x,y,tol){const st=T[n],vis=edgeOf(n,v),far=(a,b)=>Math.hypot(a-x,b-y);let best=null,d=1e9;const put=(q,t,i)=>{if(q<d){d=q;best={t,i}}};
  if(S.tool==='round'){for(let i=0;i<st.N;i++)if(canRound(st,v,i)&&(vis.p.has(i)||vis.p.has(st.p[i])&&st.arc[i])){put(Math.min(far(...middle(st,v,i)),far(...cornerOf(st,v,i))),'c',i)}return d<Math.max(1.5,tol*2)?best:null}
  for(const i of vis.p)if(!R(st,v,i))put(far(X(v,i),Y(v,i)),'p',i);if(d<tol*.7)return best;d=1e9;best=null;
  for(let i=0;i<st.N;i++){if(S.shp>=0&&st.of[i]!==S.shp)continue;if(st.arc[i]){if(radius(st,v,i)>.2)put(far(...middle(st,v,i)),'c',i)}else if(R(st,v,i))put(far(...middle(st,v,i)),'c',i)}
  for(const i of vis.e){const A=st.p[i],ax=X(v,A),ay=Y(v,A),dx=X(v,i)-ax,dy=Y(v,i)-ay,f=to01(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));put(far(ax+f*dx,ay+f*dy),'e',i)}
  if(d<tol)return best;return S.shp>=0&&inShape(n,v,S.shp,x,y)?{t:'s',i:S.shp}:null}
const slanted=(st,v,i)=>!st.arc[i]&&Math.abs(X(v,i)-X(v,st.p[i]))>1e-6&&Math.abs(Y(v,i)-Y(v,st.p[i]))>1e-6;

/* does the letter hold: in one piece (ה and ק have a leg that stands apart), every joint a cube wide, the white at least a cube wide. Checked on a small picture of the ink, without the outline */
const HP=8,HC=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),HM=new Map(),DISK=[];{const r=.42*HP;for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(x*x+y*y<=r*r)DISK.push([x,y])}
function pieces(a,W,min){const seen=new Uint8Array(a.length),st=[];let n=0;for(let i=0;i<a.length;i++){if(!a[i]||seen[i])continue;let c=0;st.push(i);seen[i]=1;while(st.length){const j=st.pop(),x=j%W;c++;for(const k of[x?j-1:-1,x<W-1?j+1:-1,j-W,j+W])if(k>=0&&k<a.length&&a[k]&&!seen[k]){seen[k]=1;st.push(k)}}if(c>=min)n++}return n}
function health(n,v){const ds=paths(T[n],v),w=T[n].white,id=n+T[n].w+'|'+ds.join('|')+'|'+w.join('');let r=HM.get(id);if(r)return r;r={};
  const W=Math.ceil(T[n].w+4)*HP,h=19*HP;HC.canvas.width=W;HC.canvas.height=h;HC.setTransform(HP,0,0,HP,2*HP,2*HP);ds.forEach((d,s)=>{if(d&&!w[s])HC.fill(new Path2D(d),'evenodd')});HC.globalCompositeOperation='destination-out';ds.forEach((d,s)=>{if(d&&w[s])HC.fill(new Path2D(d),'evenodd')});HC.globalCompositeOperation='source-over';
  const d=HC.getImageData(0,0,W,h).data,a=new Uint8Array(W*h),e=new Uint8Array(W*h);let any=0;for(let i=0;i<a.length;i++)any+=a[i]=d[i*4+3]>127?1:0;
  for(let y=4;y<h-4;y++)for(let x=4;x<W-4;x++){const i=y*W+x;if(!a[i])continue;let k=1;for(const[p,q]of DISK)if(!a[i+q*W+p]){k=0;break}e[i]=k}
  if(!any)r.bad='אין כאן דיו';else{const c=pieces(a,W,HP*HP/2);if(c>('הק'.includes(n)?2:1))r.bad='חלק מהאות מתנתק';else if(pieces(e,W,HP)>c)r.thin=true}
  // white between two pieces of ink, narrower than a cube for more than two rows of cubes
  let run=0;for(let y=0;y<h&&!r.narrow;y++){let last=-1,tight=false;for(let x=0;x<W;x++)if(a[y*W+x]){if(last>=0&&x-last>1&&x-last-1<HP-1)tight=true;last=x}run=tight?run+1:0;if(run>2*HP)r.narrow=true}
  if(HM.size>1500)HM.clear();HM.set(id,r);return r}

/* the notebook sketch: his own picture if he added one, otherwise the page of the notebook. ח has four, for different places on the axes */
function sketchOf(n,t=S.t,b=S.b){const k=M[n]?.sk||{};let src,a;if(k.img){src='/_blob/'+k.img;a=k.a}else{const id=n!=='ח'?n:t>=.9?(b<.3?'ח כבד':'ח מוזז'):t<=.1?'ח קל':'ח',q=SKETCH[id];if(!q)return null;[a,src]=q}return{src,x:k.x||0,y:k.y||0,h:15*(k.s||1),w:15*(k.s||1)*a,own:!!k.img}}

/* one letter on a board */
const VIEWS={one:'אות אחת',opts:'כל האפשרויות',wts:'משקלים ואיזונים'};
/* two rows: all the weights at this balance, and under them all the balances of this weight, a cube of stem apart. Where he stands is always one of them. A letter that has one balance so far shows that one */
const stopsB=()=>{const n=Math.round(8*Math.min(1,S.t)),l=Array.from({length:n+1},(_,i)=>snapB(S.t,n?i/n:0));return l.some(b=>Math.abs(b-S.b)<.02)?l:[...l,S.b].sort((a,b)=>a-b)},rowB=()=>Object.values(opt().L).every(x=>x.length<2)?[S.b]:stopsB();
const list=()=>S.view==='opts'?opts().map(o=>({o,t:S.t,b:S.b})):S.view==='wts'?[...WTS.map(k=>({r:'w',o:opt(),t:(k-1)/8,b:bAt(k)})),...rowB().map(b=>({r:'b',o:opt(),t:S.t,b}))]:[{o:opt(),t:S.t,b:S.b}];
/* the state he is in stands in both rows. It is edited in the row that was pressed */
const here_=c=>c.o.i===S.o&&(S.view!=='wts'||(c.r==='b'?Math.abs(c.b-S.b)<.02:Math.round(1+8*c.t)===K())),active=c=>here_(c)&&(S.view!=='wts'||c.r===S.row);
/* going to a letter of the screen. A balance that is chosen holds for all the weights, and a weight that is chosen leaves the white where it is */
const goTo=c=>{S.o=c.o.i;if(S.view!=='wts')return;S.row=c.r;S.t=c.t;S.b=c.b;if(c.r==='b')S.want=[S.t,S.b]};
let rowFs=1.25,rowAt='';
const frameOf=()=>{const one=S.view==='one',fs=S.view==='wts'?rowFs:1.25,mx=one?2:1,my=one?1.3:.8,mb=S.nums&&!S.clean?1+fs*1.04:my;return{mx,my,mb,fs,H:15+my+mb}};
function art(c,on){const n=S.n,st=T[n],v=val(n,c.o,c.t,c.b),w=st.w,one=S.view==='one',{mx,my,H}=frameOf(),x0=-mx,y0=-my,W=w+2*mx,plain=S.clean;let o='';
  const k=S.sk===2&&!plain&&sketchOf(n,c.t,c.b);if(k)o+=`<image href="${esc(k.src)}" x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" preserveAspectRatio="none"/><g opacity="${S.skOp}">${ink(n,v)}</g>`;else o+=ink(n,v);
  if(plain)return`<svg viewBox="${x0} ${y0} ${W} ${H}" role="img" aria-label="האות ${n}">${o}</svg>`;
  o+=lines(n,c.t,v,frameOf(),one,one||on);
  if(S.ghost)o+=paths(st,val(n,c.o,S.ghost===1?0:1,S.ghost===1?0:c.b)).map(d=>d?`<path d="${d}" fill="none" stroke="#e8a13a" stroke-width=".1"/>`:'').join('');
  // the marked thing, and the points only while the letter itself is being edited
  if(on&&!S.play&&(editing()||S.sel||S.shp>=0)){const vis=edgeOf(n,v),s=S.sel,q=one?.17:.22,every=editing();
    if(S.shp>=0&&paths(st,v)[S.shp])o+=`<path d="${paths(st,v)[S.shp]}" fill="var(--sel)" fill-opacity="${s?.t==='s'?.28:.1}" stroke="var(--sel)" stroke-width=".09"/>`;
    if(s?.t==='e'&&s.i<st.N)o+=`<path d="M${X(v,st.p[s.i])} ${Y(v,st.p[s.i])}L${X(v,s.i)} ${Y(v,s.i)}" stroke="var(--sel)" stroke-width=".26" stroke-linecap="round"/>`;
    if(s?.t==='c'&&s.i<st.N){const C=cornerOf(st,v,s.i),[a,u]=dirs(st,v,s.i),[p1,q1]=st.arc[s.i]?reach(st,v,s.i):[radius(st,v,s.i),radius(st,v,s.i)],r=Math.max(p1,q1),z=(a[0]*u[1]-a[1]*u[0]>0?1:0)^(st.arc[s.i]?(st.arc[s.i].w!==(a[0]*u[1]-a[1]*u[0]>0?1:0)):R(st,v,s.i)<0);o+=r?`<path d="M${C[0]-a[0]*p1} ${C[1]-a[1]*p1}A${p1||.01} ${q1||.01} 0 0 ${z?1:0} ${C[0]+u[0]*q1} ${C[1]+u[1]*q1}" fill="none" stroke="var(--sel)" stroke-width=".26"/>`:`<circle cx="${C[0]}" cy="${C[1]}" r=".42" fill="none" stroke="var(--sel)" stroke-width=".12"/>`}
    if(!every){if(s?.t==='p'&&vis.p.has(s.i))vis.p=new Set([s.i]);else vis.p=new Set}
    if(S.tool==='round'&&every){for(let i=0;i<st.N;i++)if(canRound(st,v,i)&&(vis.p.has(i)||st.arc[i]&&vis.p.has(st.p[i]))){const m=middle(st,v,i);o+=`<circle class="pt" cx="${m[0]}" cy="${m[1]}" r="${q*1.25}" fill="${s?.t==='c'&&s.i===i?'var(--sel)':'#fff'}" stroke="var(--sel)" stroke-width=".08"/>`}}
    else for(const i of vis.p)o+=R(st,v,i)?`<circle class="pt" cx="${X(v,i)}" cy="${Y(v,i)}" r="${q}" fill="none" stroke="var(--sel)" stroke-width=".07"/>`:`<rect class="pt" x="${X(v,i)-q}" y="${Y(v,i)-q}" width="${2*q}" height="${2*q}" fill="${s?.t==='p'&&s.i===i?'var(--sel)':'#fff'}" stroke="var(--sel)" stroke-width=".08"/>`}
  if(on)o+='<g id="ov"></g>';
  return`<svg viewBox="${x0} ${y0} ${W} ${H}" role="img" aria-label="האות ${n}, ${esc(c.o.n)}, משקל ${Math.round(100+800*c.t)}">${o}</svg>`}
const LOCK={on:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/></svg>',no:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.4-1"/></svg>'};
/* a letter that is not there yet: start it empty, or from another letter */
const starter=()=>{const n=S.n,k=S.sk&&sketchOf(n);return`<div class="start">${k?`<img src="${esc(k.src)}" alt="הסקיצה של ${n} מהמחברת">`:''}<h2>האות ${n} עוד לא עוצבה</h2><p>אפשר להתחיל ריק ולצייר עם העט והמלבן, או להתחיל מצורה של אות קיימת.</p><div class="btns"><button class="main" data-new="">להתחיל ריק</button></div><div class="from">${[...ABC].filter(c=>M[c]).map(c=>`<button data-new="${c}" aria-label="להתחיל מהאות ${c}">${small(c,opt('font',c),.75,0)}</button>`).join('')}</div></div>`};
function twoRows(B,at){const W=B.clientWidth-(phone()?16:24),H=B.clientHeight-(phone()?8:14),gap=phone()?5:8,cap=phone()?24:28,head=phone()?20:26,l=list(),sk=S.sk===1&&!S.clean?sketchOf(S.n):null,many=Math.max(10+(sk?1:0),l.length-10),least=phone()?48:62;let h,w;rowFs=1.25;
  for(let i=0;i<4;i++){const fr=frameOf(),as=(T[S.n].w+2*fr.mx)/fr.H;h=(H-gap*2)/2-cap-head;if(!phone())h=Math.min(h,(W-gap*(many-1))/many/as);h=Math.max(h,least/as);w=h*as;rowFs=Math.min(2.6,Math.max(1.25,10.5*fr.H/h))}
  const fr=frameOf(),box=`style="width:${Math.floor(w)}px;height:${Math.floor(h+cap)}px"`,one=(x,i)=>{const on=active(x),q=Math.round(1+8*x.t),lk=!!x.o.L[q],bl=Math.round(100*atOf(x.t,x.b)),own=lk&&x.o.L[q].some(s=>Math.abs(s.b-x.b)<.012);
    return`<div class="bd ${on?'on':here_(x)?'tw':''}" data-x="${i}" ${box}>${art(x,on)}<div class="cap"><b>${x.r==='w'?q+'00':bl}</b>${x.r==='w'&&w>=60?`<button class="lk ${lk?'on':''}" data-lock="${i}" aria-label="${lk?'משקל נעול':'משקל שמתמלא לבד'}">${lk?LOCK.on:LOCK.no}</button>`:own?'<i class="own" title="נעול"></i>':''}</div></div>`};
  const row=(r,t,s,first='')=>`<section class="rw" style="width:${Math.floor(w)*many+gap*(many-1)}px"><h3>${t} <span>${s}</span></h3><div class="st" data-r="${r}" style="gap:${gap}px">${first}${l.map((x,i)=>x.r===r?one(x,i):'').join('')}</div></section>`,single=l.length===11&&S.t>0;
  B.classList.add('two');B.classList.toggle('long',2*(h+cap+head)+gap*2>H+2);B.style.gridTemplateColumns=B.style.gridAutoRows='';
  B.innerHTML=row('w','כל המשקלים',`באיזון ${Math.round(100*balance())}`,sk?`<div class="bd sk" ${box}><svg viewBox="${-fr.mx} ${-fr.my} ${Math.max(T[S.n].w,sk.w)+2*fr.mx} ${fr.H}" role="img" aria-label="הסקיצה מהמחברת"><image href="${esc(sk.src)}" y="${sk.y}" width="${sk.w}" height="${sk.h}" preserveAspectRatio="none"/></svg><div class="cap"><b>הסקיצה</b></div></div>`:'')+row('b','כל האיזונים',`במשקל ${Math.round(100+800*S.t)}${single?'. לאות הזו עוצב עד עכשיו איזון אחד':''}`);
  // a row that is wider than the screen stays where it was. It moves only when the state he is in has changed and is not on the screen
  const key=[S.n,S.t,S.b].join(),same=key===rowAt;rowAt=key;for(const e of B.querySelectorAll('.st')){e.scrollLeft=at[e.dataset.r]||0;const c=e.querySelector('.on,.tw');if(!c||e.scrollWidth<=e.clientWidth||same&&e.dataset.r in at)continue;const p=c.getBoundingClientRect(),q=e.getBoundingClientRect(),d=p.left<q.left+4?p.left-q.left-4:p.right>q.right-4?p.right-q.right+4:0;if(d)e.scrollLeft+=d}}
function boards(){const B=$('boards');const kept_={};for(const e of B.querySelectorAll('.st'))kept_[e.dataset.r]=e.scrollLeft;B.className='boards '+(S.view==='one'?'one':'');if(!M[S.n]){B.style.gridTemplateColumns=B.style.gridAutoRows='';B.classList.add('long');B.innerHTML=starter();return}
  if(S.view==='wts'){twoRows(B,kept_);penDraw();return}
  const l=list(),k=K(),one=S.view==='one',sk=S.sk===1&&!S.clean?sketchOf(S.n):null,many=l.length+(sk?1:0),W=B.clientWidth-(phone()?16:24),H=B.clientHeight-(phone()?12:14),gap=phone()?6:10,cap=one?0:31,fr=frameOf(),as=(T[S.n].w+2*fr.mx)/fr.H;let best=[0,1];
  for(let c=1;c<=many;c++){const r=Math.ceil(many/c),h=Math.min((H-gap*(r-1))/r-cap,((W-gap*(c-1))/c)/as);if(h>best[0]+.5)best=[h,c]}
  const least=Math.min(W,phone()?108:92);if(!one&&best[0]*as<least){const c=Math.max(1,Math.floor((W+gap)/(least+gap)));best=[((W-gap*(c-1))/c)/as,c]}
  const[h,c]=best,w=h*as;B.classList.toggle('long',!one&&Math.ceil(many/c)*(h+cap+gap)-gap>H+1);B.style.gridTemplateColumns=`repeat(${c},${Math.floor(w)}px)`;B.style.gridAutoRows=Math.floor(h+cap)+'px';
  B.innerHTML=(sk?`<div class="bd sk"><svg viewBox="${-fr.mx} ${-fr.my} ${Math.max(T[S.n].w,sk.w)+2*fr.mx} ${fr.H}" role="img" aria-label="הסקיצה מהמחברת"><image href="${esc(sk.src)}" y="${sk.y}" width="${sk.w}" height="${sk.h}" preserveAspectRatio="none"/></svg>${one?'':'<div class="cap"><b>הסקיצה</b></div>'}</div>`:'')+l.map((x,i)=>{const on=active(x),q=Math.round(1+8*x.t),lk=!!x.o.L[q],nm=x.o.n,f=x.o.i==='font',src=f&&S.view==='opts'?(x.o.fr?.[q]??(lk?x.o.from:''))||'':'';
    return`<div class="bd ${on?'on':''}" data-x="${i}">${art(x,on)}<div class="cap"><b><bdi>${esc(nm)}</bdi></b><button class="lk ${lk?'on':''}" ${w<112?'hidden':''} data-lock="${i}" aria-label="${lk?'משקל נעול':'משקל שמתמלא לבד'}">${lk?LOCK.on:LOCK.no}</button>${w<140?'':f?src?`<span class="tag">מתוך <bdi>${esc(src)}</bdi></span>`:'':inFont(x.o,k)?'<span class="tag">בפונט</span>':`<button class="lnk" data-take="${esc(x.o.i)}">לפונט</button>`}</div></div>`}).join('');penDraw()}
/* a line of text, with the letter that is being edited as it is on the screen now */
/* S.sp is the space between two letters, in cubes. Each drawing already has .45 of a cube on both sides, and is 15.9 high */
const words=(t,px,live)=>`<div class="row" style="font-size:${px}px;--gap:${((S.sp-.9)/15.9).toFixed(4)}em">${t.split(' ').filter(Boolean).map(w=>`<div class="w">${[...w].filter(c=>ABC.includes(c)).map(n=>`<button data-n="${n}" data-stay aria-label="${n}">${small(n,live&&n===S.n?opt():opt('font',n),S.t,S.b)}</button>`).join('')}</div>`).join('')}</div>`;
