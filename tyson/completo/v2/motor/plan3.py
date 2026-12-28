import re,json
from plan import SRC,Q
from voz3 import L1,L3
Q=dict(Q)
Q['toquio_8']=('D',[(1950.35,1961.6)],['“Eu nunca vi isso acontecer com Mike Tyson!”','“Um cruzado por baixo… e Douglas CAI!”'],'TRANSMISSÃO ORIGINAL · 1990')
Q['toquio_ko']=('D',[(2327.5,2341.2)],['“Um lutador desesperado, enxergando com um olho só…”','“O golpe por baixo! QUE GOLPE do Douglas!”','“E TYSON VAI PARA O CHÃO!”'],'TRANSMISSÃO ORIGINAL · 1990')
Q['lewis_ko']=('L',[(2167.3,2176.3)],[],None)
XS={93:'toquio_8',96:'toquio_ko',137:'lewis_ko'}
R=open('/home/user/Claude-/tyson/completo/roteiro.txt').read().strip().split('\n\n')
P={o['id']:o for o in json.load(open('voz3/par3.json'))};BT=json.load(open('beats.json'))
PRE=57.5
# montagens só de musica, depois do paragrafo N: (nome, batidas por corte, planos)
M={
45:('nocautes',1,"1:2354! 1:2276! F:1704! 1:2390! F:1826! 1:2616! F:1695! 1:2401! F:1656! 1:3138! F:1722! 1:2372!"),
64:('cinturoes',1,"F:2396! F:2399! F:2456! F:2403! F:2131! F:2613! F:2623! F:2459! B:422! F:2169!"),
68:('entrada',2,"F:2906! F:2934! F:2927! S:99.2! S:31! F:2939!"),
113:('volta',1,"2:1377! 2:1466! 2:1477! 2:1502! 2:1509! 2:2926! 2:3044! 2:3057! 2:3425! 2:3435! 2:1371! 2:3478!"),
120:('sino',1,"H:24! H:69! H:108! H:264! H:283! H:307! H:421! H:539!"),
134:('memphis',1,"L:139! L:209! L:244! L:331! L:366! L:382! L:395! L:416!"),
155:('treino',1,"N:26.8! N:29.5! N:30.8! N:32.5! N:176.5! N:178.6! N:35.6! N:38.6! R:10608! R:10795!"),
168:('vida',1,"F:120! 1:672! F:428! F:1183! F:1256! 1:2234! 1:2354! B:342! B:422! B:560! B:577! F:2456! S:95! S:109.7! D:2318! D:2331! D:2340! F:5331! F:5350 2:6756 2:1377! 2:3425! H:597! J:1254! J:1228! L:2170! 1:9015! N:93! N:108! N:29.5! R:10795! U:1079! U:1431! G:4x! B:755!")}
# trilha: chave -> (faixa, segundo aproximado, ganho)
CUE={8:('Crossing the Chasm',0,0),12:('Undaunted',30,0),14:('The Complex',80,0),17:('Undaunted',110,0),20:('Exit the Premises',20,-1),23:('Decisions',10,1),
'C2':('Take the Lead',30,-1),28:('Undaunted',60,0),31:('Movement Proposition',30,0),32:('Clash Defiant',40,0),34:('The Descent',80,0),36:('Take the Lead',95,-1),38:('Heartbreaking',0,-1),40:('Rising Game',0,0),
'C3':('Clash Defiant',150,0),44:('Exit the Premises',60,0),45:('Metalmania',30,0),48:('Hitman',62,-1),50:('The Complex',160,0),52:('Volatile Reaction',29.8,1),58:('Echoes of Time v2',195,0),59:('Heartbreaking',50,-2),
'C4':('Take the Lead',52,0),64:('Metalmania',90,0),65:('Rynos Theme',30,0),66:('Five Armies',95,0),70:('Volatile Reaction',74,0),74:('The Descent',75,0),76:('Hitman',92,-1),79:('Undaunted',110,0),81:('Crossing the Chasm',60,0),
'C5':('Impact Prelude',112,1),87:('Heartbreaking',8,-1),89:('Prelude and Action',14,1),93:('Killers',160,1),97:('Despair and Triumph',0,0),102:('Exit the Premises',120,0),
'C6':('Lightless Dawn',165,-1),110:('The Descent',105,0),111:('Private Reflection',0,-1),
'C7':('Volatile Reaction',29.8,0),117:('Gathering Darkness',60,0),119:('The Complex',75,0),122:('Clash Defiant',250,0),125:('Killers',165,1),129:('Dark Times',50,0),
'C8':('The Complex',110,0),134:('Metalmania',120,0),137:('The Descent',105,0),139:('Take the Lead',160,0),143:('Oppressive Gloom',40,0),148:('Private Reflection',40,0),
'C9':('Undaunted',0,0),151:('Rynos Theme',105,0),156:('Rising Game',22,0),159:('Bittersweet',40,0),
'C10':('Echoes of Time v2',65,0),166:('Bittersweet',100,-1),'vida':('Volatile Reaction',29.8,1)}
CARD=2.0
it=[];t=PRE;n=0;on=False
def snap(t,ref):   # ref=(t0,per)
    return t if not ref else ref[0]+round((t-ref[0])/ref[1])*ref[1]
grid=None;mus=[]
def cue(k,t):
    global grid
    if k in CUE:
        f,o,g=CUE[k];b,ph,_=BT.get(f,(100,0,0));p=60/b;o=max(0,ph+round((o-ph)/p)*p);
        if f in('Heartbreaking','Oppressive Gloom','Private Reflection','Bittersweet','Healing','Dark Times','Lightless Dawn','Despair and Triumph'):p=.55
        if p>.62:p/=2
        grid=(t,p);mus.append((round(t,3),f,round(o,3),g,round(p,4)))
for k,b in enumerate(R):
    if b.startswith('[CART'):
        m=re.match(r'\[CARTÃO\] (\d+)\. (.*)',b);c=f'C{m[1]}'
        if m[1]=='1':on=True;continue
        t=snap(t+.45,grid);cue(c,t);it.append(dict(k='card',id=c,num=int(m[1]),tit=m[2],t=t,d=CARD));t+=CARD+.05
    elif b.startswith('[SOM'):
        if not on:continue
        q=re.match(r'\[SOM (\w+)\]',b)[1];s=Q[q];d=sum(z-a for a,z in s[1]);cue(q,t);t+=.08;it.append(dict(k='som',id=q,t=t,d=d));t+=d+.16
    else:
        n+=1
        if not on:continue
        cue(n,t+(.15 if n==8 else 0));o=P[n];
        if n==8:t+=.3
        it.append(dict(k='nar',id=n,t=t,d=o['d'],pos=o['pos'],w=[[w,round(t+a,3),round(t+z,3)] for w,a,z in o['w']]))
        gap=.34 if n in L1 else .2
        if n in(14,33,45,57,70,95,99,121,127,138):gap=.62     # respiro: a musica bate
        if n in(38,108,146):gap=1.0
        if n==147:gap=1.4
        t+=o['d']+gap
        if n in XS:
            q=XS[n];d=Q[q][1][0][1]-Q[q][1][0][0];t+=.05;it.append(dict(k='som',id=q,t=t,d=d));t+=d+.16
        if n in M:
            nm,bp,K=M[n];t=snap(t+.12,grid)
            if nm in CUE:cue(nm,t)
            K=K.split();p=grid[1]*bp
            while p<.36:p*=2
            it.append(dict(k='mont',id=nm,t=t,d=len(K)*p,p=p,K=K));t+=len(K)*p+.1
END=t+3.2
it=[{a:(round(b,3) if isinstance(b,float) else b) for a,b in x.items()} for x in it]
if __name__=='__main__':
    json.dump(dict(it=it,END=END,mus=mus),open('tl3.json','w'),ensure_ascii=False)
    print('duracao',int(END//60),round(END%60,1));print([(x['id'],round(x['t'])) for x in it if x['k'] in('card','mont')])
