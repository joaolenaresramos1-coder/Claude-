import numpy as np,subprocess,json,re,wave
from scipy.signal import butter,sosfilt,fftconvolve
from plan import SRC,Q
from shots import OV
import r2
sr=48000;IT=r2.IT;END=r2.END;SH=json.load(open('sh.json'));N=int(END*sr);rng=np.random.default_rng(3);F4=np.float32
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
v=norm(rd('voz/parte0.wav',af=AF),-17.5);v=np.tanh(1.35*v)/1.2
vo=np.zeros((N,2),F4)
for x in IT:
    if x['k']=='nar': add(vo,fade(v[max(0,int((x['s']-.05)*sr)):int((x['s']+x['d']+.14)*sr)].copy(),.02,.07),x['t']-.05)
del v
# ---- falas originais
eng=np.zeros((N,2),F4);QG=dict(abertura=2.5,mordida=-5,spinks=-1.5,berbick=-1,campeao=1.5,so_ele=.5,so_ele_2=.5)
for x in IT:
    if x['k']=='som':
        s,seg,_,_=Q[x['id']];t=x['t']
        for i,(a,b) in enumerate(seg):
            y=rd(SRC[s],a,b-a+.12,'highpass=f=110,afftdn=nr=8,acompressor=threshold=-24dB:ratio=3.5:attack=5:release=140');y=fade(norm(y,-17.5+QG.get(x['id'],0)),.03,.12);y=np.tanh(1.3*y)/1.15
            add(eng,rev(y,.3) if x['id']=='abertura' else rev(y,.05) if s in'BSJ' else y,t);t+=b-a
# ---- trilha: (inicio, faixa, offset, ganho dB, desvanecer)
CU=[(0,'Volatile Reaction',28,0),(at(4)-.1,'The Descent',84,-2),(at(7)-.05,'Volatile Reaction',138,-1),
(at('C1')-.05,'Decisions',2,-1),(at(14),'Undaunted',100,0),(at(20)-.2,'Dark Walk',22,-1),(at(23)-.4,'Decisions',10,0),
(at('C2')-.05,'Perspectives',30,0),(at(32)-.15,'Movement Proposition',0,-1),(at(36)-.3,'Perspectives',300,-1),(at(38)+.35,'Heartbreaking',0,-1),(at(40)-.3,'Healing',150,0),
(at('C3')-.05,'Clash Defiant',0,0),(at(47)-.2,'Rynos Theme',30,-1),(at(50)-.2,'Hitman',45,-1),(at(52)-.1,'Strength of the Titans',0,0),(at(58)-.1,'Despair and Triumph',108,-1),(at(59)-.2,'Heartbreaking',50,-2),
(at('C4')-.05,'Take the Lead',48,0),(at(66)-.2,'Five Armies',85,0),(at(71)-.1,'Take the Lead',160,-1),(at(74)-.2,'Gathering Darkness',0,-1),(at(79)-.2,'The Descent',75,-1),
(at('C5')-.05,'Impact Prelude',85,0),(at(87)-.3,'Heartbreaking',8,-1),(at(89)-.05,'Prelude and Action',18,1),(at(97)-.4,'Despair and Triumph',0,0),(at(102)-.2,'Dark Walk',30,-1),
(at('C6')-.05,'Lightless Dawn',165,-1),(at(111)-.3,'Private Reflection',0,-1),
(at('C7')-.05,'Exit the Premises',10,0),(at(117)-.2,'Gathering Darkness',60,-1),(at(119)-.05,'Crossing the Chasm',60,0),(at(125)-.1,'Killers',170,1),(at(129)-.4,'Dark Times',50,0),
(at('C8')-.05,'The Complex',75,0),(at(135)-.1,'Hitman',90,0),(at(137)-.3,'Dark Times',120,-1),(at(139)-.2,'The Complex',160,-1),(at(143)-.2,'Oppressive Gloom',40,-1),(at(148)-.2,'Private Reflection',40,-1),
(at('C9')-.05,'Healing',58,0),(at(151)-.2,'Undaunted',0,0),(at(156)-.1,'Rising Game',20,0),(at(159)-.3,'Bittersweet',40,0),
(at('C10')-.05,'Echoes of Time v2',65,0),(at(166)-.2,'Bittersweet',100,-1),(at(168)-.2,'Echoes of Time v2',195,1)]
CU.sort();mus=np.zeros((N,2),F4)
STOP=[(at(4)-.55,at(4)-.1),(at(38)-.9,at(38)+.35),(en(145)+.2,at(148)-.2),(at(108)-.5,at(109)-.2),(at(70)-.25,at(70)+.55),(at(126)-.35,at(126)+.5),(at(99)-.4,en(99)+.5)]
for i,(t,n,o,g) in enumerate(CU):
    z=(CU[i+1][0] if i+1<len(CU) else END);D=z-t+.9;m=rd(f'mus/{n}.mp3')
    y=m[int(o*sr):int((o+D)*sr)]
    while len(y)<int(D*sr)-10:       # emenda suave
        k=int(1.5*sr);w=np.linspace(0,1,k,dtype=F4)[:,None];y2=m[int(8*sr):int(8*sr)+int(D*sr)-len(y)+k];tail=y[-k:]*(1-w)+y2[:k]*w;y=np.vstack([y[:-k],tail,y2[k:]])
        print('emenda',n)
    y=norm(y.copy(),-17+g);add(mus,fade(y,.08 if i==0 or isinstance(t,float) and any(abs(t+.05-at(f'C{c}'))<.02 for c in range(1,11)) else .7,.9),t)
tt=np.arange(0,END,.01);ms=np.ones(len(tt),F4)
for a,b in STOP:ms*=1-np.interp(tt,[a-.25,a,b,b+.4],[0,1,1,0]).astype(F4)
# ---- ducking
def env(x):
    e=np.sqrt(np.maximum(lp((x**2).mean(1),8,1),1e-10))[::480][:len(tt)];return np.pad(e,(0,len(tt)-len(e)))
act=np.zeros(len(tt),F4)
for x in IT:
    if x['k'] in('nar','som'):
        d=.93 if x['k']=='nar' else (.35 if x['id'] in('berbick','spinks','mordida','abertura') else 1.0);act=np.maximum(act,np.interp(tt,[x['t']-.22,x['t']-.02,x['t']+x['d']-.05,x['t']+x['d']+.45],[0,d,d,0]).astype(F4))
up=lambda e:np.interp(np.arange(N)/sr,tt,e).astype(F4)[:,None]
mus*=up(ms*10**(-11.5*act/20))
# ---- plateia e efeitos
sfx=np.zeros((N,2),F4)
cr=norm(fl(rd(SRC['B'],98.6,7.6),200,6500),-22);x=int(.8*sr);w=np.linspace(0,1,x,dtype=F4)[:,None];lo=cr[:-x].copy();lo[:x]=lo[:x]*w+cr[-x:]*(1-w)
ce=np.zeros(len(tt),F4)
for o in SH:
    if o['src'] in 'BSDHJLURK' or '!' in o['f']: ce=np.maximum(ce,np.interp(tt,[o['a']-.3,o['a']+.1,o['b']-.1,o['b']+.5],[0,.3,.3,0]).astype(F4))
    if '!' in o['f']: ce=np.maximum(ce,np.interp(tt,[o['a']-.05,o['a']+.15,o['a']+1.6],[0,.85,0]).astype(F4))
for q_ in('berbick','spinks','mordida','campeao'): ce*=1-.8*np.interp(tt,[at(q_)-.2,at(q_),en(q_),en(q_)+.3],[0,1,1,0]).astype(F4)
ce*=(1-np.interp(tt,[0,.01],[0,0]))*np.where((tt>at(97))&(tt<at(100)),.25,1)
c=np.tile(lo,(N//len(lo)+1,1))[:N];sfx+=c*up(ce*ms);del c
last=-9
for o in SH:
    if '!' in o['f']:
        add(sfx,P0,o['a'],.42);
        if o['a']-last>2.5:add(sfx,B0,o['a'],.26);last=o['a']
for a,b,s,k in r2.EV:
    if k=='bigr':add(sfx,B0,a,.12 if s=='CULPADO' else .36);add(sfx,W0,a-.36,.25)
    elif k=='big':add(sfx,P0,a,.16);add(sfx,W0,a-.36,.2)
    elif k=='tag':add(sfx,W0,a-.15,.16)
    elif k in('x','xr'):add(sfx,boom(1.8),a,.55)
RI=riser(1.6)
for i in range(1,11):t=at(f'C{i}');add(sfx,RI,t-1.6,.2);add(sfx,boom(2.4,120,30),t,.72)
for i in(69,89):add(sfx,bell(),at(i)+.1,.3)
add(sfx,bell(),r2.wt(159,'gongo'),.22);add(sfx,boom(3.4,130,26),en(108)-.1,.5);add(sfx,boom(3,120,28),at(126),.4);add(sfx,boom(3,120,28),at(4),.5)
hb=boom(.5,70,42)
for i in range(6):add(sfx,hb,at(97)+.2+i*1.15,.3);add(sfx,hb,at(97)+.45+i*1.15,.2)
for i in range(4):add(sfx,hb,at(38)-.8+i*1.1-1.0*(i==9),.0 if i else .3)
a,b,_=r2.CT;add(sfx,W0,r2.CS-.35,.25);add(sfx,click(),a+.22,.35);add(sfx,ding(),a+.27,.16);add(sfx,click(),b+.17,.35);add(sfx,ding(),b+.22,.2)
add(sfx,W0,r2.CQ[0]-.3,.22);t0=at(170);add(sfx,P0,t0,.35);add(sfx,B0,t0+.35,.6);add(sfx,W0,r2.wt(170,'Escreve')-.4,.22);[add(sfx,P0,t0+1.3+i*.4,.14) for i in range(4)]
p=np.arange(int((at(148)-en(145))*sr))/sr;pad=sum(q*np.sin(2*np.pi*f*p+h) for f,q,h in((55,.5,0),(55.3,.5,1),(82.4,.3,2),(110.2,.2,0),(164.8,.09,1)));add(sfx,st(pad*np.interp(p,[0,2.5,p[-1]-2,p[-1]],[0,1,1,0]))*.055,en(145))
mix=mus*.95+sfx+vo+eng;del mus,sfx
mix*=.98;pk=np.abs(mix).max();mix=np.where(np.abs(mix)>.6,np.sign(mix)*(.6+.36*np.tanh((np.abs(mix)-.6)/.36)),mix)
f=int(1.2*sr);mix[-f:]*=np.linspace(1,0,f,dtype=F4)[:,None]
wv=wave.open('mix2.wav','wb');wv.setnchannels(2);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes());wv.close();print('pico',pk.round(2),'dur',N/sr)
