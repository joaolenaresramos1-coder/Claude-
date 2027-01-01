import urllib.request,urllib.parse,json,sys
from concurrent.futures import ThreadPoolExecutor
Q=sys.argv[2:]
def dm(q):
    try:
        u='https://api.dailymotion.com/videos?'+urllib.parse.urlencode(dict(search=q,limit=25,fields='id,title,duration,owner.screenname,created_time,available_formats'))
        r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=25))
        return q,[(v['id'],v['title'][:90],v['duration'],v['owner.screenname'],(v.get('available_formats') or ['?'])[-1]) for v in r['list']]
    except Exception as e:return q,[('ERR',repr(e)[:200])]
with ThreadPoolExecutor(6) as e:
    seen=set()
    for q,l in e.map(dm,Q):
        print('##',q)
        for x in l:
            if x[0] in seen:continue
            seen.add(x[0]);s=' '.join(map(str,x)).lower()
            if 'ali' in s or 'clay' in s or 'ERR' in x[0]:print('  ',*x,sep=' | ')
