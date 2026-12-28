import numpy as np,subprocess,json,re,wave
from scipy.signal import butter,sosfilt,fftconvolve
from plan3 import SRC,Q
from voz3 import L1,L3
import r4 as r2
sr=48000;IT=r2.IT;END=r2.END;SH=json.load(open('sh4.json'));N=int(END*sr);rng=np.random.default_rng(3);F4=np.float32
def rd(p,ss=None,d=None,af=None):
    c=['ffmpeg','-v','error']+(['-ss',str(ss),'-t',str(d)] if ss is not None else [])+['-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac','2','-ar',str(sr),'-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,F4).reshape(-1,2).copy()
fl=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos'),x,axis=0).astype(F4)
lp=lambda x,f,o=2:sosfilt(butter(o,f,fs=sr,output='sos'),x,axis=0).astype(F4)
def norm(x,db):
    n=max(1,len(x)//2400);e=np.sqrt((x[:n*2400].reshape(n,2400,2)**2).mean((1,2))+1e-12);g=e[e>np.percentile(e,35)];return x*(10**(db/20)/np.sqrt((g**2).mean()+1e-12))
def fade(x,a=.01,z=.03):
    a=max(1,int(a*sr));z=max(1,int(z*sr));x[:a]*=np.linspace(0,1,a,dtype=F4)[:,None][:len(x)];x[-z:]*=np.linspace(1,0,z,dtype=F4)[:,None][-len(x):];return x
def add(b,x,t,g=1.):
    i=int(t*sr);
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x)]+=(x*g).astype(F4)
st=lambda m:np.stack([m,m],1).astype(F4)
ir=rng.normal(size=(int(2*sr),2))*np.exp(-np.arange(int(2*sr))/sr*3)[:,None];ir=fl(ir,250,5000);ir/=np.sqrt((ir**2).sum(0))
def rev(x,wet):
    p=np.vstack([x,np.zeros((int(1.6*sr),2),F4)]);return p+wet*fftconvolve(p,ir,axes=0)[:len(p)].astype(F4)
def boom(d=1.6,f0=95,f1=34):
    t=np.arange(int(d*sr))/sr;s=np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*14))/sr)*np.exp(-t*3.2);return st(np.tanh(2.4*s)+lp(rng.normal(size=len(t)),900)*np.exp(-t*22)*1.5)
def punch():
    t=np.arange(int(.35*sr))/sr;return st(np.tanh(2.2*(np.sin(2*np.pi*np.cumsum(60+170*np.exp(-t*45))/sr)*np.exp(-t*13)+fl(rng.normal(size=len(t)),700,5200)*np.exp(-t*55)*2.2)))
def whoosh(d=.5):
    n=int(d*sr);t=np.linspace(0,1,n);return fl(rng.normal(size=(n,2)),400,6000)*(np.sin(np.pi*t**2.2)**2).astype(F4)[:,None]
def riser(d):
    n=int(d*sr);t=np.linspace(0,1,n);x=rng.normal(size=(n,2));o=np.zeros((n,2),F4)
    for f,a in((600,0),(1800,.35),(4500,.65)):o+=fl(x,f*.6,f*1.6)*(np.clip((t-a)/(1-a),0,1)**2).astype(F4)[:,None]
    return o+st(np.sin(2*np.pi*np.cumsum(90*2**(t*2.5))/sr)*t**2*.5)
def bell():
    t=np.arange(int(2.2*sr))/sr;return st(sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((880,.5,2.2),(1244,.5,2.8),(1865,.45,3.5),(2637,.4,4.5),(3951,.3,7),(5230,.2,9))))
def click():
    t=np.arange(int(.09*sr))/sr;return st(np.sin(2*np.pi*(900+900*np.exp(-t*60))*t)*np.exp(-t*55)+rng.normal(size=len(t))*np.exp(-t*400)*.4)
def ding():
    t=np.arange(int(1.1*sr))/sr;return st(sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((1318.5,.5,5),(1975.5,.35,6),(2637,.2,8))))
B0,P0,W0=boom(),punch(),whoosh()
T={(x['id']):x for x in IT};at=lambda k:T[k]['t'];en=lambda k:T[k]['t']+T[k]['d']
# ---- voz
AF='highpass=f=70,equalizer=f=170:t=q:w=1:g=2.5,equalizer=f=3600:t=q:w=1.1:g=2.5,equalizer=f=8500:t=h:w=3000:g=1,acompressor=threshold=-22dB:ratio=3.2:attack=6:release=120:makeup=2'
raw=np.load('voz3/v.npy').astype(F4);v=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af',AF,'-ac','2','-f','f32le','-'],input=raw.tobytes(),capture_output=True).stdout
v=norm(np.frombuffer(v,F4).reshape(-1,2).copy(),-17);v=np.tanh(1.4*v)/1.2;assert abs(len(v)-len(raw))<2000,(len(v),len(raw))
vo=np.zeros((N,2),F4)
for x in IT:
    if x['k']=='nar': add(vo,fade(v[int(x['pos']):int(x['pos'])+int(x['d']*sr)].copy(),.004,.012),x['t'])
del v
# ---- falas originais
eng=np.zeros((N,2),F4);QG=dict(toquio_8=1,toquio_ko=2,lewis_ko=0,abertura=2.5,mordida=-5,spinks=-1.5,berbick=-1,campeao=1.5,so_ele=.5,so_ele_2=.5)
for x in IT:
    if x['k']=='som':
        s,seg,_,_=Q[x['id']];t=x['t']
        for i,(a,b) in enumerate(seg):
            y=rd(SRC[s],a,b-a+.12,'highpass=f=110,afftdn=nr=8,acompressor=threshold=-24dB:ratio=3.5:attack=5:release=140');y=fade(norm(y,-17.5+QG.get(x['id'],0)),.03,.12);y=np.tanh(1.3*y)/1.15
            add(eng,rev(y,.3) if x['id']=='abertura' else rev(y,.05) if s in'BSJ' else y,t);t+=b-a
# ---- trilha: (inicio, faixa, offset, ganho dB, desvanecer)
MU=json.load(open('tl3.json'))['mus'];CALM=('Heartbreaking','Oppressive Gloom','Private Reflection','Bittersweet','Healing','Dark Times','Lightless Dawn','Despair and Triumph','Dark Walk')
HARD=[x['t'] for x in IT if x['k'] in('card','mont')]
STOP=[(at(38)-.7,at(38)+.5),(at(108)-.55,at(108)+.9),(en(145)+.1,at(148)-.2),(at(70)-.3,at(70)+.5),(at(126)-.3,at(126)+.75),(at(99)-.4,en(99)+.5),(at(56)-.0,at(56)+.0),(at(68)-.15,at(68)+.0)]
mus=np.zeros((N,2),F4)
for i,(t,n,o,g,p_) in enumerate(MU):
    hd=any(abs(t-h)<.03 for h in HARD);z=MU[i+1][0] if i+1<len(MU) else END;hz=any(abs(z-h)<.03 for h in HARD);D=z-t+(.12 if hz else .7);m=rd(f'mus/{n}.mp3')
    y=m[int(o*sr):int((o+D)*sr)]
    while len(y)<int(D*sr)-10:
        k=int(1.5*sr);w=np.linspace(0,1,k,dtype=F4)[:,None];y2=m[int(8*sr):int(8*sr)+int(D*sr)-len(y)+k];tail=y[-k:]*(1-w)+y2[:k]*w;y=np.vstack([y[:-k],tail,y2[k:]]);print('emenda',n)
    y=norm(y.copy(),-13+g-(2.5 if n in CALM else 0));y=np.tanh(1.2*y)/1.12;add(mus,fade(y,.006 if hd else .25,.1 if hz else .65),t)
tt=np.arange(0,END,.01);ms=np.ones(len(tt),F4)
for a,b in STOP:ms*=1-np.interp(tt,[a-.25,a,b,b+.4],[0,1,1,0]).astype(F4)
# ---- ducking
def env(x):
    e=np.sqrt(np.maximum(lp((x**2).mean(1),8,1),1e-10))[::480][:len(tt)];return np.pad(e,(0,len(tt)-len(e)))
act=np.zeros(len(tt),F4)
for x in IT:
    if x['k'] in('nar','som'):
        d=(1.12 if x['id'] in L1 else .9 if x['id'] in L3 else 1.) if x['k']=='nar' else (.45 if x['id'] in('berbick','spinks','toquio_8','toquio_ko','lewis_ko') else 1.15 if x['id']=='mordida' else 1.0);act=np.maximum(act,np.interp(tt,[x['t']-.12,x['t']-.01,x['t']+x['d']-.05,x['t']+x['d']+.18],[0,d,d,0]).astype(F4))
up=lambda e:np.interp(np.arange(N)/sr,tt,e).astype(F4)[:,None]
mus*=up(ms*10**(-10*act/20))
# ---- plateia e efeitos
sfx=np.zeros((N,2),F4)
cr=norm(fl(rd(SRC['B'],98.6,7.6),200,6500),-22);x=int(.8*sr);w=np.linspace(0,1,x,dtype=F4)[:,None];lo=cr[:-x].copy();lo[:x]=lo[:x]*w+cr[-x:]*(1-w)
ce=np.zeros(len(tt),F4)
for o in SH:
    if o['src'] in 'BSDHJLURK' or '!' in o['f']: ce=np.maximum(ce,np.interp(tt,[o['a']-.3,o['a']+.1,o['b']-.1,o['b']+.5],[0,.3,.3,0]).astype(F4))
    if '!' in o['f']: ce=np.maximum(ce,np.interp(tt,[o['a']-.05,o['a']+.15,o['a']+1.6],[0,.85,0]).astype(F4))
for q_ in('berbick','spinks','mordida','campeao','toquio_8','toquio_ko','lewis_ko'): ce*=1-.8*np.interp(tt,[at(q_)-.2,at(q_),en(q_),en(q_)+.3],[0,1,1,0]).astype(F4)
ce*=(1-np.interp(tt,[0,.01],[0,0]))*np.where((tt>at(97))&(tt<at(100)),.25,1)
c=np.tile(lo,(N//len(lo)+1,1))[:N];sfx+=c*up(ce*ms);del c
last=-9;lp_=-9
for o in SH:
    if '!' in o['f']:
        M_=bool(o.get('m'))
        if M_ or o['a']-lp_>.7:add(sfx,P0,o['a'],.42 if M_ else .3);lp_=o['a']
        if o['a']-last>2.2:add(sfx,B0,o['a'],.3 if M_ else .2);last=o['a']
    for h in o.get('hits') or []:add(sfx,P0,o['a']+h,.4);add(sfx,B0,o['a']+h,.35)
lw=-9
for o in SH:
    if o['i']%4==1 and not o['pun'] and '!' not in o['f'] and not o.get('card') and o['src']!='X' and o['a']-lw>2 and not any(p<=o['a']<=q for p,q in r2.SECO):add(sfx,W0,o['a']-.3,.13);lw=o['a']
for a,b,s,k in r2.EV:
    if k=='bigr':add(sfx,B0,a,.12 if s=='CULPADO' else .36);add(sfx,W0,a-.36,.25)
    elif k=='big':add(sfx,P0,a,.16);add(sfx,W0,a-.36,.2)
    elif k=='cont':add(sfx,P0,a,.4)
    elif k=='tag':add(sfx,W0,a-.15,.16)
    elif k in('x','xr'):add(sfx,boom(1.8),a,.55)
RI=riser(1.6)
for i in range(2,11):t=at(f'C{i}');add(sfx,RI,t-1.6,.2);add(sfx,boom(2.4,120,30),t,.72)
for i in(69,89):add(sfx,bell(),at(i)+.1,.3)
add(sfx,bell(),r2.wt(159,'gongo'),.22);add(sfx,boom(3.4,130,26),en(108)-.1,.5);add(sfx,boom(3,120,28),at(126),.4);[(add(sfx,RI,x['t']-1.6,.16),add(sfx,B0,x['t'],.6)) for x in IT if x['k']=='mont']
hb=boom(.5,70,42)
for i in range(6):add(sfx,hb,at(97)+.2+i*1.15,.3);add(sfx,hb,at(97)+.45+i*1.15,.2)
for i in range(4):add(sfx,hb,at(38)-.8+i*1.1-1.0*(i==9),.0 if i else .3)
a,b,_=r2.CT;add(sfx,W0,r2.CS-.35,.25);add(sfx,click(),a+.22,.35);add(sfx,ding(),a+.27,.16);add(sfx,click(),b+.17,.35);add(sfx,ding(),b+.22,.2)
add(sfx,W0,r2.CQ[0]-.3,.22);t0=at(170);add(sfx,P0,t0,.35);add(sfx,B0,t0+.35,.6);add(sfx,W0,r2.wt(170,'Escreve')-.4,.22);[add(sfx,P0,t0+1.3+i*.4,.14) for i in range(4)]
p=np.arange(int((at(148)-en(145))*sr))/sr;pad=sum(q*np.sin(2*np.pi*f*p+h) for f,q,h in((55,.5,0),(55.3,.5,1),(82.4,.3,2),(110.2,.2,0),(164.8,.09,1)));add(sfx,st(pad*np.interp(p,[0,2.5,p[-1]-2,p[-1]],[0,1,1,0]))*.055,en(145))
PM=rd('pv/mix_raw.wav');mix=mus+sfx*.95+vo*1.05+eng;Kp=int(57.5*sr);mix[:Kp]=0;PG=float(__import__('os').environ.get('PG','1'));mix[:min(Kp,len(PM))]+=PM[:Kp]*PG;del mus,sfx
mix*=.98;pk=np.abs(mix).max();mix=np.where(np.abs(mix)>.6,np.sign(mix)*(.6+.36*np.tanh((np.abs(mix)-.6)/.36)),mix)
np.save('mus3.npy',np.abs(mix[::480]).max(1));f=int(1.2*sr);mix[-f:]*=np.linspace(1,0,f,dtype=F4)[:,None]
wv=wave.open('mix3.wav','wb');wv.setnchannels(2);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes());wv.close();print('pico',pk.round(2),'dur',N/sr)
