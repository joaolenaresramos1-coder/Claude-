# rev_var.py arquivo [arquivo de antes] : resume a saída do rev_pulo.mjs rodado com vários SET (instantes): por par, quem manda (top), golpe e papel, o pior e a mediana de custo, entra (ida/batida/volta), sobe (cabeça de quem bate / de quem leva) e tranco
import re, sys, statistics as st
def load(f):
    D = {}; k = None
    for l in open(f):
        m = re.match(r'== (\w+) top(\d) set(\d+)', l)
        if m: k = (m.group(1), m.group(2)); continue
        m = re.match(r'(\w+)\s+(\w+)\s+(\d) (?:NÃO SAIU )?custo ([\d.]+) \| sobe bate ([+-]\d+)/([+-]\d+) bacia \S+, leva ([+-]\d+)/([+-]\d+) .*?reage (\d+) cm, (\d+)/quadro.*?passo (\d+) .*?tranco (\d+) .*?entra (\d+)/(\d+)/(\d+)', l)
        if m and k: g = m.groups(); D.setdefault(k + g[:3], []).append([float(g[3]), float(g[12]), float(g[13]), float(g[14]), max(float(g[4]), -float(g[5])), max(float(g[6]), -float(g[7])), float(g[11]), float(g[8])])
    return D
N = ['custo', 'ida', 'bate', 'volta', 'sobeB', 'sobeL', 'tranco', 'reage']; A = load(sys.argv[1]); B = load(sys.argv[2]) if len(sys.argv) > 2 else {}
fm = lambda V, i: f"{max(v[i] for v in V):g}({st.median(v[i] for v in V):g})"
print('pior(mediana) de', ' '.join(N), '| n = instantes medidos' + (' | depois ; ANTES' if B else ''))
for k in sorted(A):
    if k[3] == 'nada': continue
    s = ' '.join(k).ljust(26) + f"n{len(A[k])} " + ' '.join(f"{n} {fm(A[k], i)}" for i, n in enumerate(N))
    if k in B: s += ' ; ANTES ' + ' '.join(f"{n} {fm(B[k], i)}" for i, n in enumerate(N))
    print(s)
