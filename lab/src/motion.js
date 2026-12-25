/* the letter in motion, large, at the bottom: one after the other it is the tour of the map: heavy, flipped, light and back, through every state in between.
   'Only the weight' keeps the white centred where it stands, 'only the balance' keeps the weight. It never changes a letter or the state on the screen */
const AN={leg:0,p:0,last:0,raf:0},SWEEP=4000,
/* 'together' is one even wave. The weight goes from 1000 to 100 and back, and all the way the space crosses from side to side: heavy on the right, light, heavy on the left, light. q counts sweeps, and after four of them it closes.
   The ends of the balance are never touched exactly, because there its number is the end itself at every weight */
LOOP=4,wave=x=>(1-Math.cos(Math.PI*x))/2,both=q=>[TOP*(1-wave(q)),Math.max(1e-6,Math.min(1-1e-6,wave(1.5*q)))],
anWay=()=>S.an.way==='d'?Array.from({length:24*LOOP+1},(_,i)=>both(i/24)):S.an.way==='t'?[[TOP,0],[0,0]]:S.an.way==='b'?[[S.t||1,0],[S.t||1,1]]:[[TOP,0],[TOP,1],[0,1],[0,0]];
const anAt=()=>{if(S.an.way==='d')return both(AN.leg+AN.p);const W=anWay(),n=W.length,a=W[AN.leg%n],b=W[(AN.leg+1)%n],e=Math.min(1,AN.p),k=e*e*e*(e*(6*e-15)+10),t=a[0]+(b[0]-a[0])*k;return[t,S.an.way==='t'?keepB(t):a[1]+(b[1]-a[1])*k]};
const anBar=()=>`<button class="go" id="anPlay">${S.an.on?ICO.no:ICO.go}${S.an.on?'עצירה':'הפעלה'}</button>${WAY()}${SPEED()}`;
const WAY=()=>seg2('way',[['d','יחד'],['all','זה אחר זה'],['t','רק המשקל'],['b','רק האיזון']],'מה זז'),SPEED=()=>seg2('speed',[[.5,'איטי'],[1,'רגיל'],[2,'מהיר']],'מהירות');
const seg2=(k,items,l)=>`<div class="seg" role="group" aria-label="${l}">${items.map(([v,n])=>`<button data-an="${k}" data-v="${v}" class="${String(S.an[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
function anDraw(){const n=S.n;if(!$('anL')||!M[n])return;const[t,b]=anAt(),o=opt(),v=val(n,o,t,b),m=numsOf(n,v),W=S.an.way==='t'?Array.from({length:28},(_,i)=>[TOP*(1-i/27),keepB(TOP*(1-i/27))]):S.an.way!=='all'?anWay():[[TOP,0],[TOP,1],[1,1],[0,0],[1,0]],at=q=>at2(...q).map(x=>x.toFixed(1)).join(' '),[x,y]=at2(t,b);
  $('anL').setAttribute('viewBox',`-.5 -.5 ${T[n].w+1} 16`);$('anL').innerHTML=ink(n,v);$('anN').textContent=m?m.map(x=>x.toFixed(1)).join(' | '):n;$('anT').textContent='משקל '+Math.round(100+800*t);$('anB').textContent='איזון '+Math.round(100*(S.an.way==='t'?balance():atOf(t,b)));
  $('anS').textContent=Object.keys(o.L).length<2&&o.L[Object.keys(o.L)[0]].length<2?'לאות הזו יש כרגע צורה אחת, ולכן היא לא זזה. אחרי שעורכים אותה במשקל אחר היא תזוז.':'';
  $('anM').innerHTML=`<path d="${mapD()}" fill="var(--chrome)" stroke="var(--line)"/><path d="M${W.map(at).join('L')}${S.an.way==='all'?'Z':''}" fill="none" stroke="var(--mute)" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="7" fill="var(--sel)"/>`}
const anSeen=()=>S.an.on&&S.tab==='a'&&S.ui.bot[0]&&S.place==='letter'&&M[S.n];
function anStep(now){if(!anSeen()){AN.raf=0;return}AN.p+=Math.min(50,now-AN.last)*S.an.speed/SWEEP;AN.last=now;if(S.an.way==='d'){if(AN.p>=1){AN.p%=1;AN.leg=(AN.leg+1)%LOOP}}else if(AN.p>=1.1){const W=anWay(),n=W.length;AN.p=0;AN.leg=(AN.leg+1)%n;if(W[AN.leg][0]===0&&W[(AN.leg+1)%n][0]===0)AN.leg=(AN.leg+1)%n}anDraw();AN.raf=requestAnimationFrame(anStep)}
const anGo=()=>{if(!AN.raf&&anSeen()){AN.last=performance.now();AN.raf=requestAnimationFrame(anStep)}};

/* the comparison in motion. It moves the place on the axes itself, so the letters, the sliders and the map go together, along the same tour. When he leaves without stopping it, he is back where he was */
const FM={to:0,p:0,from:null,was:null,quiet:-1e4},inFilm=()=>S.place==='cmp'&&S.cmp.way==='anim',filmOn=()=>{if(inFilm()&&S.an.on&&!S.play)film()};
function filmLeg(to,from){const w=anWay()[to];FM.to=to;FM.p=0;FM.from=from;FM.len=Math.max(.2,Math.abs(w[0]-from[0])/TOP,S.an.way==='t'?0:Math.abs(w[1]-from[1]))}
/* together, from where he stands: it joins the wave at the nearest place on the map, and what is between the two fades away on the way */
function filmBoth(){let best=1/0;const at=at2(S.t,S.b);for(let i=0;i<24*LOOP;i++){const z=at2(...both(i/24)),d=Math.hypot(z[0]-at[0],z[1]-at[1]);if(d<best-1e-6){best=d;FM.q=i/24}}const z=both(FM.q),off=[S.t-z[0],S.b-z[1]];FM.p=0;let last=0;
  const f=now=>{if(S.play!=='film')return;const d=last?Math.min(50,now-last)*S.an.speed/SWEEP:0;last=now;FM.p=Math.min(1,FM.p+3*d);FM.q=(FM.q+d*Math.min(1,.1+3*FM.p))%LOOP;const[t,b]=both(FM.q),k=1-wave(FM.p);S.t=toT(t+off[0]*k);S.b=to01(b+off[1]*k);S.want=[S.t,S.b];go(true);raf=requestAnimationFrame(f)};go();raf=requestAnimationFrame(f)}
function film(){if(S.play==='film'){halt();return}stop();FM.was=[S.t,S.b,S.want];S.play='film';const w=S.an.way;if(w==='d'){filmBoth();return}if(w==='b'&&!S.t){S.t=.75;S.b=keepB(.75)}
  // from where he stands to the next corner of the tour
  filmLeg(w==='t'?S.t>.5?1:0:w==='b'?S.b>.5?0:1:S.t>=TOP&&S.b<1?1:S.b===1&&S.t?2:0,[S.t,S.b]);let last=0;
  const f=now=>{if(S.play!=='film')return;const W=anWay(),d=last?Math.min(50,now-last):0;last=now;FM.p+=d*S.an.speed/SWEEP/FM.len;if(FM.p>=1+.1/FM.len){let a=FM.to,z=(a+1)%W.length;if(W[a][0]===0&&W[z][0]===0){a=z;z=(z+1)%W.length}filmLeg(z,W[a])}
    const e=Math.min(1,FM.p),k=e*e*e*(e*(6*e-15)+10),[t0,b0]=FM.from,[t1,b1]=anWay()[FM.to];S.t=t0+(t1-t0)*k;if(S.an.way==='t')S.b=keepB(S.t);else{S.b=b0+(b1-b0)*k;S.want=[S.t,S.b]}go(true);raf=requestAnimationFrame(f)};go();raf=requestAnimationFrame(f)}
function filmOff(){if(S.play!=='film'||inFilm())return;const w=FM.was;stop();[S.t,S.b,S.want]=w}
function filmBar(){const on=inFilm();$('film').hidden=!on;$('axs').classList.toggle('mov',on);if(on)$('film').innerHTML=`<button class="go" data-film>${S.play?ICO.no:ICO.go}${S.play?'עצירה':'הפעלה'}</button>${SPEED()}${WAY()}`}

/* the axes on their own, back and forth */
let raf=0;function stop(){S.play=null;cancelAnimationFrame(raf)}
/* stops on the nearest step */
function halt(){const k=S.play;stop();if(k==='film'){const w=S.an.way;if(w!=='t'&&S.t)S.want=[S.t,S.b];setT(S.t);if(w!=='t'&&S.t)setB(S.b)}else if(k==='t')setT(S.t);else if(k)setB(S.b)}
function play(k){if(S.play===k){halt();return}stop();S.play=k;let last=0;if(k==='b'&&S.t===0)S.t=.75;let ph=Math.acos(1-2*(k==='t'?S.t/TOP:S.b));const f=n=>{if(S.play!==k)return;const d=last?Math.min(60,n-last):0;last=n;ph+=d*S.an.speed*Math.PI/SWEEP;const v=(1-Math.cos(ph))/2;if(k==='t'){S.t=v*TOP;S.b=keepB(S.t)}else{S.b=v;S.want=[S.t,v]}go(true);raf=requestAnimationFrame(f)};go();raf=requestAnimationFrame(f)}
