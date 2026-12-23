import sys;sys.path.insert(0,'/tmp/hf')
from m import *
from scipy import ndimage as nd
OUR='/mnt/project-files/axes-2026-12-24/HVF-axis-study.ttf'
def joint(a,H):
  dt=nd.distance_transform_edt(a);tot=a.sum()
  for r in np.arange(0.5,dt.max(),max(H/300,.5)):
    lab,n=nd.label(dt>r)
    if n>1:
      s=np.sort(nd.sum(a,lab,range(1,n+1)))[::-1]
      if s[1]>.06*(dt>r).sum() : return round(2*r/H*15,2)
  return None
def m2(it):
  if it[1]=='OUR':
    ft=ImageFont.truetype(OUR,S);
    if it[3]: ft.set_variation_by_axes(list(it[3]))
  else: ft=load(it)
  O=S//2;G={}
  for c in HEB:
    if it[1]=='OUR' and c not in 'אגדוחכמםנסרת':continue
    G[c]=glyph(ft,c)
  a,_=G['ח'];ys,xs=np.where(a);top,bot=ys.min(),ys.max()+1;H=bot-top;q=lambda z:round(float(z)/H*15,2)
  o={}
  for c,(a,adv) in G.items():
    ys,xs=np.where(a);x0,x1=xs.min(),xs.max()+1
    b=a[top:bot];ink=b.sum();yy,xx=np.where(b)
    o[c]=dict(w=q(x1-x0),l=q(x0-O),r=q(O+adv-x1),adv=q(adv),col=round(float(ink/(adv*H)),3),box=round(float(b[:,x0:x1].mean()),3),cx=round(float((xx.mean()-x0)/(x1-x0)),3))
  for c in 'דרהחתך':
    if c not in G:continue
    a,_=G[c];ys,xs=np.where(a);t=ys.min()
    up=a[t+int(.03*H):t+int(.12*H)];rx=np.where(up.any(0))[0].max();lo=np.where(a[top+int(.62*H)])[0].max();o[c]['over']=q(rx-lo)
    # corner cut at right-top: how far in the very top row starts vs max
    o[c]['corner']=q(xs.max()-np.where(a[t+max(1,int(.01*H))])[0].max())
  for c in 'אשמטעצתג':
    if c in G:o[c]['joint']=joint(G[c][0],H)
  if 'ה' in G:
    a,_=G['ה'];xs=np.where(a.any(0))[0];lx=np.where(a[top+int(.8*H)])[0].min();col=runs(a[:,lx+max(2,int(.02*H))]);o['ה']['gap']=q(col[1][0]-col[0][1]) if len(col)>1 else 0
  return it[0],o
LISTW=['NotoSans 100/900','OpenSans 100/800','Fredoka 100/700','Rubik 900','Heebo 900','Assistant 800','Karantina 700','Secular 400','MPlus 900','Alef 700','Plex 700','Arimo 700']
if __name__=='__main__':
  its=INST+[('OURS heavy','OUR',0,None)]
  with cf.ProcessPoolExecutor(4) as p:res=dict(p.map(m2,its))
  json.dump(res,open('/tmp/hf/res2.json','w'),ensure_ascii=False)
  med=lambda l:round(float(np.median(l)),2)
  reg=['NotoSans 100/400','OpenSans 100/400','Fredoka 100/400','Rubik 400','Heebo 400','Assistant 400','Alef 400','Plex 400','Arimo 400','Varela 400','MiriamLibre 400']
  for nm,L in (('REG',reg),('BLACK',LISTW)):
    print('==',nm,'letter: width(ח=11) | L side/ח side | R side/ח side | colour rel to ח | cx')
    for c in HEB:
      f=lambda k:med([k(res[n],c) for n in L])
      s=lambda r:(r['ח']['l']+r['ח']['r'])/2
      print(c,f(lambda r,c:r[c]['w']/r['ח']['w']*11),f(lambda r,c:r[c]['l']/s(r)),f(lambda r,c:r[c]['r']/s(r)),f(lambda r,c:r[c]['col']/r['ח']['col']),f(lambda r,c:r[c]['cx']))
  print('== colour CV (12 letters / 27), pairs, joints')
  for n in LISTW+['Heebo 400','Rubik 400','OURS heavy']:
    r=res[n];c12=[r[c]['col'] for c in 'אגדוחכמםנסרת'];g=lambda c,k:r.get(c,{}).get(k)
    b12=[r[c]['box'] for c in 'אגדחכמםנסרת']
    print(f"{n:18} meancol {np.mean(c12):.2f} CV {np.std(c12)/np.mean(c12):.3f} boxCV {np.std(b12)/np.mean(b12):.3f} | over ד {g('ד','over')} ר {g('ר','over')} ך {g('ך','over')} corner ד {g('ד','corner')} ר {g('ר','corner')} ה-gap {g('ה','gap')} | joints א {g('א','joint')} ש {g('ש','joint')} מ {g('מ','joint')} ט {g('ט','joint')} ע {g('ע','joint')} צ {g('צ','joint')} ת {g('ת','joint')} ג {g('ג','joint')}")
  r=res['OURS heavy'];print({c:(r[c]['w'],r[c]['col'],r[c]['box'],r[c]['cx']) for c in r})
