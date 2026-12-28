import json,urllib.request,urllib.parse,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
J=[('evander-holyfield-usa-vs.-mike-tyson-usa-knockout-boxing-fight-hd','.mp4','holy.mp4'),
('tyson-vs-douglas','.mp4','douglas.mp4'),
('MikeTysonTheFallenChampTheUntoldStory','.mp4','fallen.mp4'),
('IronMikeUltimate10HourTribute','Part3Of3.mp4','p3.mp4'),
('yt_AqKLHYdHoZg','.mp4','hhs.mp4'),
('full-fight-jake-paul-vs.-mike-tyson-knockout-paul-vs.-tyson-november-15-2024','.mp4','paul.mp4'),
('mike-tyson-vs-roy-jones-jr.-28-11-20','.mp4','jones.mp4'),
('MikeTysonVsLennoxLewisFullFight','.mp4','lewis.mp4'),
('MikeTysonVsEvanderHolyfieldII1997FullFight','.mp4','holy2.mp4')]
def g(j):
    try:
        m=json.load(urllib.request.urlopen('https://archive.org/metadata/'+j[0],timeout=40))
        c=[x for x in m['files'] if x['name'].lower().endswith(j[1].lower()) and x.get('source')=='original'] or [x for x in m['files'] if x['name'].lower().endswith('.mp4')]
        x=c[0];u='https://archive.org/download/'+j[0]+'/'+urllib.parse.quote(x['name'])
        for _ in range(6):
            r=subprocess.run(['curl','-sL','-C','-','-o','src/'+j[2],u]).returncode
            import os
            if os.path.getsize('src/'+j[2])>=int(x['size']):break
        print(j[2],r,os.path.getsize('src/'+j[2])==int(x['size']),x['size'],x.get('width'),x.get('height'),x.get('length'),flush=True)
    except Exception as e: print(j[2],'ERRO',e,flush=True)
with ThreadPoolExecutor(5) as e: list(e.map(g,J))
