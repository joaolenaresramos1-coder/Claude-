import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('base.en',compute_type='int8',cpu_threads=2)
f,a,b,o=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-vn','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
with open(o,'w') as h:
    for i in range(0,len(x),16000*300):
        for s in m.transcribe(x[i:i+16000*300],beam_size=1,condition_on_previous_text=False)[0]:
            h.write(f"{a+i/16000+s.start:.1f}-{a+i/16000+s.end:.1f} {s.text.strip()}\n");h.flush()
