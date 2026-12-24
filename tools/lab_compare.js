// Compare two saved lab versions. Usage: node tools/lab_compare.js before.json|start after.json out-prefix
// Uses the lab's own outline code, so what is compared is exactly what the lab draws.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const src=fs.readFileSync(path.join(__dirname,'../lab/old/lab-2026-12-24.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error('lab code moved: '+a);return src.slice(i,j)};
const lib=cut('/* polygon-clipping','</script>');
const w={};new Function('window','self','globalThis',lib.replace(/^\/\*.*?\*\//,'')).call(w,w,w,w);
const api=new Function('window',cut('const R=(x','const KEY=')+cut('const SG=','let MID=0')+'return{START,outline,poly,pc}')(w);
const {START,outline,pc}=api,H=15;
const load=f=>f==='start'?START:JSON.parse(fs.readFileSync(f,'utf8'));
const [,,fa,fb,out]=process.argv,A=load(fa),B=load(fb);
const ring=r=>r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2;
const area=m=>m.reduce((s,pg)=>s+pg.reduce((t,r,i)=>t+(i?-1:1)*Math.abs(ring(r)),0),0);
const toM=l=>{let all=[];for(const p of l.p){const q=api.poly(p);all=p.mode==='cut'?(all.length?pc.difference(all,q):all):(all.length?pc.union(all,q):[q])}return all};
const toD=m=>m.map(g=>g.map(r=>'M'+r.map(q=>q.join(' ')).join('L')+'Z').join('')).join('');
const shift=(m,d)=>m.map(g=>g.map(r=>r.map(([x,y])=>[x+d,y])));
const COL={roof:'#4878dc',stem:'#3ca05a',fill:'#f5c846',foot:'#965ac8',arm:'#1eaaaf'};
const names=[...new Set(B.map(l=>l.n).concat(A.map(l=>l.n)))].sort((a,b)=>a.localeCompare(b,'he')),find=(v,n)=>v.find(l=>l.n===n);
const stats=names.map(n=>{const a=find(A,n),b=find(B,n);const f=l=>l&&{w:l.w,ink:+(area(toM(l))/(l.w*H)).toFixed(3)};return{n,before:f(a),after:f(b)}});
// How alike two letters are: shared ink / total ink, aligned on the right edge
const like=(v,x,y)=>{const a=find(v,x),b=find(v,y);if(!a||!b)return null;const p=shift(toM(a),-a.w),q=shift(toM(b),-b.w);return+(area(pc.intersection(p,q))/area(pc.union(p,q))).toFixed(3)};
const pairs=[];for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++)pairs.push([names[i]+names[j],like(A,names[i],names[j]),like(B,names[i],names[j])]);
pairs.sort((x,y)=>(y[2]||0)-(x[2]||0));
console.log(JSON.stringify({stats,pairs:pairs.slice(0,12)},null,0).replace(/\},\{/g,'},\n{').replace(/\],\[/g,'],\n['));
const U=11,black=l=>`<path d="${toD(toM(l))}" fill="#151515" fill-rule="evenodd"/>`;
const parts=l=>{const g=outline(l),id='c'+Math.random().toString(36).slice(2);return`<clipPath id="${id}"><path d="${g.all}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">`+l.p.map((p,i)=>g.parts[i]?`<path d="${g.parts[i]}" fill="${COL[p.role]}" stroke="${COL[p.role]}" stroke-width=".06" fill-rule="evenodd"/>`:'').join('')+'</g>'};
const diff=(a,b)=>{const p=shift(toM(a),b.w-a.w),q=toM(b),o=(m,c)=>m.length?`<path d="${toD(m)}" fill="${c}" fill-rule="evenodd"/>`:'';return o(pc.intersection(p,q),'#d9d9d6')+o(pc.difference(p,q),'#e1553f')+o(pc.difference(q,p),'#1f6feb')};
const cell=(l,inner,wd)=>`<td>${l?`<svg width="${(wd+1)*U}" height="${(H+.4)*U}" viewBox="${l.w-wd-.5} -.2 ${wd+1} ${H+.4}">${inner}</svg>`:'<span>חדשה</span>'}</td>`;
const wid=n=>Math.max(find(A,n)?.w||0,find(B,n)?.w||0);
const word=(v,t)=>{let x=0,o='';for(const ch of t){if(ch===' '){x-=5;continue}const l=find(v,ch);if(!l)continue;x-=l.w;o+=`<g transform="translate(${x} 0)">${black(l)}</g>`;x-=1.5}return`<svg width="1330" height="${1330*(H+1)/Math.max(-x,1)}" viewBox="${x} -.5 ${-x+.5} ${H+1}">${o}</svg>`};
const css='body{margin:0;padding:36px 40px;background:#fff;font:600 17px Heebo,Arial,sans-serif;color:#1b1b1b;width:max-content}td{padding:10px 7px;vertical-align:bottom;text-align:center}table+table{margin-top:34px;border-top:1px solid #e3e3e0;padding-top:26px}th{text-align:right;padding-left:18px;white-space:nowrap;font-weight:600}span{color:#8b8b88;font-size:14px}h2{font-size:17px;margin:0 0 10px}svg{display:block}.w+.w{margin-top:36px}i{display:inline-block;width:13px;height:13px;border-radius:3px;margin-left:6px;vertical-align:-1px}p{margin:14px 0 0;font-weight:400;font-size:15px}p b{font-weight:400;margin-left:22px}';
const page=b=>`<!DOCTYPE html><html dir="rtl"><meta charset="utf-8"><style>${css}</style><body>${b}</body></html>`;
// Two blocks of letters, one above the other, so it stays readable on a phone
const block=names=>{const row=(t,f)=>`<tr><th>${t}</th>${names.map(f).join('')}</tr>`;return`<table cellspacing="0">${row('לפני',n=>{const l=find(A,n);return cell(l,l&&black(l),wid(n))})}${row('אחרי',n=>{const l=find(B,n);return cell(l,l&&black(l),wid(n))})}${row('מה השתנה',n=>{const a=find(A,n),b=find(B,n);return cell(b,a&&b?diff(a,b):b&&black(b).replace('#151515','#1f6feb'),wid(n))})}${row('חלקים',n=>{const l=find(B,n);return cell(l,l&&parts(l),wid(n))})}</table>`};
const half=Math.ceil(names.length/2),one=page(block(names.slice(0,half))+block(names.slice(half))+`<p><b><i style="background:#1f6feb"></i>דיו שנוסף</b><b><i style="background:#e1553f"></i>דיו שירד</b><b><i style="background:#d9d9d6"></i>לא השתנה</b></p>`);
const T='מנגו סחתם אדכ';
const two=page(`<div class="w"><h2>לפני</h2>${word(A,T)}</div><div class="w"><h2>אחרי</h2>${word(B,T)}</div>`);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},deviceScaleFactor:2});
for(const[h,s]of[[one,'letters'],[two,'words']]){await p.setContent(h);await(await p.$('body')).screenshot({path:`${out}-${s}.png`})}await b.close()})();
