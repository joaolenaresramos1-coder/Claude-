import json,urllib.request,urllib.parse,time,sys,re,os
# uso: commons_search.py <proj> "prefix|query|n;..."
L=sys.argv[1];UA={'User-Agent':'DocumentaryResearchBot/1.0 (educational video project)'}
OK=('cc by','cc-by','cc0','public domain','domínio público','pd','attribution')
def get(u,js=True,tries=8):
  for i in range(tries):
    try:
      r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read();return json.loads(r) if js else r
    except urllib.error.HTTPError as e:
      if e.code in (400,404): return None
      time.sleep(60*(i+1))
    except Exception: time.sleep(10*(i+1))
mf=f'{L}/licencas.json';meta=json.load(open(mf)) if os.path.exists(mf) else {}
seen={v.get('file') for v in meta.values()}
for item in sys.argv[2].split(';'):
  pre,q,n=item.split('|');n=int(n);k=0
  d=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':30,'prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':1920}))
  pages=sorted((d or {}).get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',99))
  for p in pages:
    if k>=n:break
    t=p['title']
    if t in seen:continue
    try: ii=p['imageinfo'][0];em=ii['extmetadata']
    except Exception:continue
    lic=em.get('LicenseShortName',{}).get('value','?');art=re.sub('<[^>]+>','',em.get('Artist',{}).get('value','?')).strip()[:70]
    if not lic.lower().startswith(OK) or 'nc' in lic.lower().split() or ii.get('width',0)<700:continue
    if not t.lower().endswith(('.jpg','.jpeg','.png')):continue
    url=ii.get('thumburl') or ii['url']
    b=get(url,js=False)
    if not b or len(b)<20000:continue
    name=f"{pre}_{k}_{re.sub(r'[^a-z0-9]+','_',t[5:].rsplit('.',1)[0].lower())[:38].strip('_')}.jpg"
    open(f'{L}/img/{name}','wb').write(b);seen.add(t);k+=1
    meta[name]={'file':t,'license':lic,'artist':art,'url':ii.get('descriptionurl','')}
    json.dump(meta,open(mf,'w'),indent=1,ensure_ascii=False);time.sleep(3)
  print(q,k,flush=True);time.sleep(3)
print('FIM',len(meta))
