import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
M=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
for a in sys.argv[1:]:
    f,ss,d,l=a.split('|');n=f.split('/')[-1].split('.')[0]+'_'+ss
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',ss,'-t',d,'-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    s,_=M.transcribe(x,language=l or None,vad_filter=False,word_timestamps=True);R=[]
    for g in s:R.append([round(float(ss)+g.start,2),round(float(ss)+g.end,2),' '.join(f'{w.word.strip()}<{float(ss)+w.start:.2f}>' for w in g.words)])
    json.dump(R,open(f'tx_{n}.json','w'),ensure_ascii=False)
    print('##',n);[print(r[0],r[1],r[2]) for r in R];sys.stdout.flush()
