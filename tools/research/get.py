import json,subprocess,urllib.request,re,concurrent.futures as cf,os,urllib.parse
fams="notosanshebrew notoserifhebrew ibmplexsanshebrew alef rubik arimo heebo tinos suezone fredoka handjet bonanova lunasima cousine amaticsc bellefair karantina assistant davidlibre googlesans secularone varelaround miriamlibre rubikmonoone frankruhllibre opensans mplusrounded1c mplus1p libertinusserif cardo playpensanshebrew gveretlevin".split()
def g(f):
  b='https://raw.githubusercontent.com/google/fonts/main/ofl/'+f+'/'
  try:
    m=urllib.request.urlopen(b+'METADATA.pb',timeout=20).read().decode()
    fs=re.findall(r'filename: "([^"]+)"',m)
    fs=[x for x in fs if 'Italic' not in x]
    pick=[x for x in fs if '[' in x] or [x for x in fs if re.search('Regular|Black|ExtraBold|-Bold|-Thin|-Light',x)]
    out=[]
    for x in pick:
      d=urllib.request.urlopen(b+urllib.parse.quote(x),timeout=40).read();open(f+'__'+x,'wb').write(d);out.append(x)
    return f,out,(re.findall(r'designer: "([^"]+)"',m) or [''])[0]
  except Exception as e: return f,str(e),''
with cf.ThreadPoolExecutor(8) as p:
  for r in p.map(g,fams):print(r)
