import json,sys
sys.path.insert(0,'/tmp/hf')
from m import INST
r=json.load(open('res.json'));I={i[0]:i for i in INST};faces={}
def ff(n):
  if n=='OURS':return 'ours.ttf',''
  _,f,ax,v=I[n];return f,','.join(f"'{a}' {x}" for a,x in zip(ax,v))
def g(n,t,px):
  f,v=ff(n);k='f'+str(abs(hash(f))%10**8);faces[k]=f
  H=.59 if n=='OURS' else r[n]['H'];fs=px/H
  return f'<span class=g style="font-family:{k};font-size:{fs:.1f}px;height:{px*1.62:.0f}px;line-height:{px*1.62:.0f}px;{"font-variation-settings:"+v if v else ""}">{t}</span>'
def het(L,W,R,px):
  c=px/15;w=(L+W+R)*c;rr=2 if W>=3 else 0
  p=f'M0 0H{w}V{15*c}H{(L+W)*c}V{2*c}'+(f'H{(L+rr)*c}A{rr*c} {rr*c} 0 0 0 {L*c} {(2+rr)*c}' if rr else f'H{L*c}')+f'V{15*c}H0V{5*c}A{3*c} {3*c} 0 0 1 {3*c} {2*c}H0Z'
  return f'<span class=g style="height:{px*1.62:.0f}px;display:inline-flex;align-items:center"><svg width="{w:.0f}" height="{px}" style="overflow:visible"><path d="{p}"/></svg></span>'
def cell(svg,a,b,mine=0):return f'<div class="c{" me" if mine else ""}">{svg}<b>{a}</b><i>{b}</i></div>'
def m(n):
  L,W,R=r[n]['het'];return f'<span dir=ltr>{L:.1f} | {W:.1f} | {R:.1f}</span>'
CSS='body{margin:0;background:#fff;color:#111;font-family:ui;padding:44px 48px;width:1300px;box-sizing:border-box}h2{font-size:25px;margin:0 0 4px}p{font-size:18px;margin:0 0 18px;color:#444}.r{display:flex;gap:34px;align-items:flex-end;margin-bottom:40px;flex-wrap:wrap}.c{text-align:center}.c b{display:block;font-size:17px;margin-top:2px}.c i{display:block;font-style:normal;font-size:16px;color:#555}.g{display:block;white-space:nowrap}.me b{color:#c2410c}.me svg path{fill:#c2410c}.me .g{color:#c2410c}.c .g{display:flex;justify-content:center}table{border-collapse:collapse}td{padding:0 22px 0 0;vertical-align:middle}td.n{font-size:18px;width:150px}'
def out(name,body):
  s=''.join(f'@font-face{{font-family:{k};src:url("../{f.replace("[","%5B").replace("]","%5D")}")}}' for k,f in faces.items())
  s+='@font-face{font-family:ui;src:url("../heebo__Heebo%5Bwght%5D.ttf");font-weight:100 900}'
  open(f'fig/{name}.html','w').write(f'<!doctype html><html lang=he dir=rtl><meta charset=utf-8><style>{s}{CSS}</style><body>{body}')
P=150
b='<h2>משקל: אותה אות מהדק לכבד</h2><p>המספרים הם גזע שמאל, חלל וגזע ימין, בקוביות (גובה האות 15). בפונטים אחרים שני הגזעים תמיד שווים.</p><div class=r>'
for n,l in (('Heebo 100','Heebo הכי דק'),('Heebo 400','Heebo רגיל'),('Heebo 900','Heebo הכי כבד'),('Rubik 900','Rubik הכי כבד'),('Karantina 700','Karantina כבד')):b+=cell(g(n,'ח',P),l,m(n))
b+='</div><h2>ארבע ה-ח׳ של דני</h2><p>הלבן נע מ-1 עד 8, והדיו לא מתחלק שווה בשווה.</p><div class=r>'
for a,x in (('קלה',(2,8,1)),('בינונית (המעבדה)',(7,3,1)),('הכי כבדה',(9,1,1)),('הכי כבדה, המרכז זז',(4,1,6))):b+=cell(het(*x,P),a,f'<span dir=ltr>{x[0]} | {x[1]} | {x[2]}</span>',1)
b+='</div><h2>רוחב: אותו משקל, מצר לרחב</h2><p>ב-Fredoka וב-Noto Sans רק החלל משתנה. ב-Open Sans משתנים גם הגזע וגם החלל.</p><div class=r>'
for n,l in (('Fredoka 75/700','Fredoka צר'),('Fredoka 100/700','Fredoka רגיל'),('Fredoka 125/700','Fredoka רחב'),('NotoSans 62.5/900','Noto Sans צר'),('NotoSans 100/900','Noto Sans רגיל'),('OpenSans 75/800','Open Sans צר'),('OpenSans 100/800','Open Sans רגיל')):b+=cell(g(n,'ח',105),l,m(n))
out('axes',b+'</div>')
faces.clear();F=(('OURS','שלנו'),('Karantina 700','Karantina'),('Rubik 900','Rubik'),('Heebo 900','Heebo'),('NotoSans 100/900','Noto Sans'),('Fredoka 100/700','Fredoka'))
def tab(sets,F,px):
  b='<table>'
  for n,l in F:b+=f'<tr class="{"me" if n=="OURS" else ""}"><td class=n>{l}</td>'+''.join(f'<td>{g(n,"ץק" if n=="RubikMono" and s=="פקז" else s,px)}</td>' for s in sets)+'</tr>'
  return b+'</table>'
out('pairs','<h2>אותיות דומות וחיבורים, במשקל הכבד</h2><p>ד ליד ר, ס ליד ם, ג ליד נ, ולבסוף החיבורים בתוך א ו-ג. שלנו: בלי קו מתאר.</p>'+tab(['דר','סם','גנ','אג'],F,92))
faces.clear()
F2=(('Karantina 700','Karantina'),('RubikMono','Rubik Mono'),('Rubik 900','Rubik'),('Heebo 900','Heebo'),('NotoSans 100/900','Noto Sans'),('Fredoka 100/700','Fredoka'))
out('missing','<h2>אותיות שעוד אין לנו, במשקל הכבד</h2><p>Karantina ו-Rubik Mono הכי קרובים לבנייה בלי אלכסונים.</p>'+tab(['לשצ','עהט','פקז'],F2,92))
