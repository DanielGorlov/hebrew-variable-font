/* ---- what shows while a letter is edited (spec, chapter 9): thin marks as in vector programs, of one size on the screen whatever the size of the letter ----
   The edge of the shape is a thin line, a corner is a square, and the place where a straight line turns into a curve is a circle. What is marked is full. What the mouse is over shows before the press */
/* the curve of a corner, just as the ink has it. The way in is sideways or upright, so each of the two reaches goes to its own radius */
function curveOf(st,v,i){const c=cornerOf(st,v,i),[a,u]=dirs(st,v,i),A=st.arc[i],[p,q]=A?reach(st,v,i):[radius(st,v,i),radius(st,v,i)],t=a[0]*u[1]-a[1]*u[0]>0?1:0,[x,y]=a[0]?[p,q]:[q,p];
  return Math.max(p,q)<1e-6?'':`M${c[0]-a[0]*p} ${c[1]-a[1]*p}A${x||.01} ${y||.01} 0 0 ${A?A.w:R(st,v,i)<0?1-t:t} ${c[0]+u[0]*q} ${c[1]+u[1]*q}`}
/* places along that curve, from its start to its end */
const alongBend=(st,v,i,m=16)=>{const c=cornerOf(st,v,i),{i:a,u}=st.arc[i],[p,q]=reach(st,v,i);return Array.from({length:m+1},(_,j)=>{const t=j/m*Math.PI/2,x=p*(1-Math.sin(t)),y=q*(1-Math.cos(t));return[c[0]-a[0]*x+u[0]*y,c[1]-a[1]*x+u[1]*y]})};
/* does the outline run on in the same direction through a point where a curve begins or ends */
function smooth(st,v,i){const n=around(st,v,i);if(!n||!n.q.a&&!n.s.a)return false;const way=(p,q)=>[sgn(q.x-p.x),sgn(q.y-p.y)];return String(n.q.a?st.arc[n.q.i].u:way(n.p,n.q))===String(n.s.a?st.arc[n.s.i].i:way(n.q,n.s))}
/* a mark on a place. c: o round, on full, hot under the mouse, far a corner that stands away from its own curve. Its size and its exact place are given by fitMarks, on the screen */
const spot=(x,y,c='')=>`<rect class="pt ${c}" data-p="${x} ${y}"/>`,thinLine=(d,c='')=>d?`<path class="mk ${c}" d="${d}"/>`:'';
/* one thing on the letter: a line, a curve, or a point */
function markOf(n,v,s,c=''){const st=T[n];if(!s||s.i>=st.N&&s.t!=='s')return'';if(s.t==='e')return thinLine(`M${X(v,st.p[s.i])} ${Y(v,st.p[s.i])}L${X(v,s.i)} ${Y(v,s.i)}`,c);if(s.t==='s')return thinLine(paths(st,v)[s.i],c);
  if(s.t==='c')return thinLine(curveOf(st,v,s.i),c)||spot(...cornerOf(st,v,s.i),'o ring');return spot(X(v,s.i),Y(v,s.i),(smooth(st,v,s.i)?'o ':'')+c)}
/* the edge goes under the ink, so only the half of it that is outside shows, and lines that the ink covers do not */
const edgeLine=(n,v)=>`<g class="edge">${paths(T[n],v).map(d=>d&&`<path d="${d}"/>`).join('')}</g>`;
function marks(n,v){const st=T[n],s=S.sel,every=editing();let o='';if(S.shp>=0&&paths(st,v)[S.shp])o+=`<path class="mk shp ${s?.t==='s'?'on':''}" d="${paths(st,v)[S.shp]}"/>`;if(s&&s.t!=='s')o+=s.t==='p'&&every?'':markOf(n,v,s,'on');if(!every)return o;
  const vis=edgeOf(n,v),at=new Map,put=(x,y,c)=>{const k=num(x)+' '+num(y),a=at.get(k)||[];at.set(k,[...new Set([...a,...c])])};
  if(S.tool==='round'){for(let i=0;i<st.N;i++)if(canRound(st,v,i)&&(vis.p.has(i)||st.arc[i]&&vis.p.has(st.p[i])))put(...middle(st,v,i),['o','big',...(s?.t==='c'&&s.i===i?['on']:[])])}
  else{const ends=s&&(s.t==='e'||s.t==='c'&&st.arc[s.i])?[s.i,st.p[s.i]]:s?.t==='p'?[s.i]:[];for(const i of new Set([...vis.p,...ends]))put(X(v,i),Y(v,i),R(st,v,i)?['o','far']:[...(smooth(st,v,i)?['o']:[]),...(ends.includes(i)?['on']:[])])}
  return o+[...at].map(([k,c])=>spot(...k.split(' '),c.join(' '))).join('')+'<g id="hv"></g>'}

/* sizes on the screen, in pixels, with the line around them. A finger needs more */
const SIZE={'':6.5,far:4,big:8,hot:8.5,ring:10},coarse=matchMedia('(pointer:coarse)');
/* every mark gets whole pixels of the screen, so its sides are sharp: an even number of them, with its middle on the edge of the shape. A thin line fills the pixel beside its place, for the same reason */
function fitMarks(){const s=$('boards').querySelector('.bd.on>svg'),z=devicePixelRatio||1,b=Math.max(1,Math.round(z));document.documentElement.style.setProperty('--hair',b/z+'px');if(!s)return;const m=s.getScreenCTM(),u=1/(m.a*z),small=m.a<10?.75:1,on=(x,o)=>(Math.round((x*m.a+o)*z-.02)/z-o)/m.a,h=b%2?u/2:0;
  for(const e of s.querySelectorAll('.hl')){const x=e.dataset.x;e.setAttribute('transform',`translate(${x?on(+x,m.e)-x+h:h} ${h})`)}
  for(const e of s.querySelectorAll('.pt')){const c=e.classList,[x,y]=e.dataset.p.split(' '),k=Object.keys(SIZE).find(k=>k&&c.contains(k))||'',w=2*Math.round(SIZE[k]*(coarse.matches?1.4:small)*z/2),r=(w-b)*u;
    for(const[a,q]of[['x',on(+x,m.e)-r/2],['y',on(+y,m.f)-r/2],['width',r],['height',r],['rx',c.contains('o')?r/2:0],['stroke-width',b*u]])e.setAttribute(a,q)}}
/* a large letter stands on the pixels of the screen: a cube is a whole number of them (see boards) and so is the place of the picture, so the straight sides of the ink are sharp */
function onPixels(){const s=$('boards').querySelector('.one .bd.on>svg');if(!s)return;const z=devicePixelRatio||1,q=s.getBoundingClientRect(),b=s.parentElement.style;b.left=(Math.round(q.x*z)-q.x*z)/z+'px';b.top=(Math.round(q.y*z)-q.y*z)/z+'px'}

/* the mouse over the letter that is being edited */
let hov='';
const CUR={p:'move',s:'move',c:'pointer'};
function hover(h,v){const st=T[S.n],k=h?h.t+h.i:'',g=$('hv'),s=$('boards').querySelector('.bd.on>svg');if(s)s.style.cursor=S.tool==='pen'||S.tool==='rect'?'crosshair':!h?'default':h.t==='e'?slanted(st,v,h.i)?'default':flat(st,v,h.i)?'ns-resize':'ew-resize':CUR[h.t];
  if(!g||hov===k&&g.children.length===(k?1:0))return;hov=k;const same=h&&S.sel?.t===h.t&&S.sel.i===h.i;g.innerHTML=!h||same||h.t==='s'?'':S.tool==='round'?spot(...middle(st,v,h.i),'o hot'):markOf(S.n,v,h,'hot');fitMarks()}
