/* ---- the points themselves: adding and removing them. All the options and weights of a letter share the same points in the same order,
   so what is new in one state waits in the others with no size, and nothing there looks different ----
   L is a letter: {w, sh, q, nm, o, ms, ix, kd, e10}. sh: shapes, q: which of them are white, nm: their names, o: the options, ms and ix: which measures it has and where their points went,
   kd: which row of the shared table a corner belongs to, e10: the white that closes at 1000. */
const bare=l=>{const T=mkST(l.w,l.sh,l.q);if(l.e10)T.end=l.e10;return T};
const everyState=(l,f)=>{for(const o of l.o)for(const k in o.L)for(const s of o.L[k])f(s,o,+k)};
/* plan = {sh, q, from, at}: the new shapes, for every new point the old one it came from (or -1), and at(v, mine) → [x,y,r] of every new point */
function rebuild(l,plan,mine=new Set){
  everyState(l,s=>{const p=plan.at(s.v,mine.has(s));s.v=[...p.flatMap(q=>[num(q[0]),num(q[1])]),...p.map(q=>num(q[2]||0))]});
  l.sh=plan.sh;l.q=plan.q||l.q;const to=i=>i<0?-1:plan.from.indexOf(i);if(l.ix)l.ix=l.ix.map(to);
  if(l.kd)l.kd=l.kd.map(([r,...p])=>[r,...p.map(to)]).filter(q=>!q.includes(-1));if(l.e10){l.e10=l.e10.map((p,k)=>k<2?to(p):p);if(l.e10.includes(-1))delete l.e10}return bare(l)}
const keep=(T,v,i)=>[X(v,i),Y(v,i),R(T,v,i)],bend=(T,i)=>{const a=T.arc[i];return a?[0,0,a.w,a.h?a.i[0]:a.u[0],a.h?a.u[1]:a.i[1]]:[0,0]};
/* replaces ring g by a list of [old point or -1, how it is joined] */
function withRing(l,T,g,list){const sh=l.sh.map(rs=>rs.slice()),from=[];let r=0;for(const x of T.rings){const k=T.rings.filter(y=>y.s===x.s).indexOf(x);if(x===g){sh[g.s][k]=list.map(e=>e[1]);from.push(...list.map(e=>e[0]))}else for(let j=0;j<x.n;j++)from.push(x.o+j)}return{sh,from}}
const ringAt=(T,i)=>T.rings.find(g=>i>=g.o&&i<g.o+g.n);

/* a step in the middle of a line: the second half moves by one cube, to the side that takes ink or white away from the shape */
function addStep(l,i,mine){const T=bare(l),g=ringAt(T,i),list=[];for(let j=0;j<g.n;j++){const k=g.o+j;if(k===i)list.push([-1,[0,0]],[-1,[0,0]]);list.push([k,bend(T,k)])}
  const{sh,from}=withRing(l,T,g,list),n=from.indexOf(i),skew=[];everyState(l,s=>{if(slanted(T,s.v,i))skew.push(s)});
  // on a slanted line in any state the middle stays exact, so nothing bends there or on the way to it
  const mid=v=>[0,1].map(k=>{const a=v[2*T.p[i]+k],b=v[2*i+k];return Math.abs(b-a)>1&&!skew.length?Math.round((a+b)/2):(a+b)/2});
  const T2=rebuild(l,{sh,from,at:v=>from.map(j=>j<0?[...mid(v),0]:keep(T,v,j))}),ring=ringAt(T2,n),A=v=>areaOf(nodes(T2,v,ring));
  // a line shorter than a cube has no room for a step
  for(const s of mine){if(apart(s.v,T2.p[n-1],n)<1-1e-6)continue;const k=flat(T2,s.v,n)?1:0,v0=s.v,push=d=>{const v=moveEdge(T2,v0,n,d,1);v[2*(n-1)+k]=num(v0[2*(n-1)+k]+d);return v};const c=[push(1),push(-1)].sort((a,b)=>A(a)-A(b));s.v=c[0]}
  return n}

/* points that no state needs any more */
function tidy(l){
  for(let again=1;again;){again=0;const T=bare(l),V=[];everyState(l,s=>V.push(s.v));
    // a shape that is empty everywhere
    const gone=l.sh.map((_,s)=>V.every(v=>!paths(T,v)[s])),s=gone.indexOf(true);if(s>=0&&l.sh.length>1){dropShape(l,s);again=1;continue}
    for(const g of T.rings){if(g.n<4)continue;const i=Array.from({length:g.n},(_,j)=>g.o+j).find(i=>{const p=T.p[i],n=T.nx[i];
        if(T.arc[n]&&V.some(v=>isRound(T,v,n))||T.arc[i]&&V.some(v=>isRound(T,v,i)))return false;
        return V.every(v=>{if(R(T,v,i))return false;const ax=X(v,i)-X(v,p),ay=Y(v,i)-Y(v,p),bx=X(v,n)-X(v,i),by=Y(v,n)-Y(v,i);return Math.abs(ax*by-ay*bx)<1e-6&&ax*bx+ay*by>-1e-9})});
      if(i===undefined)continue;const list=[];for(let j=0;j<g.n;j++){const k=g.o+j;if(k===i)continue;list.push([k,k===T.nx[i]?[0,0]:bend(T,k)])}
      const{sh,from}=withRing(l,T,g,list);rebuild(l,{sh,from,at:v=>from.map(j=>keep(T,v,j))});again=1;break}}
  return bare(l)}

/* a line goes away: it moves until it meets the nearest line beside it. A corner goes away with its shorter side */
function erase(T,v,t,i){
  if(t==='c'||t==='p'&&R(T,v,i))return setR(T,v,i,0);
  if(t==='p'&&T.arc[i]&&isRound(T,v,i))return setR(T,v,i,0);if(t==='p'&&T.arc[T.nx[i]]&&isRound(T,v,T.nx[i]))return setR(T,v,T.nx[i],0);
  const g=ringAt(T,i),l=nodes(T,v,g),n=l.length,at=j=>l[(j+2*n)%n];if(n<4)return v;let k=l.findIndex(q=>q.i===i);
  if(k<0){const p=l.findIndex(q=>Math.abs(q.x-X(v,i))+Math.abs(q.y-Y(v,i))<1e-6);k=p>=0?p:t==='e'?l.findIndex((q,j)=>{const a=at(j-1);return!q.a&&Math.abs((q.x-a.x)*(Y(v,i)-a.y)-(q.y-a.y)*(X(v,i)-a.x))<1e-6&&(X(v,i)-a.x)*(X(v,i)-q.x)+(Y(v,i)-a.y)*(Y(v,i)-q.y)<=1e-6}):-1}
  if(k<0)return v;const len=j=>span(at(j-1),at(j)),to=(j,far)=>{const e=at(j).i,q=flat(T,v,e)?1:0;return moveEdge(T,v,e,num((q?far.y:far.x)-v[2*e+q]))};
  if(t==='e'){for(const j of[k-1,k+1])if(at(j).a)return erase(T,setR(T,v,at(j).i,0),'e',i);return len(k-1)<=len(k+1)?to(k,at(k-2)):to(k,at(k+1))}
  return len(k)<=len(k+1)?to(k+1,at(k-1)):to(k,at(k+1))}

/* more shapes */
function addShape(l,pts,white,mine,wait){const T=bare(l),m=pts.length,from=[...Array(T.N).keys(),...Array(m).fill(-1)];
  rebuild(l,{sh:[...l.sh,[pts.map(()=>[0,0])]],q:[...l.sh.map((_,s)=>l.q?.[s]?1:0),white?1:0],from,at:(v,me)=>[...Array(T.N).keys()].map(j=>keep(T,v,j)).concat(me?pts.map(p=>[...p,0]):Array(m).fill([...wait(v),0]))},mine);if(l.nm)l.nm.push('');return l.sh.length-1}
function dropShape(l,s){const T=bare(l),from=[...Array(T.N).keys()].filter(i=>T.of[i]!==s),sh=l.sh.filter((_,j)=>j!==s),q=l.sh.map((_,j)=>l.q?.[j]?1:0).filter((_,j)=>j!==s);rebuild(l,{sh,q,from,at:v=>from.map(j=>keep(T,v,j))});if(l.nm)l.nm.splice(s,1)}
const ofShape=(T,s)=>[...Array(T.N).keys()].filter(i=>T.of[i]===s);
/* a curve bends the other way, in every weight where it has a size */
function turnArc(l,i){const T=bare(l);let c=0;l.sh=spelled(l.sh).map(rs=>rs.map(r=>r.map(q=>c++===i&&q[2]!=null?[q[0],q[1],1-q[2],q[3],q[4]]:q)));return bare(l)}
/* empty cubes on one side, or fewer */
function widen(l,side,d){l.w+=d;if(side==='l'){const T=bare(l);everyState(l,s=>{s.v=s.v.map((x,j)=>j<2*T.N&&j%2===0?num(x+d):x)});if(l.sk)l.sk.x=num((l.sk.x||0)+d)}}

/* the pen: a path that leaves a line of a ring and comes back to it. In the states it is not meant for, its points lie flat on the line.
   a and b are the lines where it starts and ends. Returns false when it closes nothing */
function splice(l,path,a,b,mine,sample){
  const T=bare(l),g=ringAt(T,a);if(ringAt(T,b)!==g)return false;const n=g.n;let best=null;
  const cross=(v,e,p)=>{const k=flat(T,v,e)?1:0,q=p.slice();q[k]=v[2*e+k];return q};
  for(const[p,e1,e2]of[[path,a,b],[path.slice().reverse(),b,a]]){let list,pos;const m=p.length,new_=p.map(()=>[-1,[0,0]]);
    // where the line is too short for the path, as at a balance where the stem is thin, the new points wait too
    const holds=v=>[[p[0],e1],[p[m-1],e2]].every(([q,e])=>{const k=flat(T,sample,e)?0:1,s=v[2*T.p[e]+k],z=v[2*e+k];return flat(T,v,e)===(k===0)&&q[k]>=Math.min(s,z)-1e-6&&q[k]<=Math.max(s,z)+1e-6});
    const mineAt=v=>p.map((q,j)=>j===0?cross(v,e1,q):j===m-1?cross(v,e2,q):q);
    if(e1===e2){const A=p[0],B=p[m-1],f=v=>flat(T,v,e1)?0:1,k=f(sample),dir=sgn(sample[2*e1+k]-sample[2*T.p[e1]+k]);if((B[k]-A[k])*dir<=0)continue;
      list=[];for(let j=0;j<n;j++){const i=g.o+j;if(i===e1)list.push(...new_);list.push([i,bend(T,i)])}
      pos=(v,mine)=>{const me=mine&&holds(v),P=me?mineAt(v):p.map(q=>{const s=[X(v,T.p[e1]),Y(v,T.p[e1])],z=[X(v,e1),Y(v,e1)],c=Math.min(Math.max(s[k],z[k]),Math.max(Math.min(s[k],z[k]),q[k])),f=z[k]===s[k]?0:(c-s[k])/(z[k]-s[k]);return s.map((x,j)=>x+f*(z[j]-x))});let c=0;return list.map(x=>x[0]<0?[...P[c++],0]:keep(T,v,x[0]))}
    }else{// between the two lines the old points gather where the path ends
      const mid=[];for(let i=e1;i!==e2;i=T.nx[i])mid.push(i);const rest=[];for(let i=e2;i!==e1;i=T.nx[i])rest.push(i);
      const seq=[...new_,...mid.map(i=>[i,bend(T,i)]),...rest.map(i=>[i,bend(T,i)])];pos=(v,mine)=>{const me=mine&&holds(v),P=me?mineAt(v):p.map(()=>[X(v,e1),Y(v,e1)]);let c=0;return seq.map(x=>x[0]<0?[...P[c++],0]:me&&mid.includes(x[0])?[...P[m-1],0]:keep(T,v,x[0]))};list=seq}
    const{sh,from}=withRing(l,T,g,list),place=(v,me)=>{const o=[];for(const x of T.rings)if(x===g)o.push(...pos(v,me));else for(let j=0;j<x.n;j++)o.push(keep(T,v,x.o+j));return o};
    const T2=mkST(l.w,sh,l.q),flatV=(q=>[...q.flatMap(z=>[z[0],z[1]]),...q.map(z=>z[2]||0)])(place(sample,true)),size=areaOf(nodes(T2,flatV,T2.rings[T.rings.indexOf(g)]));
    if(!best||size>best.size)best={sh,from,at:place,size}}
  const now=areaOf(nodes(T,sample,g));if(!best||best.size<.2||Math.abs(best.size-now)<1e-6)return false;rebuild(l,best,mine);return true}
