# Measures the roof, the base and the stems of eight letters in 14 open Hebrew families, in cubes (ח is 15 high), 28.12.2026. The fonts are the npm packages of fontsource, unpacked under /tmp/ref2
import glob,io,json,sys,subprocess,numpy as np
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
R='/tmp/ref2/'
def load(p):
    f=TTFont(p);f.flavor=None;b=io.BytesIO();f.save(b);return b.getvalue(),[a.axisTag for a in f['fvar'].axes] if 'fvar' in f else None,{a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in f['fvar'].axes} if 'fvar' in f else {}
def runs(v):
    v=np.concatenate([[0],v.astype(int),[0]]);d=np.diff(v);return list(zip(np.where(d==1)[0],np.where(d==-1)[0]))
def arr(data,axes,lim,w,c,S=600):
    f=ImageFont.truetype(io.BytesIO(data),S)
    if axes: f.set_variation_by_axes([w if t=='wght' else lim[t][1] for t in axes])
    im=Image.new('L',(S*2,S*2));ImageDraw.Draw(im).text((S//2,S//4),c,fill=255,font=f);a=np.array(im)>127;ys=np.where(a.any(1))[0];xs=np.where(a.any(0))[0];return a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
def meas(get):
    H=get('ח').shape[0];o={}
    u=15/H
    for c in 'חםרדוכנב':
        a=get(c);h,w=a.shape;m={}
        if c=='ו': cols=[int(w*.25)]
        elif c=='נ': cols=[int(w*.35)]
        elif c in 'רד': cols=[int(w*.4)]
        else: cols=[int(w*.45)]
        r=runs(a[:,cols[0]]);m['roof']=round((r[0][1]-r[0][0])*u,2)
        bcol=int(w*.4);rb=runs(a[:,bcol]);
        if c in 'םכנב' : m['base']=round((rb[-1][1]-rb[-1][0])*u,2)
        row=runs(a[int(h*.55)]) ;m['stems']=[round((e-s)*u,2) for s,e in row]
        m['w']=round(w*u,1);m['ink']=round(a.mean()*100);o[c]=m
    return o
if __name__=='__main__':
    L=[('Rubik','@fontsource-variable_rubik','rubik-hebrew-wght-normal',(300,500,700,900)),('Heebo','heebo','heebo-hebrew-wght-normal',(100,400,700,900)),('Assistant','assistant','assistant-hebrew-wght',(200,400,800)),('Noto Sans','noto-sans-hebrew','noto-sans-hebrew-hebrew-wght-normal',(100,400,700,900)),('Open Sans','open-sans','open-sans-hebrew-wght-normal',(300,500,800)),('Fredoka','fredoka','fredoka-hebrew-wght',(300,500,700)),('Secular','secular','secular-one-hebrew',(400,)),('Karantina300','karantina','karantina-hebrew-300',(300,)),('Karantina700','karantina','karantina-hebrew-700',(700,)),('Suez','suez','suez-one-hebrew',(400,)),('RubikMono','rubik-mono','rubik-mono-one-hebrew',(400,)),('Alef700','alef','alef-hebrew-700',(700,)),('Miriam700','miriam','miriam-libre-hebrew-700',(700,)),('FrankRuhl','frank','frank-ruhl-libre-hebrew-wght',(300,500,900)),('NotoSerif','noto-serif','noto-serif-hebrew-hebrew-wght-normal',(100,400,900))]
    out={}
    for n,d,p,ws in L:
        g=[x for x in glob.glob(R+'*/package/files/*.woff2') if x.split('/')[-1].startswith(p)]
        if not g: print('no',n);continue
        data,ax,lim=load(sorted(g)[0])
        for w in ws:
            try:o=meas(lambda c:arr(data,ax,lim,w,c))
            except Exception as e: print(n,w,'err',e);continue
            out[f'{n} {w}']=o
            print(f"{n} {w}: "+' | '.join(f"{c} r{m['roof']} "+(f"b{m['base']} " if 'base' in m else '')+'s'+'/'.join(map(str,m['stems']))+f" i{m['ink']}" for c,m in o.items()))
    json.dump(out,open('/tmp/six/meas.json','w'),ensure_ascii=False)
