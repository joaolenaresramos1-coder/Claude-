# mede_tab.py base tag : tabela ESTADO x JUNTA das duas medições, lado a lado, só os estados em pé (linha de cima = base, de baixo = tag)
import sys,re,os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'saida')
for f in ['j','jPES','jFEM']:
    T={}
    for tag in sys.argv[1:3]:
        try: X=open(f'{S}/snap_{tag}/tools/lab/saida/{f}.txt').read().split('\n')
        except: continue
        for l in X[3:30]:
            if l.startswith('estado'): print(f'== {f}\n'+' '*6+l) if tag==sys.argv[1] else 0
            m=re.match(r'^(pé|soco|chute|bloqueio|golpe cortado|bote|tonto|entra no clinch|todos)\s',l)
            if m: T.setdefault(m.group(1),[]).append((tag,l))
    for k,v in T.items():
        for tag,l in v: print(f'{tag[:5]:5s} {l}')
