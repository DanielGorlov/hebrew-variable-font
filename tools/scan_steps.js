// Every visible part of every letter from weight to weight, in 81 states of the other sliders, and where the step changes the most. Usage: node tools/scan_steps.js
const A=require('./even_rules');
const ALL=[...'חתםסמכנורד'];
const parts=(n,z)=>{ if('חםסמ'.includes(n)){const o={stemL:z.l,white:z.x-z.l,stemR:z.W-z.x,roof:z.R,whiteH:z.end-z.R,rTop:z.up}; if(n!=='ח'){o.base=15-z.end;o.rBR=z.lr;} if(n==='ס')o.rBL=z.ll; if(n==='מ'){o.slit=z.sr-z.sl;o.foot=z.W-z.sr;o.turn=z.turn;o.drop=z.drop} return o}
 if(n==='ת')return{stemL:z.L-z.out,white:z.a-z.L,stemR:z.W-z.a,roof:z.R,foot:15-z.y,rTop:z.c};
 if('כנ'.includes(n))return{stem:z.r,roof:z.R,base:15-z.y,whiteH:z.y-z.R,roofLen:z.W-z.x0,r:z.c};
 return{W:z.W,stem:z.end-z.a,over:z.a,roof:z.R,depth:z.d,high:z.h,r:z.c,neck:z.end-z.a-z.d}};
module.exports={A,ALL,parts};
if(require.main===module){
const f=v=>v.map(x=>(+x.toFixed(2)).toString().padStart(5)).join('');
const found={};let states=0;
for(const W of[9,13,17])for(const con of[0,.5,1])for(const q of[0,.25,.5])for(const h of[0,.5,1])for(const n of ALL){states++;
 const rows=[1,2,3,4,5,6,7,8,9].map(k=>parts(n,A.nums(n,k,q,W,h,con)));
 for(const p in rows[0]){const v=rows.map(r=>r[p]),d=v.slice(1).map((x,i)=>x-v[i]);const key=n+' '+p;
  // second difference: biggest change of step
  let worst=0,at=0;for(let i=1;i<8;i++){const c=Math.abs(d[i]-d[i-1]);if(c>worst+1e-6){worst=c;at=i+1}}
  const rev=d.some(x=>x>.02)&&d.some(x=>x<-.02);
  (found[key]??=[]).push({worst,at:at*100,rev,v,d,W,con,q,h,def:W===13&&con===.5&&q===0&&h===.5})}}
console.log(states);
console.log('DEFAULT state');for(const k in found){const x=found[k].find(x=>x.def);if(x.d.some(y=>Math.abs(y)>.001))console.log(k.padEnd(9),f(x.v),'|',f(x.d),x.worst>.3?'  <<'+x.worst.toFixed(2)+' @'+x.at:'')}
console.log('WORST state');for(const k in found){const x=found[k].reduce((a,b)=>b.worst>a.worst+1e-6?b:a);const m=found[k].filter(x=>x.worst>.6).length;if(x.worst>.6)console.log(k.padEnd(9),f(x.v),'|',f(x.d),' '+x.worst.toFixed(2)+'@'+x.at,`W${x.W} con${x.con} bal${x.q*200} h${x.h}`,m+'/81',x.rev?'REV':'')}
}
