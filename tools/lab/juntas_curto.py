#!/usr/bin/env python3
# juntas_curto.py nome.txt [medida,medida|-] [n] : versão curta do relatório do tools/lab/juntas.sh: para cada medida, os n piores
# estados (padrão 3) numa linha só: estado, % do tempo, vezes, quanto passou | cena, quadro, instante, corpo, lado | estado fino | na câmera.
# ex.: python3 tools/lab/juntas_curto.py tools/lab/saida/lt.txt cot_lado,pele_cot,quad_gira 4
import re, sys
f = sys.argv[1]; so = set(sys.argv[2].split(',')) if len(sys.argv) > 2 and sys.argv[2] != '-' else None; nl = int(sys.argv[3]) if len(sys.argv) > 3 else 3
on = False; cur = None; k = 0
try:
    for ln in open(f, encoding='utf8'):
        ln = ln.rstrip('\n')
        if ln.startswith('MEDIDAS'): on = True; continue
        if ln.startswith('NA TELA') or ln.startswith('ONDE MAIS'): on = False
        if not on: continue
        m = re.match(r'^([a-z_]+) \[(\w+)\] ([^:]+): (.*)$', ln)
        if m:
            cur = m.group(1); k = 0
            if so is None or cur in so:
                h = m.group(4).replace(' do tempo', '').replace(' com o contato empurrando o membro', ' contato').replace(' dentro do quadro da câmera do jogo', ' na câmera')
                print(f"{cur} ({m.group(3)}): {h}")
            continue
        if cur and (so is None or cur in so) and ln.startswith('   ') and k < nl:
            k += 1
            m = re.match(r'^\s+(.+?)\s+([\d.]+%)\s+(\d+x) \| pior \+([\d.]+)(\S*) \(valor ([-\d.]+)[^)]*(?:\([^)]*\)[^)]*)*\) (\S+) \[([^\]]+)\] quadro (\d+) t=([\d.]+) (\S+)(?: lado (\S+))? \| ([^|]*)\|', ln)
            if m:
                est, pc, x, pi, un, val, arq, cena, q, t, L, lado, fino = m.groups()
                fq = 'FORA da câmera' if 'FORA do quadro' in ln else ('na câmera' if 'estava no quadro' in ln else '')
                print(f"   {est:<17}{pc:>6} {x:>5} +{pi}{un} | {cena} q{q} t{t} {L} {lado or ''} | {fino.strip()} | {fq}")
            else:
                print('   ' + ln.strip()[:230])
except BrokenPipeError:
    pass
