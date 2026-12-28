import sys,numpy as np,wave,re,json,subprocess
from faster_whisper import WhisperModel
from ren import IT,EV
a,z,o=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(z-a),'-i','mix.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
s,_=m.transcribe(x,language='pt',beam_size=1,condition_on_previous_text=False)
h=set(re.findall(r'\w+',' '.join(t.text for t in s).lower()))
r=[(x['id'],round(sum(w in h for w in ws)/len(ws),2)) for x in IT if x['k']=='nar' and a<=x['t'] and x['t']+x['d']<=z for ws in [re.findall(r'\w+',' '.join(w[0] for w in x['w']).lower())]]
print(o,'media',np.mean([v for _,v in r]).round(3),'baixos',[q for q in r if q[1]<.75])
