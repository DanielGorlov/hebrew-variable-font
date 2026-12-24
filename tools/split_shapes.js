// On a copy: every letter from several shapes, as in ח. Usage: node tools/split_shapes.js in.json out.json
const fs=require('fs'),d=require('path').join(__dirname,'../lab/src/');const E=new Function(fs.readFileSync(d+'engine.js','utf8')+fs.readFileSync(d+'structure.js','utf8')+';return{X,Y,R,bend,bare,mkST,num}')();
const N=(x,y)=>({x,y}),side=i=>({i}); // a new point, or one on the right side of the letter as high as point i
const PLAN={
 'ד':[[2,3,4,1],[5,6,7,8,0]],'ר':[[2,3,N(10,2),1],[N(10,2),4,5,6,0]],'ו':[[2,3,N(3,2),1],[N(3,2),4,5,6,0]],
 'ת':[[3,4,N(11,2),2],[N(11,2),5,6,7,8],[1,9,10,11,12,0]],'כ':[[7,8,N(9,2),6],[5,N(9,2),9,0,1,2,3,4]],'נ':[[3,4,N(6,2),2],[1,N(6,2),5,6,7,8,9,0]],
 'ם':[[2,3,N(11,2),1],[9,N(11,2),4,N(7,15),7,8],[10,11,N(7,15),5,6,0]],'ס':[[6,7,N(11,2),5],[12,N(11,2),8,0,9,10,11],[13,14,N(7,15),1,2,3,4]],
 // the ink above the slit of the 900 belongs to the left stem, all the way to the right side; in the other weights it has no height
 'מ':[[0,1,N(11,2),16],[9,side(9),2,3,4,5,6,7,8],[N(11,2),side(9),10,11,12,13,14,15]]};
const SIZE={'ד':9,'ר':7,'ו':7,'ת':13,'כ':10,'נ':10,'ם':12,'ס':15,'מ':17};
function split(n,l){const plan=PLAN[n],T=E.bare(l);if(!plan||T.N!==SIZE[n])return l;const used=new Set,out={...l,q:plan.map(()=>0),o:JSON.parse(JSON.stringify(l.o))},flat=[];
 out.sh=plan.map(ring=>[ring.map((p,j)=>{const first=typeof p==='number'&&!used.has(p);if(first)used.add(p);flat.push([p,first]);return first&&T.arc[p]&&ring[(j+ring.length-1)%ring.length]===T.p[p]?E.bend(T,p):[0,0]})]);
 for(const k in T.arc)if(!flat.some(([p,f],j)=>p===+k&&f))throw n+' lost a curve';
 const one=v=>{const P=flat.map(([p,f])=>typeof p==='number'?[E.X(v,p),E.Y(v,p),f?E.R(T,v,p):0]:p.i!==undefined?[l.w,E.Y(v,p.i),0]:[p.x,p.y,0]);return[...P.flatMap(q=>[E.num(q[0]),E.num(q[1])]),...P.map(q=>E.num(q[2]))]};
 for(const o of out.o)for(const k in o.L)for(const s of o.L[k])s.v=one(s.v);
 if(l.ix)out.ix=l.ix.map(i=>flat.findIndex(([p,f])=>f&&p===i));return out}
const src=JSON.parse(fs.readFileSync(process.argv[2])),res={};for(const n in src)res[n]=split(n,src[n]);fs.writeFileSync(process.argv[3],JSON.stringify(res));
for(const n in res)console.log(n,src[n].sh.length,'→',res[n].sh.length,res[n].sh.map(s=>s[0].filter(q=>q.length>2).length).join('/'),'curves');
