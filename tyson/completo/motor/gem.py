import json,base64,sys,time,urllib.request,urllib.error
R='/home/user/Claude-/tyson/completo/'
txt=open(R+'narracao.txt').read().strip(); est=open(R+'estilo_voz.txt').read().strip()
body={"model":"gemini-3.8-flash-tts","input":[{"type":"user_input","content":[{"type":"text","text":txt,"annotations":[{"type":"speech_metadata","style":est}]}]}],"response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":"Mako"}]}}
t=time.time()
rq=urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions',json.dumps(body).encode(),{'Content-Type':'application/json','x-goog-api-key':'placeholder'})
try: raw=urllib.request.urlopen(rq,timeout=1500).read()
except urllib.error.HTTPError as e: print('HTTP',e.code,e.read()[:1500]); sys.exit(1)
open('voz/resp.json','wb').write(raw); d=json.loads(raw)
au=[c for s in d.get('steps',[]) if s.get('type')=='model_output' for c in s.get('content',[]) if c.get('type')=='audio']
print('t',round(time.time()-t),'partes',len(au),d.get('status'),d.get('usage'))
for i,c in enumerate(au): open(f'voz/parte{i}.wav','wb').write(base64.b64decode(c['data'])); print(c.get('mime_type'),len(c['data']))
