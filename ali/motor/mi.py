import json,urllib.request,urllib.parse,sys
def g(q):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',generator='search',gsrsearch=q,gsrnamespace=6,gsrlimit=40,prop='imageinfo',iiprop='url|size|extmetadata',iiextmetadatafilter='LicenseShortName|DateTimeOriginal',format='json'))
    r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (documentary research)'})
    try:d=json.load(urllib.request.urlopen(r,timeout=40))
    except Exception as e:print(q,e);return
    print('##',q)
    for p in d.get('query',{}).get('pages',{}).values():
        i=p['imageinfo'][0];m=i.get('extmetadata',{})
        print('  ',p['title'][5:100],'|',i['width'],i['height'],'|',m.get('LicenseShortName',{}).get('value'),'|',i['url'])
for q in sys.argv[1:]:g(q)
