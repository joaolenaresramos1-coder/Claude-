# tempo e fase de cada faixa (fluxo espectral + autocorrelacao)
import numpy as np,subprocess,json
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import stft
U="Volatile Reaction,The Descent,Decisions,Dark Walk,Movement Proposition,Clash Defiant,Hitman,Strength of the Titans,Take the Lead,Five Armies,Gathering Darkness,Impact Prelude,Prelude and Action,Exit the Premises,Crossing the Chasm,Killers,The Complex,Undaunted,Rising Game,Rynos Theme,Interloper,Metalmania,Mechanolith,Neolith,Firebrand,Echoes of Time v2,Aftermath,Greta Sting,Stay the Course,Ossuary 5 - Rest,Virtutes Instrumenti,Despair and Triumph,Perspectives".split(',')
def f(n):
    sr=22050;x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'mus/{n}.mp3','-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.float32)
    h=256;_,_,Z=stft(x,sr,nperseg=1024,noverlap=1024-h);M=np.log1p(50*np.abs(Z));o=np.maximum(0,np.diff(M,axis=1)).sum(0);k=int(.4*sr/h);o=o-np.convolve(o,np.ones(k)/k,'same');o=np.maximum(o,0);fr=sr/h
    b=(0,0,0)
    for bpm in np.arange(80,181,.25):
        p=60/bpm*fr;ph=np.arange(0,p,1.)
        n_=int(len(o)/p)-1
        if n_<8:continue
        s=[o[np.minimum((q+np.arange(n_)*p).astype(int),len(o)-1)].mean() for q in ph];j=int(np.argmax(s));v=s[j]/ (o.mean()+1e-9)
        if v>b[0]:b=(v,bpm,ph[j]/fr)
    # energia grave/total
    g=np.abs(Z)[:8].mean()/np.abs(Z).mean();e=[int(round(20*np.log10(np.sqrt((x[i:i+sr*10]**2).mean())+1e-6))) for i in range(0,len(x)-sr*10,sr*10)]
    return n,round(b[1],2),round(b[2],3),round(b[0],2),round(float(o.std()/ (o.mean()+1e-9)),1),len(x)/sr,max(e)
with ProcessPoolExecutor(4) as e: R=list(e.map(f,U))
for r in sorted(R,key=lambda r:-r[3]):print(*r)
json.dump({r[0]:r[1:4] for r in R},open('beats.json','w'))
