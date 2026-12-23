import json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
import concurrent.futures as cf
S=800
HEB='אבגדהוזחטיכלמנסעפצקרשתךםןףץ'
I=[]
def v(f,**k):I.append((f,k))
D='/tmp/hf/'
V={
'NotoSans':('notosanshebrew__NotoSansHebrew[wdth,wght].ttf',['wdth','wght']),
'NotoSerif':('notoserifhebrew__NotoSerifHebrew[wdth,wght].ttf',['wdth','wght']),
'OpenSans':('opensans__OpenSans[wdth,wght].ttf',['wdth','wght']),
'Fredoka':('fredoka__Fredoka[wdth,wght].ttf',['wdth','wght']),
'Rubik':('rubik__Rubik[wght].ttf',['wght']),'Heebo':('heebo__Heebo[wght].ttf',['wght']),
'Assistant':('assistant__Assistant[wght].ttf',['wght']),'FrankRuhl':('frankruhllibre__FrankRuhlLibre[wght].ttf',['wght']),
'MiriamLibre':('miriamlibre__MiriamLibre[wght].ttf',['wght']),'Arimo':('arimo__Arimo[wght].ttf',['wght']),
'Handjet':('handjet__Handjet[ELGR,ELSH,wght].ttf',['wght']),
}
INST=[]
R={'NotoSans':[(100,100),(100,400),(100,900),(62.5,100),(62.5,400),(62.5,900)],'NotoSerif':[(100,100),(100,400),(100,900),(62.5,400),(62.5,900)],
'OpenSans':[(100,300),(100,400),(100,800),(75,300),(75,400),(75,800)],'Fredoka':[(75,300),(75,700),(100,300),(100,400),(100,700),(125,300),(125,700)],
'Rubik':[300,400,900],'Heebo':[100,400,900],'Assistant':[200,400,800],'FrankRuhl':[300,400,900],'MiriamLibre':[400,700],'Arimo':[400,700]}
for n,l in R.items():
  for x in l: INST.append((n+' '+('/'.join(map(str,x)) if isinstance(x,tuple) else str(x)),V[n][0],V[n][1],x if isinstance(x,tuple) else (x,)))
ST={'Alef 400':'alef__Alef-Regular','Alef 700':'alef__Alef-Bold','Karantina 300':'karantina__Karantina-Light','Karantina 700':'karantina__Karantina-Bold','Secular 400':'secularone__SecularOne-Regular','Suez 400':'suezone__SuezOne-Regular','Plex 100':'ibmplexsanshebrew__IBMPlexSansHebrew-Thin','Plex 400':'ibmplexsanshebrew__IBMPlexSansHebrew-Regular','Plex 700':'ibmplexsanshebrew__IBMPlexSansHebrew-Bold','David 400':'davidlibre__DavidLibre-Regular','David 700':'davidlibre__DavidLibre-Bold','Varela 400':'varelaround__VarelaRound-Regular','Bellefair 400':'bellefair__Bellefair-Regular','MPlus 100':'mplus1p__MPLUS1p-Thin','MPlus 900':'mplus1p__MPLUS1p-Black','RubikMono':'rubikmonoone__RubikMonoOne-Regular'}
for n,f in ST.items(): INST.append((n,f+'.ttf',[],()))
from fontTools.ttLib import TTFont
def load(it,size=S):
  n,f,ax,val=it
  ft=ImageFont.truetype(D+f,size)
  if ax:
    order=[a.axisTag for a in TTFont(D+f,lazy=True)['fvar'].axes];d=dict(zip(ax,val));df={a.axisTag:a.defaultValue for a in TTFont(D+f,lazy=True)['fvar'].axes}
    ft.set_variation_by_axes([d.get(t,df[t]) for t in order])
  return ft
def glyph(ft,c,size=S):
  im=Image.new('L',(size*2,size*2),0);ImageDraw.Draw(im).text((size//2,int(size*1.2)),c,font=ft,fill=255,anchor='ls')
  a=np.asarray(im)>127;return a,ft.getlength(c)   # baseline row=1.2*size, origin col=size/2
def runs(l):
  d=np.diff(np.concatenate([[0],l.astype(int),[0]]));return list(zip(np.where(d==1)[0],np.where(d==-1)[0]))
def meas(it):
  ft=load(it);B=int(S*1.2);O=S//2;out={}
  G={c:glyph(ft,c) for c in HEB}
  a,adv=G['ח'];ys,xs=np.where(a)
  if len(ys)==0:return it[0],None
  top=ys.min();bot=ys.max()+1;H=bot-top
  def row(a,fr):return runs(a[int(top+fr*H)])
  r=row(a,.62);cx=None
  o={'H':H/S}
  if len(r)>=2:
    L=(r[0][1]-r[0][0]);W=r[-1][0]-r[0][1];Rr=r[-1][1]-r[-1][0];cx=(r[0][1]+r[-1][0])//2
    ro=runs(a[:,cx]);o.update(het=[round(q/H*15,2) for q in(L,W,Rr)],roof=round((ro[0][1]-ro[0][0])/H*15,2),hetw=round((xs.max()+1-xs.min())/H*15,2))
  o['L']={}
  for c in HEB:
    a,adv=G[c];ys,xs=np.where(a)
    x0,x1=xs.min(),xs.max()+1;y0,y1=ys.min(),ys.max()+1
    box=a[top:bot,x0:x1];q=lambda z:round(z/H*15,2)
    o['L'][c]=dict(w=q(x1-x0),lsb=q(x0-O),rsb=q(O+adv-x1),top=q(top-y0),bot=q(y1-bot),ink=round(float(box.mean()),3))
  return it[0],o
if __name__=='__main__':
  with cf.ProcessPoolExecutor(4) as p:res=dict(p.map(meas,INST))
  json.dump(res,open('/tmp/hf/res.json','w'),ensure_ascii=False)
  print('name | ח L W R | roof | ח width | lsb+rsb ח | ink ח ס ם א ש | ascender ל | desc ק ן | over ס top/bot')
  for n,o in res.items():
    if not o or 'het' not in o:print(n,'-');continue
    L=o['L'];print(f"{n:18}",o['het'],o['roof'],o['hetw'],'|',round(L['ח']['lsb']+L['ח']['rsb'],2),'|',[L[c]['ink'] for c in 'חסםאש'],'|',L['ל']['top'],'|',L['ק']['bot'],L['ן']['bot'],'|',L['ס']['top'],L['ס']['bot'],L['ש']['bot'])
