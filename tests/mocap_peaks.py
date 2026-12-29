# acha golpes no mocap: picos de velocidade de mao/pe relativos ao quadril
import sys,numpy as np
if __name__=="__main__": sys.path.insert(0,sys.argv[1])
def load(p):
    L=open(p,errors='ignore').read().split('\n');J=[];st=[];i=0
    while not L[i].startswith('MOTION'):
        s=L[i].split()
        if s and s[0] in('ROOT','JOINT','End'):
            J.append(dict(n=s[1] if s[0]!='End' else st[-1]['n']+'_end',p=J.index(st[-1]) if st else -1,ch=[]));st.append(J[-1])
        elif s and s[0]=='OFFSET': st[-1]['o']=np.array([float(x) for x in s[1:]])
        elif s and s[0]=='CHANNELS': st[-1]['ch']=s[2:]
        elif s and s[0]=='}': st.pop()
        i+=1
    D=np.array([[float(x) for x in l.split()] for l in L[i+3:] if l.strip()]);return J,D
def fk(J,D):
    from scipy.spatial.transform import Rotation as R
    n=len(D);P={};Q={};c=0
    for j in J:
        d=D[:,c:c+len(j['ch'])];c+=len(j['ch']);pos=np.zeros((n,3))+j['o'];
        ax=''.join(x[0] for x in j['ch'] if 'rot' in x);
        if any('pos' in x for x in j['ch']): pos=d[:,:3]
        q=R.from_euler(ax.upper(),d[:,-3:],degrees=True) if ax else R.identity(n)
        if j['p']<0: P[j['n']]=pos;Q[j['n']]=q
        else:
            pn=J[j['p']]['n'];P[j['n']]=P[pn]+Q[pn].apply(pos);Q[j['n']]=Q[pn]*q
    return P,Q
if __name__=='__main__':
    for f in sys.argv[2:]:
        J,D=load(f);P,Q=fk(J,D[1:]);
        out=[]
        hip=P['Hips'];fw=Q['Hips'].apply([0,0,1]);fw[:,1]=0;fw/=np.linalg.norm(fw,axis=1)[:,None]; rt=np.cross([0,1,0],fw)
        for k in('LeftHand','RightHand','LeftFoot','RightFoot'):
            d=P[k]-hip;ext=(d*fw).sum(1);v=np.gradient(P[k]-hip,axis=0)*120*.056444;sp=np.linalg.norm(v,axis=1)
            sp=np.convolve(sp,np.ones(5)/5,'same');i=0
            th=4.2 if 'Hand' in k else 4.8
            while i<len(sp):
                if sp[i]>th:
                    e=i
                    while e<len(sp) and sp[e]>2.: e+=1
                    m=i+int(np.argmax(sp[i:e])) if e>i else i
                    sh=P['Head'];out.append((m,k,round(sp[m],1),'ext%.2f'%(ext[min(e,len(ext)-1)]*.056),'h%.2f'%(P[k][min(e,len(sp)-1),1]*.056),'v(%.0f,%.0f,%.0f)'%((v[m]*rt[m]).sum(),v[m][1],(v[m]*fw[m]).sum())));i=e+15
                i+=1
        out.sort();print(f[-9:-4],len(D),'headY%.2f'%(P['Head'][0,1]*.056),' '.join(f"{a}:{b[0]}{'H' if 'Hand' in b else 'F'}{c}/{d}/{e}/{g}" for a,b,c,d,e,g in out)[:3000])
