/* ---- helpers for the hand (spec, chapter 10): the wheel, dragging on a number, a double press on a slider, and a key that shows what was before ---- */
/* one step on the axes: a whole jump, or with Alt a quarter of it */
const stepT=(d,fine)=>fine?typeT(Math.round(100+800*S.t)+25*d):setT(((d>0?Math.floor(S.t*8+1e-6):Math.ceil(S.t*8-1e-6))+d)/8),
stepB=(d,fine)=>{if(!S.t)return;if(fine)typeB(Math.round(1000*balance())/10+2.5*d);else setB(S.b+d*.5/(8*Math.min(1,S.t)))};
/* what a place on the screen changes. It has a name and not an element, because the panel may be built again in the middle */
const zone=t=>{const e=t?.closest?.('input[type=range],.num,.sl .st2,#map,#cmpv');if(!e)return'';if(e.id==='map')return'map';if(e.id==='cmpv')return'';if(e.closest('.sl'))return e.closest('.sl').querySelector('#wt')?'t':'b';const m=e.closest('.m');return m?'m:'+m.dataset.m:e.type==='range'&&e.id?'i:'+e.id:''};
/* d steps up. side says that the hand moved sideways, the way the slider itself goes */
function turn(z,d,fine,side){if(document.activeElement?.matches?.('.num'))document.activeElement.blur();const[k,id]=z.split(':');
  if(k==='t')stepT(d,fine);else if(k==='b')stepB(side?-d:d,fine);else if(k==='m'){const m=handles().find(m=>m.id===id);if(m)nudge(m,d,fine?.5:m.s)}
  else if(k==='i'){const e=$(id);if(e&&!e.disabled){e.value=+e.value+d*(+e.step||1);e.dispatchEvent(new Event('input',{bubbles:true}))}}}

/* the wheel works only where the pointer was brought by hand. A slider that passes under it while the panel scrolls does not move.
   A notch of a mouse is one step. The small moves of a trackpad are gathered, and the first of them counts at once */
const MAC=/Mac|iP/.test(navigator.platform||''),NOTCH=50,WH={z:'',x:-1,y:-1,at:-1e4,act:false,u:0,r:0};
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.clientX===WH.x&&e.clientY===WH.y)return;WH.x=e.clientX;WH.y=e.clientY;WH.z=zone(e.target)},true);
document.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;const z=zone(e.target),now=performance.now(),fresh=now-WH.at>200;WH.at=now;
  if(fresh){WH.act=!!z&&z===WH.z;WH.u=WH.r=0}if(!WH.act){WH.z='';return}e.preventDefault();if(z!==WH.z)return;
  // on a Mac the page follows the fingers, so there the numbers of the wheel are the other way round
  const nat=MAC!==!!S.whl,unit=e.deltaMode===1?NOTCH/3:e.deltaMode===2?NOTCH:1,up=(nat?1:-1)*e.deltaY*unit,right=(nat?-1:1)*e.deltaX*unit,wide=Math.abs(right)>Math.abs(up);
  const steps=(k,x,raw,notch,lead)=>{if(!x)return 0;if(e.deltaMode===0&&raw&&notch&&notch%120===0)return Math.sign(x)*Math.min(3,Math.round(Math.abs(notch)/120));if(fresh&&lead){WH[k]=0;return Math.sign(x)}if(WH[k]*x<0)WH[k]=0;WH[k]+=x;const n=Math.trunc(WH[k]/NOTCH);WH[k]-=n*NOTCH;return n};
  const u=steps('u',up,e.deltaY,e.wheelDeltaY,!wide),r=steps('r',right,e.deltaX,e.wheelDeltaX,wide);
  if(z==='map'){if(u)stepT(u,e.altKey);if(r)stepB(-r,e.altKey)}else{const d=wide?r:u;if(d)turn(z,d,e.altKey,wide)}},{passive:false});

/* a number is dragged like a slider: to the right or up is more. One drag is one step of undo. A press that does not move opens it for typing */
{let g=null;const end=()=>{if(!g)return;const{t,on}=g;g=null;document.body.classList.remove('scrub');if(!on&&t.isConnected)t.focus()};
 document.addEventListener('pointerdown',e=>{const t=e.target;if(e.button||e.pointerType==='touch'||!t.matches?.('.num')||t===document.activeElement)return;const z=zone(t);if(!z)return;g={t,z,x:e.clientX,y:e.clientY,n:0,on:false};t.setPointerCapture(e.pointerId)});
 document.addEventListener('mousedown',e=>{if(g)e.preventDefault()});
 document.addEventListener('pointermove',e=>{if(!g)return;const d=e.clientX-g.x-(e.clientY-g.y);if(!g.on&&Math.abs(d)<4)return;g.on=true;document.body.classList.add('scrub');const n=Math.trunc(d/10);if(n!==g.n){const s=n-g.n;g.n=n;hold=!!g.went;g.went=true;turn(g.z,s,e.altKey);hold=false}});
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)}

/* a double press on a slider goes back to the number it starts from. A corner goes back to the shared table */
const HOME={olI:.1,sizeI:96,gapI:1,skO:.5};
document.addEventListener('dblclick',e=>{const t=e.target;if(!t.matches?.('input[type=range]'))return;const z=zone(t),[k,id]=z.split(':');
  if(k==='t')setT(.75);else if(k==='b')setP(.5);else if(k==='i'&&id in HOME){t.value=HOME[id];t.dispatchEvent(new Event('input',{bubbles:true}))}
  else if(k==='m'){const m=handles().find(m=>m.id===id);if(m&&!m.r&&m.i!==undefined&&kindOf(S.n,m.i))ACT.table(m.i)}});

/* something is drawn with another version of a letter in its place, and then everything is as it was */
function as(n,l,f){const m=M[n],t=T[n];M[n]=l;tie(n);try{return f()}finally{M[n]=m;if(t)T[n]=t;else delete T[n]}}
/* the letter before the last change, for as long as the key is held */
let peek=false;
const before=n=>{for(let i=past.length-1;i>=0;i--){const x=past[i];if(x.n===n||x.n==='*'){const o=JSON.parse(x.j),l=x.n==='*'?o.M[n]:o;if(l&&JSON.stringify(l)!==JSON.stringify(M[n]))return l}}return null};
function peekOn(){const l=before(S.n);if(!l){toast('עוד לא השתנה כלום באות הזו.');return}peek=true;const s=[S.sel,S.shp,S.on];S.sel=null;S.shp=-1;S.on=false;as(S.n,l,boards);[S.sel,S.shp,S.on]=s;toast('כך האות הייתה לפני השינוי האחרון.')}
const peekOff=()=>{if(!peek)return;peek=false;$('toast').hidden=true;boards()};
