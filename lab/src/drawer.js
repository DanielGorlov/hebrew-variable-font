/* ---- the panel below the letter (spec, chapter 10): the table of the comparison, for the letter that is edited. The first row is always the state he is in, at all the weights, and it follows the editing.
   Dragging the panel up shows the other balances. Only to look at: a press takes the letter to that state ---- */
const TABS=[['all','כל המצבים'],['vs','אות מול אות'],['ba','לפני ואחרי'],['word','במילה']];
if(!TABS.some(q=>q[0]===S.tab))S.tab=S.tab==='c'?'vs':'all';
const withs=()=>[S.n,...drawn().filter(n=>n!==S.n&&S.cmp.n.includes(n))],known=r=>r==='last'?!!past.length:!!STATES[r];
function drawHead(){if(document.activeElement?.id==='wordL')return;const c=S.cmp,l=M[S.n]?numsFor(S.tab==='vs'?withs():[S.n]):[],t=S.tab;
  $('drawH').innerHTML=seg('tab',TABS)+(t==='word'?`<input type="text" id="wordL" value="${esc(S.words)}" aria-label="הטקסט">`:`<label class="pk"><span>מספר</span><select id="numD">${l.map(([r,x])=>`<option value="${r}" ${c.num===r?'selected':''}>${x}</option>`).join('')}</select></label>`)
    +(t==='vs'?`<span class="wth" role="group" aria-label="אותיות להשוואה">${drawn().map(n=>`<button data-with="${n}" class="${withs().includes(n)?'on':''}" aria-pressed="${withs().includes(n)}" ${n===S.n?'disabled':''}>${n}</button>`).join('')}</span>`:'')
    +(t==='ba'&&known(c.ref)?refSel('refD')+(phone()?'<button class="pk" data-saves>לשמור מצב</button>':''):'')}
let dAt=0,dMs=0,dKey='',held=false;
// what is pressed must not be drawn again before the press ends, or the press is lost
$('tb').addEventListener('pointerdown',()=>{held=true});for(const k of['pointerup','pointercancel'])document.addEventListener(k,()=>setTimeout(()=>{held=false}),true);
function drawer(quick){if(!S.ui.bot[0]||S.place!=='letter')return;const began=performance.now(),n=S.n,tb=$('tb'),c=S.cmp;
  // in motion it is drawn as often as there is time for, and the large letter never waits for it
  if(quick&&(held||began-dAt<3*dMs))return;
  const ba=S.tab==='ba',vs=S.tab==='vs';if(ba&&!known(c.ref))c.ref=past.length?'last':stateList()[0]?.id||'';if(!quick)drawHead();if(!M[n]){tb.innerHTML='';return}
  if(S.tab==='word'){tb.innerHTML=words(S.words,Math.max(30,Math.min(150,tb.clientHeight-22)),true);dAt=performance.now();dMs=dAt-began;return}
  if(ba&&!refOf(n)){tb.innerHTML=known(c.ref)?`<div class="none"><p>האות ${n} עוד לא הייתה במצב הזה. אפשר לבחור למעלה מצב אחר.</p></div>`:'<div class="none"><b>עוד אין למה להשוות</b><p>שומרים את המצב של עכשיו, עורכים, וכל מה שהשתנה יסומן כאן.</p><button class="go" data-saves>לשמור מצב</button></div>';return}
  const ns=vs?withs():[n],once=Object.fromEntries(ns.map(x=>[x,only(x,optFor(x,true))])),p=100*balance(),kt=1+8*S.t,k0=Math.round(kt),still=Math.abs(kt-k0)<1e-6,rest_=once[n]?[]:CMPB.filter(b=>Math.abs(b-p)>.6),was=ba&&refOf(n);
  const there=ba&&!D?changes(n,S.o):null,others=ba?rest_.filter(b=>[...there||[]].some(q=>+q.split(',')[1]===b)):vs?[]:rest_;
  const wide=Math.max(...ns.map(x=>T[x].w)),lab=phone()?62:88,H=tb.clientHeight,num=c.num?20:4,fit=ba?2:ns.length,w=((tb.clientWidth-28-lab)/10-13)/(wide+2*PAD),h=((H-32)/fit-num-14)/TALL,u=Math.max((phone()?58:46)/TALL,Math.min(w,h,132/TALL)),tall=H>2.4*(u*TALL+num+14)+32,fs=c.num?Math.max(10.5,Math.min(12.5,(tb.clientWidth-28-lab)/62)):12.5,col=Math.max(c.num?Math.ceil(5*fs):44,Math.ceil(u*(wide+2*PAD))+10);
  const place=(r,k)=>{const t=(k-1)/8;return r.live&&r.n===n&&k===k0&&still?S.b:snapB(t,bFor(r.b/100,t))},look_=(r,k)=>paths(T[n],val(n,opt(),(k-1)/8,place(r,k))).map((d,i)=>d&&(T[n].white[i]?'-':'+')+d).join('');
  const diff=r=>{if(!ba)return null;const o=as(n,was,()=>WTS.map(k=>look_(r,k)));return WTS.map((k,i)=>look_(r,k)!==o[i])};
  const line=(r,t,s,df)=>`<div class="tl">${t}${s?`<span>${s}</span>`:''}</div>`+WTS.map((k,i)=>{const me=r.live&&!r.was&&k===k0&&(r.n===n?still?'on':'nr':'nr'),bad=!quick&&!D&&r.live&&!r.was&&r.n===n&&health(n,val(n,opt(),(k-1)/8,place(r,k))).bad;return cell2({...r,k,at:place(r,k),one:once[r.n],bad},u,true,`${me||''} ${df?.[i]?'df':''}`)}).join('');
  const one=once[n]?`רק ב-${once[n]}00`:'',P=Math.round(p),two=(b,live)=>{const r={n,b,live},d=diff(r);return line({...r,was:1},'<strong>לפני</strong>','איזון '+Math.round(b),d)+line(r,'<strong>עכשיו</strong>','איזון '+Math.round(b),d)};
  const first=vs?ns.map(x=>line({n:x,b:p,live:1},`<b>${x}</b>`,once[x]?`רק ב-${once[x]}00`:'')).join(''):ba?two(p,1):line({n,b:p,live:1},`<strong>איזון ${P}</strong>`,one||'המצב עכשיו');
  const style=`--nn:${r1(fs)}px;--ns:${fs<12?'-.06em':'0'};grid-template-columns:${lab}px repeat(10,minmax(${col}px,1fr))`,o=opt(),heads=`<span class="crn">${vs?'איזון '+P:''}</span>${WTS.map(k=>`<button class="th ${k===k0?'on':''}" data-t="${(k-1)/8}" data-keep title="${o.L[k]?'משקל נעול':'מתמלא לבד בין הנעולים'}">${o.L[k]&&!vs?'<i></i>':''}${k}00</button>`).join('')}`;
  const bs=vs?stopsB().slice(0,10):[],below=vs?`<h3>כל האיזונים <span>במשקל ${Math.round(100*kt)}</span></h3><div class="tt" style="${style}"><span></span>${bs.map(b=>`<span class="th ${Math.abs(b-S.b)<.02?'on':''}">${Math.round(100*atOf(S.t,b))}</span>`).join('')}${'<i></i>'.repeat(10-bs.length)}${ns.map(x=>{const l=once[x]?[S.b]:bs;return`<div class="tl"><b>${x}</b></div>`+l.map(b=>cell2({n:x,k:kt,b:100*atOf(S.t,b),at:b,one:once[x]},u,true,Math.abs(b-S.b)<.02?x===n?'on':'nr':'')).join('')+'<i></i>'.repeat(10-l.length)}).join('')}</div>`:'';
  const x0=tb.scrollLeft,y0=tb.scrollTop;tb.innerHTML=`<div class="tt" style="${style}">${heads}<div class="lv ${tall&&!vs?'st':''}">${first}</div>${others.map(b=>ba?two(b):line({n,b},`<span>איזון ${b}</span>`)).join('')}</div>${below}`;
  // the state he is in is on the screen whenever it changes
  const key=[n,S.t,S.b,S.tab].join();tb.scrollLeft=x0;tb.scrollTop=y0;if(key!==dKey){dKey=key;if(!tall||vs)tb.scrollTop=0;const e=tb.querySelector('.tc.on,.tc.nr'),a=e?.getBoundingClientRect(),q=tb.getBoundingClientRect();if(a&&(a.left<q.left+4||a.right>q.right-4))tb.scrollLeft+=a.left-q.left-(q.width-a.width)/2}
  dAt=performance.now();dMs=dAt-began}
/* a press takes the letter there. What is marked in it stays marked, as with the sliders */
function goCell(s){const[n,k,b]=s.split(',');if(n!==S.n){openCmp(s);return}stop();rest();stand(+k,+b);go()}
const joins=n=>{S.cmp.n=S.cmp.n.includes(n)?S.cmp.n.filter(x=>x!==n):[...S.cmp.n,n];if(!S.cmp.n.length)S.cmp.n=[S.n];go()};
