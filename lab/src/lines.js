/* ---- the lines and numbers that can be turned on over a letter, and the screen that compares ---- */
/* the two stems and the space between them, where they stand and how wide they are. ח and מ know their own stems. In another letter they are measured on the ink,
   where the white between two pieces of ink is widest. A letter that is open to the side, such as כ, has none */
const SM=new Map();
function stemsOf(n,v){const m=numsOf(n,v);if(m)return m[1]>.01?[0,...m]:null;const st=T[n],id=n+st.w+paths(st,v).join('|')+st.white.join('');if(SM.has(id))return SM.get(id);
  const on=inkTest(n,v),D=.1,N=Math.round(st.w/D);let best=null;
  for(let y=2.5;y<15;y++){const runs=[];for(let i=0;i<N;i++){const k=on((i+.5)*D,y)?1:0,l=runs.at(-1);if(l?.k===k)l.n++;else runs.push({k,n:1,i})}
    for(let j=1;j<runs.length-1;j++){const[a,w,c]=runs.slice(j-1,j+2);if(!w.k&&a.k&&c.k&&w.n>(best?best[2]/D:0)+.5)best=[a.i*D,a.n*D,w.n*D,c.n*D].map(r1)}}
  if(SM.size>1500)SM.clear();SM.set(id,best);return best}
/* the number of the balance is the place of the balance line: 50 in the middle, 0 and 100 at the two ends. It stays when only the weight moves.
   Inside, every weight counts from end to end by itself; atOf goes from there to the place of the line, bFor comes back from it */
const atOf=(t,b)=>b===0||b===1||!t?b:(1-Math.min(1,t)*(1-2*b))/2,bFor=(p,t)=>{const u=Math.min(1,t);return!u?0:p===0||p===1?p:to01((1-(1-2*p)/u)/2)};
const balance=()=>atOf(...S.want),setP=p=>{if(!S.t){axes();return}setB(bFor(p,S.t))};

const LINES=[['grid','רשת','G','<path d="M3 3h14v14H3zM7.7 3v14M12.3 3v14M3 7.7h14M3 12.3h14"/>'],['bal','קו איזון','B','<path d="M4 4.5h3v11H4zM13 4.5h3v11h-3z"/><path d="M10 2v16" stroke-dasharray="2.4 1.8"/>'],['guides','קווי גובה','H','<path d="M2.5 6h15M2.5 10h15M2.5 14.5h15"/>'],['nums','מספרים','N','<path d="M4.2 7l2-1.3V14M8.6 7.4c.3-2.3 3.6-2.2 3.5 0-.1 1.7-2.3 2.8-3.5 4.8V14h3.7M14.5 6h2.9l-1.9 3.1c2.9.2 2.5 4.9-1.2 4.1"/>']];
const togs=(c='')=>`<div class="tgs ${c}" role="group" aria-label="קווי עזר">${LINES.map(([k,n,key,p])=>`<button class="tg ${S[k]?'on':''}" data-set="${k}" data-v="${!S[k]}" aria-pressed="${!!S[k]}" aria-label="${n}" title="${n}: ${S[k]?'להסתיר':'להציג'} (${key})"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4">${p}</svg><span>${n}</span></button>`).join('')}</div>`;
/* narrow stems on a small letter: the outer numbers move aside, so that no two of them touch */
const spread=(l,fs)=>{const w=q=>{const t=String(+q.toFixed(1));return fs*(.56*t.replace('.','').length+(t.includes('.')?.26:0))},off=(a,b)=>Math.max(0,(w(a[1])+w(b[1]))/2+.22*fs-(b[0]-a[0])),[a,b,c]=l;return[[a[0]-off(a,b),a[1]],b,[c[0]+off(b,c),c[1]]]};
/* the lines themselves, on one letter. f is the frame of the picture, one says that the letter stands alone and large */
function lines(n,t,v,f,one,grid){const w=T[n].w,{mx,my,mb,fs=1.25}=f,y1=15+mb,z=S.bal||S.nums?stemsOf(n,v):null;let o='';
  if(S.grid&&grid){let l='';for(let i=Math.ceil(-mx);i<=w+mx;i++)l+=`M${i} ${-my}V${15+my}`;for(let j=Math.ceil(-my);j<=15+my;j++)l+=`M${-mx} ${j}H${w+mx}`;o+=`<path d="${l}" stroke="#8d8d89" stroke-opacity=".34" stroke-width="${one?.035:.05}" fill="none"/>`;if(one)o+=`<path d="M0 ${-my}V${15+my}M${w} ${-my}V${15+my}M${-mx} 0H${w+mx}M${-mx} 15H${w+mx}" stroke="#8d8d89" stroke-opacity=".8" stroke-width=".05" fill="none"/>`}
  if(S.guides)o+=[[4,'--up'],[5,'--mid'],[lineAt(Math.round(1+8*t)),'--low']].map(([y,q])=>`<path d="M${-mx} ${y}H${w+mx}" stroke="var(${q})" stroke-width="${one?.07:.12}"/>`).join('');
  if(z){const[x,l,s,r]=z,c=x+l+s/2;if(S.bal)o+=`<path class="bal" d="M${r1(c)} ${-Math.min(my,.9)}V15.6" stroke="var(--bal)" stroke-width="${one?.09:.16}" stroke-dasharray=".5 .34" fill="none"/>`;
    if(S.nums)o+=`<g class="nm3" font-size="${r1(fs*10)/10}" text-anchor="middle">${spread([[x+l/2,l],[c,s],[x+l+s+r/2,r]],fs).map(([a,q],i)=>`<text x="${r1(a)}" y="${(15.8+fs*.92).toFixed(2)}" fill="var(${i===1?'--bal':'--ink'})">${+q.toFixed(1)}</text>`).join('')}</g>`}
  return o}

/* ---- comparing: letters, weights and balances beside each other. Only to look at: a press opens the letter where it is edited ---- */
const CMPB=[100,75,50,25,0],CMPW=[['table','טבלה'],['rows','משקלים ואיזונים'],['anim','אנימציה']];
const soundCmp=c=>{const pick=(l,from,d)=>{const o=Array.isArray(l)?from.filter(x=>l.includes(x)):d;return o};return{n:pick(c?.n,[...ABC],['ח','מ']),k:pick(c?.k,WTS,[9,7,5,3]),b:pick(c?.b,CMPB,[75]),way:c?.way==='anim'?'anim':['rows','one','two'].includes(c?.way)?'rows':'table'}};
S.cmp=soundCmp(S.cmp);
const cmpRows=live=>[...ABC].filter(n=>M[n]&&S.cmp.n.includes(n)).flatMap(n=>{const one=only(n,optFor(n,live)),l=CMPB.filter(b=>S.cmp.b.includes(b)).map(b=>({n,b,one}));return one?l.slice(0,1):l}),cmpKs=()=>WTS.filter(k=>S.cmp.k.includes(k));
/* a letter that was drawn at one weight only looks the same at all of them, and that is said beside it */
const only=(n,o)=>{const k=Object.keys(o.L);return k.length===1&&o.L[k[0]].length<2?+k[0]:0};
const optFor=(n,live)=>live&&n===S.n?opt():opt('font',n);
function cmpCell({n,b,k,one,now,at},{h,fs},live){const o=optFor(n,live),t=(k-1)/8,v=val(n,o,t,at??snapB(t,bFor(b/100,t))),w=T[n].w,f={mx:.7,my:1,mb:cmpMb(fs),fs},H=15+f.my+f.mb,here=S.place==='letter'&&n===S.n&&Math.abs(t-S.t)<.01&&Math.abs(balance()-b/100)<.01;
  return`<button class="cc ${here?'on':now?'now':''} ${one&&k!==one&&k<10?'dim':''}" data-cmp="${n},${k},${b}" aria-label="${n}, משקל ${Math.round(100*k)}${one?'':`, איזון ${Math.round(b)}`}"><svg style="height:${h}px;width:${h*(w+2*f.mx)/H}px" viewBox="${-f.mx} ${-f.my} ${w+2*f.mx} ${H}" aria-hidden="true">${ink(n,v)}${lines(n,t,v,f,h>320,true)}</svg></button>`}
/* fills a place with what was chosen, as large as it fits in one look. When there is too much of it, it scrolls */
const cmpMb=fs=>S.nums?1+fs*1.04:1,cmpFit=(f,wide,px=10.5,min=1.25)=>{let fs=min,h;for(let i=0;i<4;i++){const H=16+cmpMb(fs);h=Math.max(phone()?62:74,f(wide/H));fs=Math.min(2.6,Math.max(min,px*H/h))}return{h,fs}};
const label=(n,one,t)=>`<div class="cr"><b>${n}</b>${one?`<span>עוצבה רק ב-${one}00</span>`:t?`<span>${t}</span>`:''}</div>`;
function compare(el,live){const rows=cmpRows(live),ks=cmpKs(),W=el.clientWidth-30,Hh=el.clientHeight-22,way=S.cmp.way,two=way!=='table',gap=8,ns=[...ABC].filter(n=>M[n]&&S.cmp.n.includes(n));if(two?!ns.length:!rows.length||!ks.length){el.innerHTML=`<p class="none">${two?'בוחרים לפחות אות אחת.':'בוחרים לפחות אות אחת, משקל אחד ואיזון אחד.'}</p>`;return}
  const wide=Math.max(...ns.map(n=>T[n].w))+1.4;
  if(!two){const lab=phone()?48:92,h=cmpFit(as=>Math.min((Hh-22)/rows.length-gap,((W-lab)/ks.length-gap)/as),wide);let last='';
    el.innerHTML=`<div class="cg" style="grid-template-columns:${lab}px repeat(${ks.length},max-content)"><span></span>${ks.map(k=>`<b class="ch">${k}00</b>`).join('')}${rows.map(r=>{const head=r.n!==last;last=r.n;return label(head?r.n:'',r.one,`איזון ${r.b}`)+ks.map(k=>cmpCell({...r,k},h,live)).join('')}).join('')}</div>`;return}
  // in motion: every letter once, large, all of them at the place on the axes where the sliders stand
  if(way==='anim'){const kt=1+8*S.t,one=ns.map(n=>only(n,optFor(n,live))),cap=one.some(Boolean)?20:0,N=ns.length,fit=c=>as=>Math.min(Hh/Math.ceil(N/c)-gap-cap,(W/c-gap)/as);let c=1;for(let i=2;i<=N;i++)if(fit(i)(wide/18.3)>fit(c)(wide/18.3)+.5)c=i;const h=cmpFit(fit(c),wide,15,.5);
    el.innerHTML=`<div class="fg" style="grid-template-columns:repeat(${c},max-content)">${ns.map((n,i)=>`<div>${cmpCell({n,one:one[i],k:kt,b:100*atOf(S.t,S.b),at:S.b},h,live)}${cap?`<small>${one[i]?`עוצבה רק ב-${one[i]}00`:''}</small>`:''}</div>`).join('')}</div>`;return}
  // two parts, one above the other: all the weights at this balance, and all the balances at this weight. In each of them a row for every letter
  const once=Object.fromEntries(ns.map(n=>[n,only(n,optFor(n,live))])),lab=Object.values(once).some(Boolean)?phone()?48:92:phone()?26:40,h=cmpFit(as=>Math.min((Hh-108)/(2*ns.length)-gap,((W-lab)/10-gap)/as),wide),cw=Math.ceil(h.h*wide/(16+cmpMb(h.fs))),p=100*balance(),bs=stopsB(),kt=1+8*S.t;
  const part=(t,s,heads,row)=>`<h3>${t} <span>${s}</span></h3><div class="cg" style="grid-template-columns:${lab}px repeat(10,${cw}px)"><span></span>${heads.map(([x,on])=>`<b class="ch ${on?'on':''}">${x}</b>`).join('')}${'<i></i>'.repeat(10-heads.length)}${ns.map(n=>{const c=row(n);return label(n,once[n])+c.map(x=>cmpCell({n,one:once[n],...x},h,live)).join('')+'<i></i>'.repeat(10-c.length)}).join('')}</div>`,near=k=>k===Math.round(kt),atB=b=>Math.abs(b-S.b)<.02;
  el.innerHTML=`<div class="c2">${part('כל המשקלים',`באיזון ${Math.round(p)}`,WTS.map(k=>[k+'00',near(k)]),n=>WTS.map(k=>({k,b:p,now:near(k)})))}${part('כל האיזונים',`במשקל ${Math.round(100*kt)}`,bs.map(b=>[Math.round(100*atOf(S.t,b)),atB(b)]),n=>(once[n]?[S.b]:bs).map(b=>({k:kt,b:100*atOf(S.t,b),now:atB(b)})))}</div>`}
/* what to compare is chosen in the side panel */
function cmpFold(){const chips=(k,t,l)=>{const all=l.every(([v])=>S.cmp[k].includes(v));return`<div class="chh"><b>${t}</b><button class="lnk" data-chall="${k}">${all?'לנקות':'הכול'}</button></div><div class="chips" role="group" aria-label="${t}">${l.map(([v,n])=>`<button data-chip="${k},${v}" aria-pressed="${S.cmp[k].includes(v)}" class="${S.cmp[k].includes(v)?'on':''}">${n}</button>`).join('')}</div>`};
  return fold('cmp','מה רואים','',chips('n','אותיות',[...ABC].filter(n=>M[n]).map(n=>[n,n]))+(S.cmp.way==='anim'?'<p>כל האותיות שבחרתם זזות יחד. לחיצה על אות עוצרת, ולחיצה נוספת פותחת אותה לעריכה.</p>':S.cmp.way==='rows'?'<p>סליידר המשקל משנה את החלק התחתון, וסליידר האיזון את העליון.</p>':chips('k','משקלים',WTS.map(k=>[k,k+'00']))+chips('b','איזונים',CMPB.map(b=>[b,b])))+(S.cmp.way==='anim'?'':'<p>המסך הזה רק לתצוגה. לחיצה על אות פותחת אותה לעריכה, באותו משקל ובאותו איזון.</p>'))}
const chipsOf=k=>k==='n'?[...ABC].filter(n=>M[n]):k==='k'?WTS:CMPB;
function chip(s){const[k,x]=s.split(','),v=k==='n'?x:+x,l=S.cmp[k];S.cmp[k]=l.includes(v)?l.filter(y=>y!==v):[...l,v];go()}
function chipAll(k){const l=chipsOf(k);S.cmp[k]=l.every(v=>S.cmp[k].includes(v))?[]:[...l];go()}
function openCmp(s){const[n,k,b]=s.split(',');stop();if(n!==S.n){S.n=n;S.o='font'}S.sel=null;S.shp=-1;pen=null;S.on=false;S.tool='move';S.place='letter';S.t=(k-1)/8;S.want=[1,b/100];S.b=snapB(S.t,bFor(b/100,S.t));go()}
