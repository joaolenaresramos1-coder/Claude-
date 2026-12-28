import json,wave,numpy as np,subprocess
L1={37,38,39,59,103,104,107,108,111,129,130,145,146,147,148,150,160,163,166,167,168}
L3={11,14,16,32,33,41,42,43,45,46,47,52,53,54,55,56,57,58,61,62,63,64,65,67,70,72,89,90,93,95,96,102,110,113,114,115,116,120,121,122,123,125,126,127,128,133,134,136,137,142,153,156,157,162}
if __name__=='__main__':
    P=json.load(open('voz3/par.json'));w=wave.open('voz3/parte0.wav');sr=24000;x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    out=[];buf=[];pos=0
    for o in P:
        i=o['i'];pid='a%d'%i if i<=6 else i+1
        a=max(0,o['s']-.03);b=o['e']+.03;y=x[int(a*sr):int(b*sr)]
        h=240;e=20*np.log10(np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))+1e-6);q=e<-43
        mx=.62 if pid in L1 else .32 if pid in L3 else .36
        if pid=='a5':mx=.6
        keep=np.ones(len(y),bool);cuts=[];k=0
        while k<len(q):
            if q[k]:
                j=k
                while j<len(q) and q[j]:j+=1
                d=(j-k)*.01
                if d>mx+.02:
                    s=int((k*.01+mx*.6)*sr);z=int((j*.01-mx*.4)*sr)
                    if k==0:s=0;z=int((j*.01-.04)*sr)
                    if j>=len(q):s=int((k*.01+.08)*sr);z=len(y)
                    keep[s:z]=False;cuts.append((s/sr,z/sr))
                k=j
            else:k+=1
        z=y[keep].copy()
        # emendas suaves
        T=1.0 if pid in L1 else 1.10 if pid in L3 else 1.06
        if isinstance(pid,str):T=1.0
        r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar',str(sr),'-i','-','-af',f'atempo={T}','-ar','48000','-f','f32le','-'],input=z.astype(np.float32).tobytes(),capture_output=True).stdout
        v=np.frombuffer(r,np.float32).copy();n=int(.008*48000);v[:n]*=np.linspace(0,1,n);v[-n:]*=np.linspace(1,0,n)
        mp=lambda t:max(0,(t-a-sum(min(max(0,t-a-s),e_-s) for s,e_ in cuts)))/T
        out.append(dict(id=pid,pos=pos,d=len(v)/48000,w=[[c[0],round(mp(c[1]),3),round(min(len(v)/48000,mp(c[2])),3)] for c in o['w']],t=o['t']));buf.append(v);pos+=len(v)
    np.save('voz3/v.npy',np.concatenate(buf));json.dump(out,open('voz3/par3.json','w'),ensure_ascii=False)
    print('voz',round(pos/48000/60,2),'min;',round(sum(len(o['w']) for o in out)/(pos/48000/60)),'ppm');print([(o['id'],round(o['d'],2)) for o in out[:6]])
