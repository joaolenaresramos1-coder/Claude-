import subprocess,numpy as np,json,re,unicodedata,sys
from faster_whisper import WhisperModel
m=WhisperModel('small',compute_type='int8',cpu_threads=2)
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','mix3.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
W=[]
A,B=float(sys.argv[1]),float(sys.argv[2])
for s in m.transcribe(x[int(A*16000):int(B*16000)],language='pt',word_timestamps=True,condition_on_previous_text=False)[0]:
    W+=[(w.word.strip(),round(A+w.start,2)) for w in s.words]
json.dump(W,open(f'tr_{int(A)}.json','w'))
