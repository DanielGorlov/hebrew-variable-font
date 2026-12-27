/* ---- the shared measures (spec, chapters 5 and 9): one table for all the letters, one number for each weight ----
   The points of a letter stay the only truth. A change in the table moves what sits on it, in this weight and in every balance. A corner with another number is an exception, and stays */
const ROWS=[['sh','כתף',.5],['up','פינה פנימית למעלה',.5],['lo','פינה פנימית למטה',.5],['leg','עיגול מעל כף רגל',.5],['big','עיגול גדול',.5],['slit','רוחב חריץ',1],['foot','גובה רגל',1],['open','גובה פתח',.5],['roof','עובי גג',1]],HEEL=['heel','פינה פנימית של הרגל',.5],KINDS=[...ROWS.slice(0,3),HEEL,...ROWS.slice(3,5)];
let MT={sh:[3,3,3,3,3,3,3,3,3,3],up:[3,3,3,3,3,3,2,1,0,0],lo:[2,2.5,3,3,3,3,2,1,0,0],leg:[2,2,2,2,2,2,2,1,0,0],big:[3,3,3,3,3,3,3,3,3,3],slit:[3,2,1,1,1,1,1,1,1,1],foot:[1,2,3,4,5,6,7,8,8,8],open:FORMULA.OPEN.slice(),roof:[2,2,2,2,2,2,2,2,2,2]};
/* the least round of the upper inner corner of ח (spec, chapters 5 and 9): where a thin stem asks for less, the corner stays sharp */
const LEAST={up:{'ח':1}},leastOf=(n,i)=>LEAST[kindOf(n,i)]?.[n]||0;
const putTable=d=>{for(const[r]of ROWS){const a=d?.v?.[r];if(Array.isArray(a)&&a.length===10&&a.every(x=>typeof x==='number'&&x>=0&&x<=15))MT[r]=a.slice()}};
const tableLim=r=>r==='slit'?[1,9]:r==='foot'||r==='open'?[1,12]:r==='roof'?[1,6]:[0,8];
/* the inner corner of the foot has no number of its own: what the right stem and the foot have above one cube, together, and never more than the upper corner across the space, or than the slit leaves of the space. top is that corner */
const heelParts=n=>{const m=meas(n),p=['r','f','l','s'].map(i=>m.find(q=>q.id===i));return p.every(Boolean)?p:null},heel=(n,v,k,top=MT.up[k-1])=>{const[r,f,l,s]=heelParts(n).map(m=>m.get(v));return num(Math.max(0,Math.min(top,r+f-2,M[n].w-r-l-s)))};
/* the number the table gives for a corner, in one state */
const tabled=(r,n,v,k)=>r==='heel'?heel(n,v,k):MT[r][k-1],ruled=(n,i)=>{const r=kindOf(n,i);return r==='heel'&&!heelParts(n)?'':r},kindsOf=n=>heelParts(n)?KINDS:KINDS.filter(q=>q!==HEEL);
const shared=()=>ROWS.map(([r,n,s])=>({id:'t-'+r,n,r,s,even:1,get:(v,k=K())=>MT[r][k-1],lim:()=>tableLim(r)})),handles=()=>[...marked(),...meas(),...shared()],
/* the row of that corner in the panel: its numbers by the balance on the screen, and nothing to drag */
heelRow=()=>heelParts(S.n)?[{id:'t-heel',n:HEEL[1],r:'heel',calc:1,note:'גזע ימין ועוד רגל, פחות 2. לא יותר מהפינה למעלה.',get:(v,k=K())=>heel(S.n,v,k)}]:[],tableRows=()=>shared().flatMap(m=>m.r==='lo'?[m,...heelRow()]:[m]);
/* the lower guide line stands on top of the foot, and the blue one under the opening of נ and כ, which begins at the roof. a is the opening, R the roof */
const lineAt=k=>15-MT.foot[k-1],openLine=(k,a=MT.open[k-1],R=MT.roof[k-1])=>Math.min(14,R+a);

/* what a letter has in a row of the table, as measures. The slit is the measure of the letter, or the distance between two lines: the one that moves and the one that stays */
const kindOf=(n,i)=>M[n]?.kd?.find(q=>q[0]!=='slit'&&q[1]===i)?.[0]||'';
function rowOf(n,r){if(r==='heel'&&!heelParts(n))return[];const st=T[n],q=(M[n].kd||[]).filter(q=>q[0]===r);if(r!=='slit')return q.map(q=>Rm(st,'',q[1]));const m=meas(n).find(m=>m.id==='s');if(m)return[m];
  return q.map(([,i,j])=>({get:v=>Math.abs(X(v,i)-X(v,j)),set:(v,x)=>moveEdge(st,v,i,(x-Math.abs(X(v,i)-X(v,j)))*sgn(X(v,i)-X(v,j))),lim:()=>[1,9]}))}
/* what the number of the table means in one state: a thin stem needs a rounder corner to hold on to the roof, and a corner has only so much room */
const due=(st,m,v,x)=>{const[a,z]=m.lim(v);return Math.max(a,Math.min(z,m.i===undefined?x:Math.max(x,need(st,v,m.i))))};
const sits=(st,m,v,x)=>Math.abs(m.get(v)-due(st,m,v,x))<.01;
/* a corner that is sharp here is not a big round with another number, and a slit that has closed is not a narrow one: neither is an exception */
const absent=(r,m,v)=>(r==='big'||r==='slit')&&m.get(v)<.01;
/* the exceptions of a row in one weight, in the letters where that weight is locked */
const strays=(r,k)=>[...ABC].flatMap(n=>{const l=M[n]&&opt('font',n).L[k];return!l?[]:rowOf(n,r).flatMap(m=>{const x=[...new Set(l.filter(s=>!absent(r,m,s.v)&&!sits(T[n],m,s.v,tabled(r,n,s.v,k))).map(s=>r1(m.get(s.v))))];return x.length?[{n,i:m.i,x}]:[]})});
const offTable=v=>{const i=S.sel?.i,r=S.sel?.t==='c'&&i<T[S.n].N&&ruled(S.n,i);const m=r&&Rm(T[S.n],'',i);return!!r&&!absent(r,m,v)&&!sits(T[S.n],m,v,tabled(r,S.n,v,K()))};
function setKind(r){const i=S.sel?.i,l=M[S.n];if(S.sel?.t!=='c')return;remember('');l.kd=(l.kd||[]).filter(q=>q[0]==='slit'||q[1]!==i);if(r)l.kd.push([r,i]);tie(S.n);save();go()}

/* a level line of the letter goes from row a to row b, with the curves that end level on it. Of the foot only what shows, of the roof also what lies under it */
function lineTo(n,v,a,b,all){const st=T[n],on=i=>Math.abs(Y(v,i)-a)<1e-6,go=new Set,vis=edgeOf(n,v,-1);
  if(all)for(let i=0;i<st.N;i++){if(on(i))go.add(i)}else for(const i of vis.e)if(on(i)&&flat(st,v,i)&&!slanted(st,v,i))for(const j of riders(st,v,i)[1])go.add(j);
  for(const k in st.arc){const i=+k,A=st.p[i],q=st.arc[i];if(!isRound(st,v,i))continue;for(const[e,level,way]of[[i,q.u[0],'nx'],[A,q.i[0],'p']])if(level&&on(e)&&(all||vis.p.has(e))){go.add(i);go.add(A);for(let j=st[way][e];apart(v,j,e)<1e-6&&!go.has(j);j=st[way][j])go.add(j)}}
  return go.size?fix(st,mv(v,[...go],1,b-a)):v}
/* the corner of the foot follows its stem and its foot, as long as it sat on its number before. a and b are one state before and after a change */
function follow(n,a,b,k){const st=T[n],m=rowOf(n,'heel')[0];if(!m)return b;const p=due(st,m,a,heel(n,a,k)),q=due(st,m,b,heel(n,b,k));return Math.abs(p-q)<1e-6||Math.abs(m.get(a)-p)>.01?b:fix(st,m.set(b,q))}
function rowTo(n,r,k,a,b){const o=opt('font',n),L=o.L,st=T[n],was=JSON.stringify(L[k]);if(!L[k])return;const h=rowOf(n,'heel')[0],off=h?L[k].filter(s=>!sits(st,h,s.v,heel(n,s.v,k,r==='up'?a:undefined))):[];
  /* a letter that is open to the side has a blue line and no orange one. The roof takes the blue line along */
  const side=!!FORMULA.SIDE[n];if(side?r==='foot':r==='open')return;
  if(r==='foot')for(const s of L[k])s.v=lineTo(n,s.v,15-a,15-b);
  else if(r==='open')for(const s of L[k])s.v=lineTo(n,s.v,openLine(k,a),openLine(k,b));
  else if(r==='roof')for(const s of L[k]){s.v=lineTo(n,s.v,a,b,true);if(side)s.v=lineTo(n,s.v,openLine(k,undefined,a),openLine(k,undefined,b))}
  else for(const m of rowOf(n,r)){const on=L[k].filter(s=>sits(st,m,s.v,a));if(!on.length)continue;if(on.length===L[k].length)level(st,L,k,L[k][0].b,m,b,{w:false,b:false});else for(const s of on)s.v=fix(st,m.set(s.v,due(st,m,s.v,b)))}
  if(h)for(const s of L[k])if(!off.includes(s))s.v=fix(st,h.set(s.v,due(st,h,s.v,heel(n,s.v,k))));
  if(JSON.stringify(L[k])!==was)(o.fr??={})[k]=''}
/* a row of changes to one number starts each time from the letters as they were before the first of them. So a number that is only passed on the way takes no exception along, and going back is exact */
let run=null;
function setShared(r,x){stop();onStep();const k=K(),ks=S.allW?WTS:[k],id=[r,k,...ks].join();if(run?.id!==id||run.now!==JSON.stringify([M,MT]))run={id,M:copy(M),MT:copy(MT)};
  const from=j=>run.MT[r][j-1],to=j=>{const[a,z]=tableLim(r);return num(Math.max(a,Math.min(z,from(j)+x-from(k))))};if(ks.every(j=>to(j)===MT[r][j-1]))return;
  remember('t'+id,'*');const was={};for(const n in M)was[n]=JSON.stringify(M[n]);M=copy(run.M);MT=copy(run.MT);
  for(const j of ks){const a=from(j),b=to(j);MT[r][j-1]=b;if(a!==b)for(const n in M)rowTo(n,r,j,a,b)}
  run.now=JSON.stringify([M,MT]);for(const n in M)if(JSON.stringify(M[n])!==was[n])save(n);pushSet('measures');go()}
