import sys,subprocess,numpy as np
from src import SRC
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
for a in sys.argv[1:]:
    s,t,d=a.split(':');p=subprocess.run(['ffmpeg','-v','error','-ss',t,'-t',d,'-i',SRC[s],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    S,_=m.transcribe(np.frombuffer(p,np.float32),language='en',word_timestamps=True,vad_filter=False,condition_on_previous_text=False)
    print('##',a,flush=True)
    for x in S:print(f"{float(t)+x.start:.1f}-{float(t)+x.end:.1f} {x.text}",flush=True)
