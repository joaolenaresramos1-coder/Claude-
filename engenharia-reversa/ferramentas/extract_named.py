import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from ppk import table
def fnv1(s,b=0x811c9dc5):
    for c in s.encode(): b=(b*0x1000193)&0xffffffff; b^=c
    return b
pk,names,out=sys.argv[1],sys.argv[2],sys.argv[3]
f,e=table(pk); idx={h:(s,z) for h,s,z in e}
for p in open(names):
    p=p.strip(); h=fnv1(p)
    if h in idx and idx[h][1]:
        s,z=idx[h]; f.seek(s*0x800); d=f.read(z)
        dst=os.path.join(out,p); os.makedirs(os.path.dirname(dst),exist_ok=True); open(dst,'wb').write(d)
        print(f'{z:>9} {d[:8].hex()} {p}')
