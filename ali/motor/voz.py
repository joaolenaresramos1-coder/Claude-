# aperta pausas longas, mantendo a voz natural; saida voz/v.npy + voz/par3.json
import json,wave,numpy as np,subprocess
L1={5,6,9,10,22,23,48,55,56,61,65,66,78,92,102,103,104,105,106,111,113,117,118,122,123,124,127,128,129,130,131,132,133,134}
P=json.load(open('voz/par.json'));w=wave.open('voz/parte0.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
if __name__=='__main__':
    out=[];buf=[];pos=0
    for o in P:
        i=o['i'];a=max(0,o['s']-.03);b=o['e']+.03;y=x[int(a*sr):int(b*sr)];h=sr//100
        e=20*np.log10(np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))+1e-6);q=e<-43;mx=.80 if i in L1 else .52
        keep=np.ones(len(y),bool);cuts=[];k=0
        while k<len(q):
            if q[k]:
                j=k
                while j<len(q) and q[j]:j+=1
                if (j-k)*.01>mx+.02:
                    s=int((k*.01+mx*.6)*sr);z=int((j*.01-mx*.4)*sr)
                    if k==0:s=0;z=int((j*.01-.04)*sr)
                    if j>=len(q):s=int((k*.01+.08)*sr);z=len(y)
                    keep[s:z]=False;cuts.append((s/sr,z/sr))
                k=j
            else:k+=1
        r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar',str(sr),'-i','-','-ar','48000','-f','f32le','-'],input=y[keep].astype(np.float32).tobytes(),capture_output=True).stdout
        v=np.frombuffer(r,np.float32).copy();n=int(.008*48000);v[:n]*=np.linspace(0,1,n);v[-n:]*=np.linspace(1,0,n)
        mp=lambda t:max(0,(t-a-sum(min(max(0,t-a-s),e_-s) for s,e_ in cuts)))
        out.append(dict(id=i,pos=pos,d=round(len(v)/48000,3),w=[[c[0],round(mp(c[1]),3),round(min(len(v)/48000,mp(c[2])),3)] for c in o['w']],t=o['t']));buf.append(v);pos+=len(v)
    np.save('voz/v.npy',np.concatenate(buf));json.dump(out,open('voz/par3.json','w'),ensure_ascii=False)
    print('voz',round(pos/48000/60,2),'min',[(o['id'],o['d']) for o in out[:6]])
