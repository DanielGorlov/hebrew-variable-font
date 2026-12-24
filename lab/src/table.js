/* ---- the shared measures (spec, chapters 5 and 10): one table for all the letters, one number for each weight ----
   The points of a letter stay the only truth. A change in the table moves what sits on it, in this weight and in every balance. A corner with another number is an exception, and stays */
const ROWS=[['sh','כתף',.5],['up','פינה פנימית למעלה',.5],['lo','פינה פנימית למטה',.5],['leg','עיגול מעל כף רגל',.5],['big','עיגול גדול',.5],['slit','רוחב חריץ',1],['foot','גובה רגל',1],['roof','עובי גג',1]],KINDS=ROWS.slice(0,5);
let MT={sh:[3,3,3,3,3,3,3,3,3,3],up:[3,3,3,3,3,3,2,1,0,0],lo:[0,2,3,3,3,3,2,1,0,0],leg:[2,2,2,2,2,2,2,2,2,2],big:[4,4,4,4,4,4,4,4,4,4],slit:[3,2.5,1,1,1,1,1,1,1,.25],foot:[1,2,3,4,5,6,7,8,7,7],roof:[2,2,2,2,2,2,2,2,2,2]};
const putTable=d=>{for(const[r]of ROWS){const a=d?.v?.[r];if(Array.isArray(a)&&a.length===10&&a.every(x=>typeof x==='number'&&x>=0&&x<=15))MT[r]=a.slice()}};
/* the 1000 has a slit of its own, by quarters */
const tableLim=(r,k)=>r==='slit'?k===10?[.25,1]:[1,9]:r==='foot'?[1,12]:r==='roof'?[1,6]:[0,8];
const shared=()=>ROWS.map(([r,n,s])=>({id:'t-'+r,n,r,s:r==='slit'&&K()===10?.25:s,even:1,get:(v,k=K())=>MT[r][k-1],lim:()=>tableLim(r,K())})),handles=()=>[...marked(),...meas(),...shared()];
/* the lower guide line stands on top of the foot */
const lineAt=k=>15-MT.foot[k-1];

/* what a letter has in a row of the table, as measures. The slit is the measure of the letter, or the distance between two lines: the one that moves and the one that stays */
const kindOf=(n,i)=>M[n]?.kd?.find(q=>q[0]!=='slit'&&q[1]===i)?.[0]||'';
function rowOf(n,r){const st=T[n],q=(M[n].kd||[]).filter(q=>q[0]===r);if(r!=='slit')return q.map(q=>Rm(st,'',q[1]));const m=meas(n).find(m=>m.id==='s');if(m)return[m];
  return q.map(([,i,j])=>({get:v=>Math.abs(X(v,i)-X(v,j)),set:(v,x)=>moveEdge(st,v,i,(x-Math.abs(X(v,i)-X(v,j)))*sgn(X(v,i)-X(v,j))),lim:()=>[1,9]}))}
/* what the number of the table means in one state: a thin stem needs a rounder corner to hold on to the roof, and a corner has only so much room */
const due=(st,m,v,x)=>{const[a,z]=m.lim(v);return Math.max(a,Math.min(z,m.i===undefined?x:Math.max(x,need(st,v,m.i))))};
const sits=(st,m,v,x)=>Math.abs(m.get(v)-due(st,m,v,x))<.01;
/* the exceptions of a row in one weight, in the letters where that weight is locked */
const strays=(r,k)=>[...ABC].flatMap(n=>{const l=M[n]&&opt('font',n).L[k];return!l?[]:rowOf(n,r).flatMap(m=>{const x=[...new Set(l.filter(s=>!sits(T[n],m,s.v,MT[r][k-1])).map(s=>r1(m.get(s.v))))];return x.length?[{n,i:m.i,x}]:[]})});
const offTable=v=>{const i=S.sel?.i,r=S.sel?.t==='c'&&i<T[S.n].N&&kindOf(S.n,i);return!!r&&!sits(T[S.n],Rm(T[S.n],'',i),v,MT[r][K()-1])};
function setKind(r){const i=S.sel?.i,l=M[S.n];if(S.sel?.t!=='c')return;remember('');l.kd=(l.kd||[]).filter(q=>q[0]==='slit'||q[1]!==i);if(r)l.kd.push([r,i]);save();go()}

/* a level line of the letter goes from row a to row b, with the curves that end level on it. Of the foot only what shows, of the roof also what lies under it */
function lineTo(n,v,a,b,all){const st=T[n],on=i=>Math.abs(Y(v,i)-a)<1e-6,go=new Set,vis=edgeOf(n,v,-1);
  if(all)for(let i=0;i<st.N;i++){if(on(i))go.add(i)}else for(const i of vis.e)if(on(i)&&flat(st,v,i)&&!slanted(st,v,i))for(const j of riders(st,v,i)[1])go.add(j);
  for(const k in st.arc){const i=+k,A=st.p[i],q=st.arc[i];if(!isRound(st,v,i))continue;for(const[e,level,way]of[[i,q.u[0],'nx'],[A,q.i[0],'p']])if(level&&on(e)&&(all||vis.p.has(e))){go.add(i);go.add(A);for(let j=st[way][e];apart(v,j,e)<1e-6&&!go.has(j);j=st[way][j])go.add(j)}}
  return go.size?fix(st,mv(v,[...go],1,b-a)):v}
function rowTo(n,r,k,a,b){const o=opt('font',n),L=o.L,st=T[n],was=JSON.stringify(L[k]);if(!L[k])return;
  if(r==='foot'||r==='roof')for(const s of L[k])s.v=r==='roof'?lineTo(n,s.v,a,b,true):lineTo(n,s.v,15-a,15-b);
  else for(const m of rowOf(n,r)){const on=L[k].filter(s=>sits(st,m,s.v,a));if(!on.length)continue;if(on.length===L[k].length)level(st,L,k,L[k][0].b,m,b,{w:false,b:false});else for(const s of on)s.v=fix(st,m.set(s.v,due(st,m,s.v,b)))}
  if(JSON.stringify(L[k])!==was)(o.fr??={})[k]=''}
/* a row of changes to one number starts each time from the letters as they were before the first of them. So a number that is only passed on the way takes no exception along, and going back is exact */
let run=null;
function setShared(r,x){stop();onStep();const k=K(),ks=S.allW?WTS.filter(j=>r!=='slit'||k===10||j<10):[k],id=[r,k,...ks].join();if(run?.id!==id||run.now!==JSON.stringify([M,MT]))run={id,M:copy(M),MT:copy(MT)};
  const from=j=>run.MT[r][j-1],to=j=>{const[a,z]=tableLim(r,j);return num(Math.max(a,Math.min(z,from(j)+x-from(k))))};if(ks.every(j=>to(j)===MT[r][j-1]))return;
  remember('t'+id,'*');const was={};for(const n in M)was[n]=JSON.stringify(M[n]);M=copy(run.M);MT=copy(run.MT);
  for(const j of ks){const a=from(j),b=to(j);MT[r][j-1]=b;if(a!==b)for(const n in M)rowTo(n,r,j,a,b)}
  run.now=JSON.stringify([M,MT]);for(const n in M)if(JSON.stringify(M[n])!==was[n])save(n);pushSet('measures');go()}
