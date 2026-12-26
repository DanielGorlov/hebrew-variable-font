/* ---- the engine: one method for every letter (spec, chapter 4) ----
   A letter is a few shapes made of points, and a few locked weights. Everything else fills in from its locked neighbours.
   v is one state of the letter: x0,y0,x1,y1,… and then one rounding for each point (r0,r1,…).
   A rounding above 0 rounds the corner, below 0 it scoops the corner out. T is what all the states of a letter share: how the points are joined. */
const num=v=>+(+v).toFixed(4),half=v=>Math.sign(v)*Math.round(Math.abs(v)*2)/2,to01=v=>Math.min(1,Math.max(0,v)),
  /* the weights: 100 to 900 are t from 0 to 1, and 1000 is one more step */
  TOP=1.125,toT=v=>Math.min(TOP,Math.max(0,v)),WTS=[10,9,8,7,6,5,4,3,2,1],sgn=v=>v>1e-6?1:v<-1e-6?-1:0;

/* shapes → rings → points. A point is [x,y], or [x,y,w,dx,dy] when a quarter circle leads to it: w is the way it turns, dx and dy the way it goes */
function mkST(w,shapes,white=[]){
  const T={w,rings:[],arc:{},p:[],nx:[],of:[],N:0,tpl:[],white};
  shapes.forEach((rs,s)=>rs.forEach(r=>{
    const o=T.N,n=r.length;T.rings.push({o,n,s});
    r.forEach((q,i)=>{
      T.p.push(o+(i+n-1)%n);T.nx.push(o+(i+1)%n);T.of.push(s);T.tpl.push(q[0],q[1]);if(q[2]==null)return;
      const A=r[(i+n-1)%n],dx=q[3]??sgn(q[0]-A[0]),dy=q[4]??sgn(q[1]-A[1]);
      // h: the curve leaves the point before it sideways. i, u: the way in and the way out
      T.arc[o+i]=(dx*dy>0?1:0)===q[2]?{h:1,i:[dx,0],u:[0,dy],w:q[2]}:{h:0,i:[0,dy],u:[dx,0],w:q[2]}});
    T.N+=n}));
  T.tpl=[...T.tpl,...Array(T.N).fill(0)];return T}
/* the same shapes with the directions of the curves written out, so they do not depend on the numbers beside them */
const spelled=shapes=>shapes.map(rs=>rs.map(r=>r.map((q,i)=>{if(q[2]==null)return[q[0],q[1]];const A=r[(i+r.length-1)%r.length];return[q[0],q[1],q[2],q[3]??sgn(q[0]-A[0]),q[4]??sgn(q[1]-A[1])]})));

const X=(v,i)=>v[2*i],Y=(v,i)=>v[2*i+1],R=(T,v,i)=>v[2*T.N+i];
const apart=(v,i,j)=>Math.abs(X(v,i)-X(v,j))+Math.abs(Y(v,i)-Y(v,j));
const cornerOf=(T,v,i)=>{const a=T.arc[i],A=T.p[i];return a?a.h?[X(v,i),Y(v,A)]:[X(v,A),Y(v,i)]:[X(v,i),Y(v,i)]};
/* how far the start (along the way in) and the end (along the way out) of an arc are from its corner */
const reach=(T,v,i)=>{const a=T.arc[i],c=cornerOf(T,v,i),A=T.p[i];return[(c[0]-X(v,A))*a.i[0]+(c[1]-Y(v,A))*a.i[1],(X(v,i)-c[0])*a.u[0]+(Y(v,i)-c[1])*a.u[1]]};
const isRound=(T,v,i)=>!!T.arc[i]&&Math.min(...reach(T,v,i))>1e-6;

/* the points of a ring that really shape it here: without points that stand on another one, or in the middle of a straight line */
function nodes(T,v,{o,n}){
  const l=[];for(let j=0;j<n;j++){const i=o+j;l.push({i,x:X(v,i),y:Y(v,i),r:T.arc[i]||T.arc[T.nx[i]]?0:R(T,v,i),a:isRound(T,v,i)})}
  for(let c=1;c&&l.length>2;){c=0;for(let j=0;j<l.length&&l.length>2;j++){const q=l[j],p=l[(j+l.length-1)%l.length],s=l[(j+1)%l.length];if(q.a||s.a||q.r)continue;
    const ax=q.x-p.x,ay=q.y-p.y,bx=s.x-q.x,by=s.y-q.y;if(Math.abs(ax*by-ay*bx)<1e-6&&ax*bx+ay*by>-1e-9){l.splice(j--,1);c=1}}}
  return l}
const span=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y);
/* a node with the ones beside it. For an arc: the node before its start, and the one after its end */
function around(T,v,i){const l=nodes(T,v,T.rings.find(r=>i>=r.o&&i<r.o+r.n)),n=l.length;let k=l.findIndex(q=>q.i===i);if(k<0)k=l.findIndex(q=>Math.abs(q.x-X(v,i))+Math.abs(q.y-Y(v,i))<1e-6&&!q.a);if(k<0||n<3)return null;
  return{q:l[k],p:l[(k+n-1)%n],pp:l[(k+n-2)%n],s:l[(k+1)%n]}}
const ways=(p,q,s)=>[[sgn(q.x-p.x),sgn(q.y-p.y)],[sgn(s.x-q.x),sgn(s.y-q.y)]],square=([a,b])=>Math.abs(a[0])+Math.abs(a[1])===1&&Math.abs(b[0])+Math.abs(b[1])===1&&a[0]*b[0]+a[1]*b[1]===0;
const dirs=(T,v,i)=>{const a=T.arc[i];if(a)return[a.i,a.u];const n=around(T,v,i);return n?ways(n.p,n.q,n.s):[[0,0],[0,0]]};
const straight=(T,v,i)=>!T.arc[i]&&square(dirs(T,v,i));
const radius=(T,v,i)=>T.arc[i]?Math.max(...reach(T,v,i)):Math.abs(R(T,v,i));
/* the most a corner can take: the lines beside it, without what their other ends already took */
function roomFor(T,v,i){const n=around(T,v,i),c=cornerOf(T,v,i),C={x:c[0],y:c[1]};if(!T.arc[i])return n?num(Math.max(0,Math.min(span(C,n.p)-Math.abs(n.p.r),span(C,n.s)-Math.abs(n.s.r)))):0;
  /* where the outline comes back on itself beside the curve, as under the roof over a shoulder, that side sets no limit */
  const a=T.arc[i],A=T.p[i],side=(j,e,d)=>{const s=(X(v,e)-X(v,j))*d[0]+(Y(v,e)-Y(v,j))*d[1],l=span(C,{x:X(v,j),y:Y(v,j)});return s<-1e-6||l<1e-6&&!hollow(T,i)?1/0:l};
  return num(Math.max(0,Math.min(side(T.p[A],A,a.i),side(T.nx[i],i,a.u.map(x=>-x)))))}
function setR(T,v,i,r){v=v.slice();r=Math.max(0,Math.min(r,roomFor(T,v,i)));const a=T.arc[i];if(!a){v[2*T.N+i]=R(T,v,i)<0?-r:r;return v}
  const c=cornerOf(T,v,i),A=T.p[i];v[2*A]=num(c[0]-r*a.i[0]);v[2*A+1]=num(c[1]-r*a.i[1]);v[2*i]=num(c[0]+r*a.u[0]);v[2*i+1]=num(c[1]+r*a.u[1]);return v}
/* an arc may not turn inside out */
function fix(T,v){for(const k in T.arc){const i=+k,[p,q]=reach(T,v,i);if(p>=-1e-6&&q>=-1e-6)continue;v=v.slice();const c=cornerOf(T,v,i),A=T.p[i];if(p<0){v[2*A]=c[0];v[2*A+1]=c[1]}if(q<0){v[2*i]=c[0];v[2*i+1]=c[1]}}return v}

/* the points that go along when the line that ends at i moves sideways: the rest of the same straight line, and the far end of an arc that touches it,
   so the radius stays, with a point that waits there and can slide on its own line. way = 1 only from its end on, -1 only from its start back */
const flat=(T,v,i)=>{let A=T.p[i];while(A!==i&&apart(v,A,i)<1e-6)A=T.p[A];return Math.abs(X(v,A)-X(v,i))>Math.abs(Y(v,A)-Y(v,i))};
function riders(T,v,i,way=0){const k=flat(T,v,i)?1:0,on=new Set,go=(j,d)=>{on.add(j);for(let c=0;c<T.N;c++){const n=d>0?T.nx[j]:T.p[j],e=d>0?n:j;if(on.has(n))return;
      if(T.arc[e]){on.add(n);if(isRound(T,v,e)){const w=d>0?T.nx[n]:T.p[n],u=d>0?T.nx[w]:T.p[w];if(!T.arc[d>0?w:n]&&!T.arc[d>0?u:w]&&apart(v,n,w)<1e-6&&Math.abs(v[2*w+1-k]-v[2*u+1-k])<1e-6)on.add(w);return}}else if(apart(v,j,n)<1e-6||Math.abs(v[2*j+k]-v[2*n+k])<1e-6)on.add(n);else return;j=n}};
  if(way>=0)go(i,1);if(way<=0)go(T.p[i],-1);return[k,on]}
function moveEdge(T,v,i,d,way){const[k,on]=riders(T,v,i,way);v=v.slice();for(const j of on)v[2*j+k]=num(v[2*j+k]+d);return fix(T,v)}

const lerp=(p,q,k)=>k<=0?p:k>=1?q:p.map((x,j)=>num(x+k*(q[j]-x)));
const along=(st,b)=>{if(st.length===1||b<=st[0].b)return st[0].v;let i=0;while(i<st.length-2&&b>st[i+1].b)i++;const p=st[i],q=st[i+1];return b>=q.b?q.v:lerp(p.v,q.v,(b-p.b)/(q.b-p.b))};
/* half cubes, and a round corner stays round */
function neat(T,v){const o=v.map(half);for(const k in T.arc){const i=+k,a=T.arc[i],[p,q]=reach(T,v,i);if(Math.abs(p-q)>.02)continue;const c=cornerOf(T,v,i).map(half),r=half(p),A=T.p[i];o[2*A]=c[0]-r*a.i[0];o[2*A+1]=c[1]-r*a.i[1];o[2*i]=c[0]+r*a.u[0];o[2*i+1]=c[1]+r*a.u[1]}return o}
/* 1000, as long as nobody touched it: the 900 with its white closed (spec, chapter 4). T.end says where that white is: the lines on its two sides, and then a
   slit is left in the middle of it, as wide as slit10 says, or nothing when the third number is 0; or one point of a ring, and then the whole ring closes */
let slit10=()=>1;
function closed(T,v){const[i,j,w]=T.end,o=v.slice();
  if(j===undefined){const g=T.rings.find(r=>i>=r.o&&i<r.o+r.n),x=Array.from({length:g.n},(_,k)=>X(v,g.o+k)),c=num((Math.min(...x)+Math.max(...x))/2);for(let k=0;k<g.n;k++)o[2*(g.o+k)]=c;return o}
  // the two sides meet in the middle. When their round corners are alike, the ends of the corners meet too, height by height: the white closes along its own bend, and not on a straight
  // line that sticks out under the roof
  if(w===0){const c=(X(v,i)+X(v,j))/2,side=e=>[...riders(T,v,e)[1]].map(p=>[p,Y(v,p),X(v,p)-X(v,e)]),a=side(i),b=side(j),like=s=>[...new Set(s.map(q=>q[1].toFixed(3)+(Math.abs(q[2])>1e-6?'r':'')))].sort().join(),bent=like(a)===like(b),on=[...a,...b];
    for(const[p,y]of on){const near=bent?on.filter(q=>Math.abs(q[1]-y)<1e-6):[];o[2*p]=num(c+near.reduce((s,q)=>s+q[2],0)/(near.length||1))}return o}
  const d=Math.max(0,(X(v,j)-X(v,i)-slit10())/2);for(const[e,q]of[[i,d],[j,-d]])for(const p of riders(T,v,e)[1])if(Math.abs(X(v,p)-X(v,e))<1e-6)o[2*p]=num(X(v,p)+q);return o}
/* the balances of one weight: its own when it is locked, otherwise worked out from the locked weights beside it */
function stops(T,L,k){if(L[k])return L[k];if(k===10&&T.end)return stops(T,L,9).map(s=>({b:s.b,v:closed(T,s.v)}));const ks=Object.keys(L).map(Number).sort((a,b)=>a-b),lo=ks.filter(x=>x<k).pop(),hi=ks.find(x=>x>k);if(lo===undefined)return L[hi];if(hi===undefined)return L[lo];
  const A=L[lo],B=L[hi],f=(k-lo)/(hi-lo),bs=[...new Set([...A,...B].map(s=>s.b))].sort((a,b)=>a-b),mix=b=>lerp(along(A,b),along(B,b),f),e0=mix(0),n0=neat(T,e0),e1=mix(1),n1=neat(T,e1);
  return bs.map(b=>({b,v:b===0?n0:b===1?n1:mix(b).map((x,j)=>num(x+(1-b)*(n0[j]-e0[j])+b*(n1[j]-e1[j])))}))}
const shape=(T,L,t,b)=>{const x=1+8*t,k=Math.min(10,Math.floor(x+1e-6)),p=along(stops(T,L,k),b);return x-k<1e-5?p:lerp(p,along(stops(T,L,k+1),b),x-k)};

/* the balances of a weight stand half a cube of stem apart: the one nearest to b, and the same for a weight by its number. 1000 has those of 900 */
const snapB=(t,b)=>{t=Math.min(1,t);return t<=0?0:to01((8*t+1-half(8*t+1-b*8*t))/(8*t))},ownB=(k,b)=>snapB((k-1)/8,b);
const onCubes=v=>v.every(x=>Math.abs(2*x-Math.round(2*x))<1e-6);
/* a weight the way it is kept when it is locked: at balances of its own, on whole and half cubes */
function kept(T,L,k){if(L[k])return L[k];const st=stops(T,L,k);if(k===10&&T.end)return st;const bs=k<2?st.map(s=>s.b):[...new Set(st.map(s=>ownB(k,s.b)))].sort((p,q)=>p-q);return bs.map(b=>({b,v:neat(T,along(st,b))}))}

const areaOf=l=>Math.abs(l.reduce((s,p,i)=>{const q=l[(i+1)%l.length];return s+p.x*q.y-q.x*p.y},0))/2;
/* one path for each shape, empty for a shape that is not used here */
function paths(T,v){const out=[];for(const g of T.rings){out[g.s]??='';const l=nodes(T,v,g),n=l.length;if(n<3||areaOf(l)<1e-6&&!l.some(q=>q.a))continue;
    // two corners that want more than the line between them share it
    const cut=j=>{const q=l[j],p=l[(j+n-1)%n],s=l[(j+1)%n],w=ways(p,q,s);let r=Math.abs(q.r);if(!r||!square(w))return null;for(const e of[p,s]){const d=span(q,e),z=Math.abs(e.r);if(r+z>d)r=Math.min(r,d*r/(Math.abs(q.r)+z))}
      if(r<1e-6)return null;const[a,u]=w,t=a[0]*u[1]-a[1]*u[0]>0?1:0;return{r:num(r),a:[num(q.x-r*a[0]),num(q.y-r*a[1])],b:[num(q.x+r*u[0]),num(q.y+r*u[1])],w:q.r>0?t:1-t}};
    const e=cut(n-1);let d='M'+(e?e.b:[l[n-1].x,l[n-1].y]).join(' ');
    l.forEach((q,j)=>{const c=q.a?null:cut(j);if(q.a){const p=l[(j+n-1)%n];d+=`A${num(Math.abs(q.x-p.x))} ${num(Math.abs(q.y-p.y))} 0 0 ${T.arc[q.i].w} ${q.x} ${q.y}`}else d+=c?`L${c.a.join(' ')}A${c.r} ${c.r} 0 0 ${c.w} ${c.b.join(' ')}`:`L${q.x} ${q.y}`});
    out[g.s]+=d+'Z'}
  return out}

/* change a shape in the weight and balance on the screen. where = {w: all weights, b: only this balance} */
const lock=(T,L,k)=>{L[k]=kept(T,L,k)};
function stopAt(T,st,b){let s=st.find(s=>Math.abs(s.b-b)<.012);if(s)return s;const e=along(st,b),v=st.every(s=>onCubes(s.v))?neat(T,e):e;if(st.length===1)st.push({b:1,v:st[0].v.slice()});s=st.find(s=>Math.abs(s.b-b)<.012);if(s)return s;s={b,v};st.push(s);st.sort((p,q)=>p.b-q.b);return s}
/* the states a change lands on */
function reached(T,L,k,b,where){if(!where.w)lock(T,L,k);const out=[];for(const j of where.w?Object.keys(L).map(Number):[k]){if(where.b&&j===1&&k!==1)continue;if(!where.b||j===1)out.push(...L[j]);else{if(L[j].length===1)L[j].push({b:1,v:L[j][0].v.slice()});out.push(stopAt(T,L[j],ownB(j,b)))}}return out}
/* op gets the points of a state and its weight. Returns whether anything moved */
function change(T,L,k,b,op,where){let c=false;for(const s of reached(T,L,k,b,where)){const j=+Object.keys(L).find(j=>L[j].includes(s)),w=fix(T,op(s.v,j)),v=T.follow?T.follow(s.v,w,j):w,u=onCubes(s.v)?neat(T,v):v;if(u.some((x,i)=>Math.abs(x-s.v[i])>1e-4))c=true;s.v=u}return c}

/* what an inner corner needs so that a thin stem holds on to the roof: with a round shoulder over the same stem, stem + corner = shoulder + 1.
   A corner can have a least round (T.least). Below it there is no round at all */
const hollow=(T,i)=>!!T.arc[i]&&(T.arc[i].w===0)!==!!T.white[T.of[i]];
function wants(T,v,i){if(!hollow(T,i))return-1/0;const body=j=>{const a=T.arc[j];return[a.u[0]-a.i[0],a.u[1]-a.i[1]]},c=cornerOf(T,v,i),d=body(i);let m=-1/0;
  for(const k in T.arc){const j=+k,e=body(j),q=cornerOf(T,v,j);if(hollow(T,j)||e[0]!==d[0]||e[1]!==d[1]||!isRound(T,v,j)||Math.abs(q[1]-c[1])>1e-6||(c[0]-q[0])*d[0]<=0)continue;m=Math.max(m,radius(T,v,j)+1-Math.abs(c[0]-q[0]))}return m}
const leastAt=(T,i)=>T.least?.(i)||0,need=(T,v,i)=>{const x=wants(T,v,i);return x<leastAt(T,i)-1e-6?-1/0:x};
/* one number for a measure in every balance of the weight, whatever it was before. Other weights, when they change too, go the same step.
   m = {get, set, lim, i}: i is the corner, when the measure is one */
function level(T,L,k,b,m,x,where){const here=()=>m.get(along(stops(T,L,k),b)),was=here(),d=x-half(was),to=(v,j)=>j===k?x:m.get(v)+d;if(!where.w)lock(T,L,k);
  // a balance of its own where the corner starts to grow for the thin stem. With a least round these are two, half a cube apart: the last sharp one and the first round one
  if(!where.b&&m.i!==undefined)for(const j of where.w?Object.keys(L).map(Number):[k])for(const[p,q]of L[j].slice(1).map((s,n)=>[L[j][n],s])){const min=leastAt(T,m.i),e=wants(T,p.v,m.i),f=wants(T,q.v,m.i),x=to(p.v,j),y=to(q.v,j);if(!isFinite(e)||!isFinite(f))continue;
    for(const[u,w]of Math.max(x,y)<min?[[e-min+.5,f-min+.5],[e-min,f-min]]:[[e-x,f-y]])if(u*w<-1e-6){const at=p.b+(q.b-p.b)*u/(u-w);if(Math.abs(ownB(j,at)-at)<.012)stopAt(T,L[j],ownB(j,at))}}
  const c=change(T,L,k,b,(v,j)=>{const[lo,hi]=m.lim(v);return m.set(v,Math.max(lo,Math.min(hi,where.b||m.i===undefined?to(v,j):Math.max(to(v,j),need(T,v,m.i)))))},where);return c||Math.abs(here()-was)>1e-4}
