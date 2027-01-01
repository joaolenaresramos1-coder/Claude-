import urllib.request,urllib.parse,json,sys
from concurrent.futures import ThreadPoolExecutor
def f(q):
    u='https://archive.org/advancedsearch.php?'+urllib.parse.urlencode([('q',q),('fl[]','identifier'),('fl[]','title'),('fl[]','downloads'),('fl[]','item_size'),('rows','45'),('sort[]','downloads desc'),('output','json')])
    try:return q,json.load(urllib.request.urlopen(u,timeout=40))['response']['docs']
    except Exception as e:return q,[dict(identifier='ERR',title=str(e)[:100])]
S=set()
with ThreadPoolExecutor(4) as e:
    for q,d in e.map(f,sys.argv[1:]):
        print('##',q,len(d))
        for x in d:
            if x['identifier'] in S:continue
            S.add(x['identifier']);print('  ',x['identifier'],'|',str(x.get('title'))[:95],'|',round(x.get('item_size',0)/1e6),'MB')
