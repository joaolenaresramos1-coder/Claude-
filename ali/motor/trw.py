import sys,subprocess,numpy as np
from src import SRC
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=1)
s,t,d=sys.argv[1].split(':');p=subprocess.run(['ffmpeg','-v','error','-ss',t,'-t',d,'-i',SRC[s],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
S,_=m.transcribe(np.frombuffer(p,np.float32),language='en',word_timestamps=True,beam_size=2,condition_on_previous_text=False)
print('##',sys.argv[1])
for x in S:print(' '.join(f"{w.word.strip()}<{float(t)+w.start:.1f}>" for w in x.words),f'|{float(t)+x.end:.1f}')
