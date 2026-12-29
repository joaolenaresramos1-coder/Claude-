# mede_comp.py base tag [regex] : compara duas medições do mede.sh (tools/lab/saida/snap_base e snap_tag), por medida e estado em pé. Só a luta toda (sem "NA TELA DE QUEM JOGA")
import sys,re,os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'saida'); A,B=sys.argv[1],sys.argv[2]; rx=re.compile(sys.argv[3] if len(sys.argv)>3 else '.')
def le(p):
    D={};m=None
    try: X=open(p).read()
    except: return D
    i=X.find('NA TELA DE QUEM JOGA'); X=X[:i] if i>0 else X
    for l in X.split('\n'):
        a=re.match(r'^(\w+) \[',l)
        if a: m=a.group(1); continue
        a=re.match(r'^   (\S.*?)\s+([\d.]+)%\s+(\d+)x \| pior \+([\d.]+)',l)
        if a and m: D[(a.group(1),m)]=(float(a.group(2)),int(a.group(3)),float(a.group(4)))
    return D
EM='pé|soco|chute|golpe cortado|bote|bloqueio|tonto|entra no clinch|separa'
n=0
for f in ['j','jPES','jFEM']:
    a=le(f'{S}/snap_{A}/tools/lab/saida/{f}.txt'); b=le(f'{S}/snap_{B}/tools/lab/saida/{f}.txt'); print('==',f, '(sem medição)' if not b else '')
    for k in sorted(set(a)|set(b)):
        if not rx.search(k[1]) and not rx.search(k[0]): continue
        if len(sys.argv)<=3 and not re.fullmatch(EM,k[0]): continue
        x=a.get(k,(0,0,0)); y=b.get(k,(0,0,0))
        if max(x[1],y[1])<3 and max(x[2],y[2])<20: continue
        fl='PIOR' if y[0]>x[0]*1.3+.1 or y[2]>x[2]+12 else 'melhor' if y[0]<x[0]*.7-.1 or y[2]<x[2]-12 else ''
        if fl=='PIOR': n+=1
        print(f'  {k[1]:14s} {k[0]:18s} {A} {x[0]:5.1f}% {x[1]:4d}x +{x[2]:3.0f} | {B} {y[0]:5.1f}% {y[1]:4d}x +{y[2]:3.0f}  {fl}')
def mt(p):
    D={}
    try:
        for l in open(p):
            k=l[:30].strip()
            for m in re.finditer(r'(\d+): ([\d.]+)% pior (\d+) \(([^)]*)\)',l): D[(k,m.group(1))]=(float(m.group(2)),int(m.group(3)),m.group(4))
    except: pass
    return D
a=mt(f'{S}/snap_{A}/tools/lab/saida/mt.txt'); b=mt(f'{S}/snap_{B}/tools/lab/saida/mt.txt'); print('== mt (luta inteira, com chão)')
for k in sorted(set(a)|set(b)):
    x=a.get(k,(0,0,'')); y=b.get(k,(0,0,''))
    fl='PIOR' if y[0]>x[0]*1.25+.3 or y[1]>x[1]+5 else 'melhor' if y[0]<x[0]*.75-.3 else ''
    if fl=='PIOR': n+=1
    print(f'  {k[0]:28s} luta {k[1]} {A} {x[0]:5.1f}% pior {x[1]:3d} | {B} {y[0]:5.1f}% pior {y[1]:3d} ({y[2]})  {fl}')
print('linhas piores:',n)
