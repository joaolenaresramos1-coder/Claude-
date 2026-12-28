import sys,wave,numpy as np,json
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
i=int(sys.argv[1]);w=wave.open('voz3/parte0.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;sr=24000
h=240;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));K=np.ones(40)/40;es=np.convolve(e,K,'same')
L=len(x)/sr;cut=[0]
for k in range(1,8):
    c=int(L*k/8*100);r=es[c-800:c+800];cut.append((c-800+int(r.argmin()))/100)
cut.append(L)
m=WhisperModel('small',compute_type='int8',cpu_threads=1);out=[]
for j in (i,i+4):
    a,b=cut[j],cut[j+1];y=resample_poly(x[int(a*sr):int(b*sr)],2,3).astype(np.float32)
    for s in m.transcribe(y,language='pt',beam_size=2,word_timestamps=True,condition_on_previous_text=False)[0]:
        for q in s.words: out.append((round(a+q.start,3),round(a+q.end,3),q.word.strip()))
    json.dump(out,open(f'voz3/w{i}.json','w'));print(i,j,len(out),flush=True)
