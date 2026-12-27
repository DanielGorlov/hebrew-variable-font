/* ---- the letter from the formulas alone (spec, chapter 4): no drawing, only the axes ----
   The chain goes one way and never back, so no two axes can contradict each other:
   1 the width gives the frame  2 the weight gives the space, the sum of the stems and the place of the foot  3 the balance says where the space stands
   4 the shifts of the sub-axes  5 what may not be passed  6 the rounds, last of all.
   נ and כ are open to the side. The weight closes their opening, and the axis of the foot moves the line under it. They have one stem, so the balance works on them as a mirror: the stem is as thick as
   the thinner stem of ח in the same state, one cube at both ends and thickest at 50. What the width does to them is not decided yet.
   This file stands by itself, so that the tools can use it too (tools/formula_letter.js) */
const FORMULA=(()=>{
  const FOOT=[1,2,3,4,5,6,7,8,8,8],LIM={k:[1,10],W:[7,15],R:[1,9]},letters=['ח','מ','ם','ס','נ','כ'],
    /* the letters that are open to the side: their width, where their roof begins, the most their stem can be (in נ the roof goes past it by one cube at least), and how high the opening is in every weight */
    SIDE={'נ':{W:7,x0:3,most:3},'כ':{W:9,x0:0,most:9}},OPEN=[12,11,10,7,5.5,4,3,2,1,1],to=(a,b,x)=>Math.max(a,Math.min(b,x)),snap=x=>Math.round(2*x+1e-6)/2;
  /* the width stretches the skeleton of 11 and leaves the height as it is: a left stem of one cube, a space of one, a right stem of one, and 8 cubes that weight and balance share out. In another width
     those 8 are (W - 3) / 8 wide each. So a step of weight always takes the same from the space: half a cube in 7, one in 11, one and a half in 15. These three are the drawn widths, the others lie between them.
     wideAt goes from a measure in 11 to the same one in width W, and backAt returns */
  const DRAWN=[7,11,15],wideAt=(W,x)=>1+(x-1)*(W-3)/8,backAt=(W,x)=>1+(x-1)*8/(W-3),spaceAt=(W,k)=>wideAt(W,10-Math.min(k,9));
  /* a: W the width, k the weight in hundreds, p the place of the balance line from 0 to 1, d how far the foot is moved from where the weight puts it, R the roof.
     free: the balance is between half cubes, while it plays. stop says which axis came to its end here, and none says which one does nothing */
  function state(n,a,free){if(SIDE[n])return sideState(n,a,free);const W=a.W,k=a.k,s=spaceAt(W,k),sum=W-s,stop={},none={},full=k>9&&n!=='ח',R=to(...LIM.R,a.R);
    const s11=spaceAt(11,k),c=9.5-a.p*8,q=free?c-s11/2:snap(c-s11/2),want=wideAt(W,q),l=to(1,sum-1,want);if(k<=1)none.p=1;else if(Math.abs(l-want)>.01)stop.p=l<want?'r':'l';
    const f0=FOOT[k-1],lo=n==='ס'&&s11<3?2:1,hi=15-R-Math.max(2,Math.ceil(4-l)),f=to(lo,hi,f0+a.d);if(n==='ח')none.d=1;else if(Math.abs(f-f0-a.d)>.01)stop.d=f<f0+a.d?'up':'down';
    if(full)none.p=none.d=1;return{n,W,k,s,l,r:sum-l,sum,f,f0,lo,hi,R,c:l+s/2,full,stop,none}}
  /* the line under the opening stands on the roof and the opening, so a thicker roof takes it down. The opening and the base are never under one cube, and from 700 up, where every cube
     makes these letters much darker, the axis moves the line one cube at most */
  function sideState(n,a,free){const{W,most}=SIDE[n],k=a.k,two=state('ח',{W:11,k,p:a.p,d:0,R:2},free),thin=Math.min(two.l,two.r),r=Math.min(most,thin),R=to(...LIM.R,a.R),stop={},none={W:1},f0=to(1,14-R,15-R-OPEN[k-1]),reach=k<7?14:1,lo=Math.max(1,f0-reach),hi=Math.min(14-R,f0+reach),f=to(lo,hi,f0+a.d);if(Math.abs(f-f0-a.d)>.01)stop.d=f<f0+a.d?'up':'down';if(k<=1)none.p=1;else if(thin>r+.01)stop.p='m';
    return{n,W,k,s:W-r,l:0,r,sum:r,f,f0,lo,hi,R,h:15-f-R,side:SIDE[n],stop,none}}
  /* the rounds: the smallest of the two thicknesses together (less 2 where the outside is sharp), 3, and the space less 1, across or down. low is the lower right corner of ס כ נ: half a cube more at every weight, 2, 2.5, 3.
     Below the shoulder one whole cube always stays, so a thin left stem makes the upper round grow. A round under one cube does not appear. The right side is straight. It bends along only where the space is a slit of under two cubes and the round beside it is over one, or the slit would be shorter */
  function rounds(n,q){const low=Math.min(q.r+q.f,(q.k+3)/2);if(q.side)return{up:0,lr:to(0,3,Math.min(low,q.s-1,q.h-1)),ll:0,ry:0,rx:0};const{s,l,r,f,R}=q,F=15-f,h=n==='ח'?13:F-R,m=Math.min(s,h)-1,c=x=>{const v=Math.min(3,x,m);return v<1-1e-6?0:v},thin=4-l>.49&&(s>1||l<=3)?Math.min(3,4-l):0,up=Math.max(c(l+R),thin);
    const ll=n==='ס'?leftLow(l,f,Math.min(s/2,h-up)):0,lr=n==='ס'?Math.min(c(low),s-ll):n==='מ'?c(r+f-2):0,g=Math.min(.5,(3-up)/2);let ry=s<2&&up>1?up*(2-s):0;if(ry<1)ry=0;return{up,lr,ll,ry,rx:ry?l+up+g-(l+s):0}}
  /* the lower left corner of ס is sharp, as he drew it. Only where that leaves less than one cube of ink to the round of 3 outside, it gets the smallest round that leaves one, and never one under a cube. a stem, b base, room what the space leaves */
  function leftLow(a,b,room){if(a>=3||b>=3||3-Math.hypot(3-a,3-b)>1-1e-6)return 0;const q=Math.min(Math.max(1,4-a-b-Math.sqrt(2*(a-1)*(b-1))),room);return q<.75?0:q}
  /* one state as plain numbers, the same ones in every state, so that whatever lies between two states is simply between their numbers */
  function whole(n,a,free){const q=state(n,a,free),{l,s,R,W}=q,F=15-q.f,x=l+s,c=rounds(n,q);if(q.side)return{W,R,f:q.f,foot:1,full:0,side:1,x0:q.side.x0,br:3,bl:0,l:0,x:W-q.r,top:R,end:F,...c,sl:0,sr:0,sy:15.2};const mid=l+.5,o={W,R,f:q.f,foot:n==='ח'?0:1,full:q.full?1:0,br:n==='ס'||n==='מ'&&q.k>9?3:0,bl:n==='ס'?3:0,l,x,top:R,end:n==='ח'?15.2:F,...c,sl:l,sr:l,sy:15.2};
    if(n==='מ'){o.sr=l+Math.max(1,4-q.k);o.sy=F;if(s===1){o.top=F;o.up=o.lr=o.rx=o.ry=0}}
    if(q.full){o.l=o.x=o.sl=o.sr=mid;o.rx=o.up;o.ry=o.up;o.lr=o.ll=0}return o}
  const mix=(a,b,t)=>{if(!t)return a;const o={};for(const i in a)o[i]=a[i]+(b[i]-a[i])*t;return o};
  /* the balance between two half cubes, and the foot between two whole ones, are the way from one to the other too, so no corner appears at once */
  function half(n,a,free){const d0=Math.floor(a.d+1e-9),t=a.d-d0,line=d=>{const u=16,i=Math.floor(a.p*u+1e-9),q=a.p*u-i;return !free||q<1e-6?whole(n,{...a,d}):mix(whole(n,{...a,d,p:i/u}),whole(n,{...a,d,p:(i+1)/u}),q)};return t<1e-6?line(d0):mix(line(d0),line(d0+1),t)}
  /* any state: a weight between two whole ones, and a width between two drawn ones, are the way from one to the other, as in the font itself */
  function shape(n,a,free){const k=to(...LIM.k,a.k),W=to(...LIM.W,a.W),k0=Math.floor(k+1e-9),i=W<11?0:1,W0=DRAWN[i],W1=DRAWN[i+1],part=(W-W0)/(W1-W0),one=k=>W=>half(n,{...a,W,k},free),at=W=>mix(one(k0)(W),k-k0>1e-6?one(k0+1)(W):null,k-k0>1e-6?k-k0:0);return mix(at(W0),part>1e-6?at(W1):null,part>1e-6?part:0)}
  const N=x=>+x.toFixed(4),arc=(a,b,x,y)=>`A${N(a)} ${N(b)} 0 0 1 ${N(x)} ${N(y)}`;
  /* the outline, the space and the slit. The first is ink, the others are cut out of it */
  function paths(o){const{W,R,br,bl,l,x,top,end,up,ry,lr,ll,sl,sr,sy}=o;
    if(o.side)return[`M${N(o.x0)} 0H${N(W)}V${15-br}${arc(br,br,W-br,15)}H0V${N(end)}H${N(x-lr)}${lr>.001?`A${N(lr)} ${N(lr)} 0 0 0 ${N(x)} ${N(end-lr)}`:''}V${N(R)}H${N(o.x0)}Z`,'',''];
    let rx=o.rx,head=`${N(l+up)} ${N(top)}`,a=arc(up,up,l+up,top);const over=l+up-x-rx;
    if(over>.001){if(rx>.05)rx+=over;else{const y=top+up-Math.sqrt(Math.max(0,up*up-(l+up-x)**2));a=arc(up,up,x,y);rx=0}}
    const body=`M0 0H${N(W)}V${N(15-br)}${br?arc(br,br,W-br,15):''}H${N(bl)}${bl?arc(bl,bl,0,15-bl):''}V${N(R+3)}A3 3 0 0 1 3 ${N(R)}H0Z`;
    const hole=x-l<.001||end-top<.001?'':`M${N(l)} ${N(top+up)}${up>.001?a:''}${over>.001&&!rx?'':`H${N(x+rx)}`}${rx>.001?`A${N(rx)} ${N(ry)} 0 0 0 ${N(x)} ${N(top+ry)}`:''}V${N(end-lr)}${lr>.001?arc(lr,lr,x-lr,end):''}H${N(l+ll)}${ll>.001?arc(ll,ll,l,end-ll):''}Z`;
    return[body,hole,sr-sl<.001?'':`M${N(sl)} ${N(sy-Math.min(.1,Math.max(0,end-top)))}H${N(sr)}V15.2H${N(sl)}Z`]}
  /* how much of the frame is ink, in percent */
  function ink(o){const q=1-Math.PI/4;if(o.side)return 100*(15*o.W-o.x0*o.R-o.x*(o.end-o.top)+q*(o.lr**2-o.br**2))/(15*o.W);const end=Math.min(15,o.end),hole=Math.max(0,o.x-o.l)*Math.max(0,end-o.top)-(o.x-o.l>.001?q*(o.up**2+o.lr**2+o.ll**2-o.rx*o.ry):0),slit=Math.max(0,o.sr-o.sl)*Math.max(0,15-o.sy);
    return 100*(15*o.W-9*q-q*(o.br**2+o.bl**2)-Math.max(0,hole)-slit)/(15*o.W)}
  return{letters,SIDE,OPEN,LIM,FOOT,wideAt,backAt,spaceAt,state,rounds,shape,mix,paths,ink}})();
