/* the letter in motion, large, at the bottom: the same tour as in the lab. Heavy, flipped, light and back, through every state in between.
   'Only the weight' keeps the white centred where it stands, 'only the balance' keeps the weight. It never changes a letter or the state on the screen */
const AN={leg:0,p:0,last:0,raf:0},SWEEP=4000,anWay=()=>S.an.way==='t'?[[TOP,0],[0,0]]:S.an.way==='b'?[[S.t||1,0],[S.t||1,1]]:[[TOP,0],[TOP,1],[0,1],[0,0]];
const anAt=()=>{const W=anWay(),n=W.length,a=W[AN.leg%n],b=W[(AN.leg+1)%n],e=Math.min(1,AN.p),k=e*e*e*(e*(6*e-15)+10),t=a[0]+(b[0]-a[0])*k;return[t,S.an.way==='t'?keepB(t):a[1]+(b[1]-a[1])*k]};
const anBar=()=>`<button class="go" id="anPlay">${S.an.on?ICO.no:ICO.go}${S.an.on?'עצירה':'הפעלה'}</button>${seg2('way',[['all','הכול'],['t','רק המשקל'],['b','רק האיזון']],'מה זז')}${seg2('speed',[[.5,'איטי'],[1,'רגיל'],[2,'מהיר']],'מהירות')}`;
const seg2=(k,items,l)=>`<div class="seg" role="group" aria-label="${l}">${items.map(([v,n])=>`<button data-an="${k}" data-v="${v}" class="${String(S.an[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
function anDraw(){const n=S.n;if(!$('anL')||!M[n])return;const[t,b]=anAt(),o=opt(),v=val(n,o,t,b),m=numsOf(n,v),W=S.an.way==='t'?Array.from({length:28},(_,i)=>[TOP*(1-i/27),keepB(TOP*(1-i/27))]):S.an.way==='b'?anWay():[[TOP,0],[TOP,1],[1,1],[0,0],[1,0]],at=q=>at2(...q).map(x=>x.toFixed(1)).join(' '),[x,y]=at2(t,b);
  $('anL').setAttribute('viewBox',`-.5 -.5 ${T[n].w+1} 16`);$('anL').innerHTML=ink(n,v);$('anN').textContent=m?m.map(x=>x.toFixed(1)).join(' | '):n;$('anT').textContent='משקל '+Math.round(100+800*t);$('anB').textContent='איזון '+Math.round(100*(S.an.way==='t'?balance():atOf(t,b)));
  $('anS').textContent=Object.keys(o.L).length<2&&o.L[Object.keys(o.L)[0]].length<2?'לאות הזו יש כרגע צורה אחת, ולכן היא לא זזה. אחרי שעורכים אותה במשקל אחר היא תזוז.':'';
  $('anM').innerHTML=`<path d="${mapD()}" fill="var(--chrome)" stroke="var(--line)"/><path d="M${W.map(at).join('L')}${S.an.way==='all'?'Z':''}" fill="none" stroke="var(--mute)" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="7" fill="var(--sel)"/>`}
const anSeen=()=>S.an.on&&S.tab==='a'&&S.ui.bot[0]&&S.place==='letter'&&M[S.n];
function anStep(now){if(!anSeen()){AN.raf=0;return}AN.p+=Math.min(50,now-AN.last)*S.an.speed/SWEEP;AN.last=now;if(AN.p>=1.1){const W=anWay(),n=W.length;AN.p=0;AN.leg=(AN.leg+1)%n;if(W[AN.leg][0]===0&&W[(AN.leg+1)%n][0]===0)AN.leg=(AN.leg+1)%n}anDraw();AN.raf=requestAnimationFrame(anStep)}
const anGo=()=>{if(!AN.raf&&anSeen()){AN.last=performance.now();AN.raf=requestAnimationFrame(anStep)}};

/* the axes on their own, back and forth */
let raf=0;function stop(){S.play=null;cancelAnimationFrame(raf)}
/* stops on the nearest step */
function halt(){const k=S.play;stop();if(k==='t')setT(S.t);else if(k)setB(S.b)}
function play(k){if(S.play===k){halt();return}stop();S.play=k;let last=0;if(k==='b'&&S.t===0)S.t=.75;let ph=Math.acos(1-2*(k==='t'?S.t/TOP:S.b));const f=n=>{if(S.play!==k)return;const d=last?Math.min(60,n-last):0;last=n;ph+=d*S.an.speed*Math.PI/SWEEP;const v=(1-Math.cos(ph))/2;if(k==='t'){S.t=v*TOP;S.b=keepB(S.t)}else{S.b=v;S.want=[S.t,v]}go(true);raf=requestAnimationFrame(f)};go();raf=requestAnimationFrame(f)}
