import json,numpy as np
r2=json.load(open('/tmp/hf/res2.json'));r1=json.load(open('/tmp/hf/res.json'))
B=['NotoSans 100/900','OpenSans 100/800','Fredoka 100/700','Rubik 900','Heebo 900','Assistant 800','Karantina 700','Secular 400','MPlus 900','Alef 700','Plex 700','Arimo 700']
R=['NotoSans 100/400','OpenSans 100/400','Fredoka 100/400','Rubik 400','Heebo 400','Assistant 400','Alef 400','Plex 400','Arimo 400','Varela 400','MiriamLibre 400']
T=['NotoSans 100/100','Heebo 100','Assistant 200','Plex 100','MPlus 100','OpenSans 100/300','Rubik 300','Fredoka 100/300']
for nm,L in(('thin',T),('reg',R),('black',B)):
  sp=[r2[n]['ח']['l']+r2[n]['ח']['r'] for n in L];w=[r1[n]['het'][1] for n in L];ra=[a/b for a,b in zip(sp,w)]
  print(nm,'gap',np.round(np.percentile(sp,[0,50,100]),2),'counter',np.round(np.percentile(w,[0,50,100]),2),'ratio',np.round(np.percentile(ra,[0,50,100]),2),'roof/stem',np.round(np.percentile([r1[n]['roof']/r1[n]['het'][0] for n in L],[0,50,100]),2),'inkbox ח',np.round(np.percentile([r2[n]['ח']['box'] for n in L],[0,50,100]),2),'L-R max',max(abs(r1[n]['het'][0]-r1[n]['het'][2]) for n in L))
  for k,c in(('top','ל'),('bot','ן'),('bot','ק'),('bot','ס')): print('  ',c,k,np.round(np.percentile([r1[n]['L'][c][k] for n in L],[0,50,100]),2))
  print('  CV12',np.round(np.percentile([np.std(x)/np.mean(x) for x in [[r2[n][c]['col'] for c in 'אגדוחכמםנסרת'] for n in L]],[0,50,100]),3),'cx ח range',min(r2[n]['ח']['cx'] for n in L),max(r2[n]['ח']['cx'] for n in L), 'ה gap/roof',np.round([r2[n]['ה']['gap']/r1[n]['roof'] for n in L],2))
o=r2['OURS heavy']
def cv(side):
  l=[]
  for c in 'אגדוחכמםנסרת':
    ink=o[c]['col']*o[c]['adv'];a,b=side.get(c,(1,1));l.append(ink/(o[c]['w']+a+b))
  return round(np.std(l)/np.mean(l),3)
print('ours equal',cv({}),'half on open sides',cv({'ד':(.5,.5),'ר':(.5,1),'ג':(.5,.5),'כ':(.5,.5),'א':(.5,.5),'נ':(.5,1),'ת':(.5,1),'ס':(.5,.5),'מ':(1,1)}), 'zero-left ד ר',cv({'ד':(0,.5),'ר':(0,1),'ג':(.5,.5),'כ':(.5,.5),'א':(.5,.5),'נ':(.5,1),'ת':(.5,1),'ס':(.5,.5)}))
print({c:(o[c]['l'],o[c]['r'],round(o[c]['col'],2)) for c in o})
