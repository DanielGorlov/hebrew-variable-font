# independent method: outline geometry (fontTools + shapely-free area pen), no raster
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
D='/tmp/hf/';l=json.load(open('/mnt/project-files/research/deep-2026-12-24/letter-measures.json'))
def crosses(gs,g,y):
    from fontTools.pens.basePen import BasePen
    xs=[]
    class P(BasePen):
        def _moveTo(s,p): s.p0=s.c=p
        def seg(s,a,b):
            if (a[1]<=y<b[1]) or (b[1]<=y<a[1]): xs.append((a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]), 1 if b[1]>a[1] else -1))
        def _lineTo(s,p): s.seg(s.c,p); s.c=p
        def _curveToOne(s,a,b,c):
            q=s.c;pv=q
            for i in range(1,41):
                t=i/40;u=1-t;pt=tuple(u**3*q[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t**3*c[k] for k in(0,1));s.seg(pv,pt);pv=pt
            s.c=c
        def _closePath(s): s.seg(s.c,s.p0)
    gs[g].draw(P(gs)); xs.sort(); r=[];w=0
    for x,d in xs:
        if w==0: st=x
        w+=d
        if w==0: r.append((st,x))
    return r
for name,f,ax in [('Heebo 900','heebo__Heebo[wght].ttf',{'wght':900}),('Rubik 900','rubik__Rubik[wght].ttf',{'wght':900}),('OpenSans 100/800','opensans__OpenSans[wdth,wght].ttf',{'wght':800,'wdth':100}),('Karantina 700','karantina__Karantina-Bold.ttf',None),('OURS heavy','ours.ttf',{})]:
    t=TTFont(D+f)
    if ax is not None:
        full={a.axisTag:ax.get(a.axisTag,a.defaultValue) for a in t['fvar'].axes}; t=inst(t,full)
    gs=t.getGlyphSet();cm=t.getBestCmap();g=cm[ord('ח')]
    bp=BoundsPen(gs);gs[g].draw(bp);x0,y0,x1,y1=bp.bounds;H=y1-y0
    r=crosses(gs,g,y1-.62*H)
    adv=t['hmtx'][g][0]
    print(name,'ח stems/counter',[round((b-a)/H*15,2) for a,b in r],[round((r[i+1][0]-r[i][1])/H*15,2) for i in range(len(r)-1)],'w',round((x1-x0)/H*15,2),'gap',round((adv-(x1-x0))/H*15,2),'| json w',l[name]['ח']['w'],'gap',round(l[name]['ח']['l']+l[name]['ח']['r'],2),'box',l[name]['ח']['box'])
