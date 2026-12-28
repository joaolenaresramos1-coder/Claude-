import numpy as np,wave,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from edl import *
sr=48000;N=int(END*sr);rng=np.random.default_rng(3)
def rd(p,ss=None,d=None):
    c=['ffmpeg','-v','error']+(['-ss',str(ss),'-t',str(d)] if ss is not None else [])+['-i',p,'-f','f32le','-ac','2','-ar',str(sr),'-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).astype(float).copy()
def fl(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos'),x,axis=0)
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=sr,output='sos'),x,axis=0)
def rms(x): return np.sqrt(np.mean(x**2)+1e-12)
def norm(x,db):
    e=np.abs(x).max(1);m=e>np.percentile(e,60);return x*10**(db/20)/rms(x[m])
def fade(x,a=.01,z=.03):
    a=int(a*sr);z=int(z*sr);x[:a]*=np.linspace(0,1,a)[:,None];x[-z:]*=np.linspace(1,0,z)[:,None];return x
def add(bus,x,t,g=1):
    i=int(t*sr);x=x[:max(0,N-i)];bus[i:i+len(x)]+=x*g
st=lambda m:np.stack([m,m],1)
ir=rng.normal(size=(int(2.6*sr),2))*np.exp(-np.arange(int(2.6*sr))/sr*2.6)[:,None];ir=fl(ir,250,5000);ir/=np.sqrt((ir**2).sum(0))
def rev(x,wet=.35):
    p=np.vstack([x,np.zeros((int(2.2*sr),2))]);w=fftconvolve(p,ir,axes=0)[:len(p)];return p+wet*w
def comp(x,thr=-20,ratio=4):
    e=np.sqrt(lp((x**2).mean(1),12,1).clip(1e-9));d=20*np.log10(e);g=np.minimum(0,(thr-d)*(1-1/ratio));return x*10**(g/20)[:,None]
def boom(d=1.6,f0=95,f1=34):
    t=np.arange(int(d*sr))/sr;f=f1+(f0-f1)*np.exp(-t*14);s=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*3.2);s=np.tanh(2.4*s)
    n=lp(rng.normal(size=len(t)),900)*np.exp(-t*22)*1.5;return st(s+n)
def punch():
    t=np.arange(int(.35*sr))/sr;s=np.sin(2*np.pi*np.cumsum(60+170*np.exp(-t*45))/sr)*np.exp(-t*13)
    n=fl(rng.normal(size=len(t)),700,5200)*np.exp(-t*55)*2.2;return st(np.tanh(2.2*(s+n)))
def whoosh(d=.5):
    n=int(d*sr);t=np.linspace(0,1,n);x=rng.normal(size=(n,2));return fl(x,400,6000)*(np.sin(np.pi*t**2.2)**2)[:,None]
def riser(d):
    n=int(d*sr);t=np.linspace(0,1,n);x=rng.normal(size=(n,2));o=np.zeros((n,2));
    for f,a in((600,0),(1800,.35),(4500,.65)): o+=fl(x,f*.6,f*1.6)*(np.clip((t-a)/(1-a),0,1)**2)[:,None]
    s=np.sin(2*np.pi*np.cumsum(90*2**(t*2.5))/sr)*t**2*.5;return o+st(s)
def bell():
    t=np.arange(int(2.2*sr))/sr;return st(sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((880,.5,2.2),(1244,.5,2.8),(1865,.45,3.5),(2637,.4,4.5),(3951,.3,7),(5230,.2,9))))
mus=np.zeros((N,2));sfx=np.zeros((N,2));vo=np.zeros((N,2));eng=np.zeros((N,2));crowd=np.zeros((N,2))
m=rd('../../w/mus/Volatile Reaction.mp3');seg=m[int(MUS0*sr):int((MUS0+STOP)*sr)].copy();add(mus,fade(seg,.005,.02),0)
# reforço da música (bumbo) na seção forte
# narração
import json
VV=np.load('../voz/v.npy');PP={o['id']:o for o in json.load(open('../voz/par3.json'))}
def nar(k,t,g=0):
    x=st(VV[int(PP[k]['pos']):int(PP[k]['pos'])+int(PP[k]['d']*sr)].astype(float));x=fl(x,75,15000);low=lp(x,220);x=x+.7*low;pr=fl(x,2500,6500);x=x+.35*pr
    x=comp(norm(x,-18),-22,4);x=np.tanh(1.5*norm(x,-16))/1.5;add(vo,rev(x,.06),t,10**(g/20))
nar(1,15.1);nar(2,24.0);nar(3,29.42);nar(4,34.05);nar(5,41.8,1);nar(6,49.55,1)
# locutor e comentaristas originais
def orig(p,ss,d,t,db,wet=.35,lo=180):
    x=rd(p,ss,d);x=fl(x,lo,7000);x=comp(norm(fade(x,.02,.08),-17),-22,5);add(eng,rev(np.tanh(1.4*x)/1.2,wet),t,10**(db/20))
orig(S['u77'],222.6,8.75,1.0,2.5,.25)
orig(S['belf'],210.85,2.4,11.0,-3.5,.2)
orig(S['fin'],264.95,.75,38.75,0,.3)
orig(S['wei'],400.4,4.2,44.7,-5,.2)
# plateia real (vibração depois do anúncio do nome dele)
cr=fl(rd('../../w/src/berbick.mp4',98.6,7.6),200,6500);cr=norm(cr,-20)
L=len(cr);x=int(.8*sr);w=np.linspace(0,1,x)[:,None];loop=cr[:-x].copy();loop[:x]=loop[:x]*w+cr[-x:]*(1-w)
c=np.vstack([loop]*9)[:N];env=np.interp(np.arange(N)/sr,[0,2,4,7.8,8.2,9.6,14.6,15.1,31,32.2,32.6,33.6,34.2,38.4,38.8,41.3,41.35,44.8,45.05,47,49.3,52.5,52.7,55.5,57],[.8,.7,.8,1.2,1.7,1.1,.8,.3,.3,.5,1.5,1.2,.25,.25,1.7,1.7,0,0,.9,.35,.05,.05,.5,.2,0])
crowd=c*env[:,None]*.75
# efeitos
for t,s,ss,v,dy,e in A:
    if 'hit' in e and t<STOP:
        big=v!=1 or 'z' in e
        add(sfx,punch(),t+e['hit'],.55)
        if big or t<2 or e['hit']>0: add(sfx,boom(1.2),t+e['hit'],.42)
for t in (3.68,6.40,7.90): add(sfx,boom(1.8),t,.55)
add(sfx,riser(2.4),D-2.4,.35);add(sfx,boom(2.4,120,30),D,.95);add(sfx,bell(),D,.22)
for kk in (14,37,51,63,75): add(sfx,whoosh(.55),T(kk)-.42,.55);add(sfx,boom(1.5),T(kk),.5)
add(sfx,riser(1.6),T(82)-1.6,.2)
# relógio dos 91 s
for i in range(24): 
    tt=np.arange(int(.03*sr))/sr;add(sfx,st(np.sin(2*np.pi*2400*tt)*np.exp(-tt*180)),27.0+i*1.35/24,.18)
# parada: coração + queda
hb=lambda:boom(.5,70,42)
for t in (41.45,41.7,42.7,42.95): add(sfx,hb(),t,.45)
add(sfx,boom(3.5,130,26),45.0,1.15);add(sfx,punch(),45.0,.8)
for i in range(4): add(sfx,hb(),46.2+i*1.1,.28);add(sfx,hb(),46.45+i*1.1,.2)
# base escura do trecho final (sintetizada)
n0=int(45.0*sr);t=np.arange(N-n0)/sr;pad=sum(a*np.sin(2*np.pi*f*t+p) for f,a,p in((55,.5,0),(55.4,.5,1),(82.4,.28,2),(110.3,.2,0),(130.8,.16,1),(164.8,.1,3)))*(1+.25*np.sin(2*np.pi*.4*t))
pad*=np.interp(t,[0,1.5,6.0,7.5,7.6,10.5,12],[0,.5,.8,1.1,.7,.5,0]);sfx[n0:]+=st(pad)*.13
add(sfx,riser(1.5),52.55-1.5,.25);add(sfx,boom(3.6,130,26),52.55,1.2);add(sfx,bell(),52.55,.16)
# ducking
def env_of(x,a=.02,r=.25):
    e=np.abs(x).max(1);h=480;e=e[:len(e)//h*h].reshape(-1,h).max(1);o=np.zeros_like(e);y=0
    for i,v in enumerate(e):
        y=v+(y-v)*np.exp(-h/sr/(a if v>y else r));o[i]=y
    return np.interp(np.arange(len(x)),np.arange(len(o))*h,o)
dv=np.clip(env_of(vo)/.12,0,1);de=np.clip(env_of(eng)/.12,0,1)
de*=np.interp(np.arange(N)/sr,[0,9.4,9.6,10.9,11.1,13.4,13.6,57],[1,1,0,0,.4,.4,1,1])
g=10**(-(np.maximum(dv*13.5,de*9))/20)
mg=np.interp(np.arange(N)/sr,[0,2,2.2,9.5,9.6,57],[1.1,1.1,.95,.95,1.12,1.12])
mus*=(.62*mg*g)[:,None];crowd*=(1-.55*np.maximum(dv,de*.5))[:,None]*1.1
sfx*=(1-.45*dv)[:,None]
mix=mus+sfx*.62+crowd*.6+vo*1.3+eng
mix=np.tanh(mix*1.05)
mix*=np.interp(np.arange(N)/sr,[0,END-.7,END],[1,1,0])[:,None]
for n,x in (('mus',mus),('sfx',sfx*.62),('crowd',crowd*.6),('vo',vo*1.3),('eng',eng)):
    print(n,' '.join('%d'%(20*np.log10(rms(x[i*sr*2:(i+1)*sr*2]))) for i in range(int(END/2))))
with wave.open('mix_raw.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(mix,-1,1)*32000).astype('<i2').tobytes())
