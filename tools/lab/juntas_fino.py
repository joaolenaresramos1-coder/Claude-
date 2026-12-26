#!/usr/bin/env python3
# juntas_fino.py arquivo_juntas.json [filtro] [min_s] : tabela do estado fino (golpe, troca, pose, comemoração...) por junta, tirada da
# medição do tools/lab/juntas.sh. Cada casa: % do tempo daquele estado fora do limite, + quanto passou no pior caso, quantas vezes.
# filtro: expressão regular do começo do nome (padrão: tudo). Ex.: 'win:|entrada |intro |juiz ' (espetáculo), 'guard|side|mount|back|half' (chão).
# min_s: só estados medidos por pelo menos esse tempo (padrão 1.0 s).
# ex.: python3 tools/lab/juntas_fino.py tools/lab/saida/cn_juntas.json 'win:|entrada |intro |juiz |pose:|up |corte '
import json, re, sys
d = json.load(open(sys.argv[1])); filtro = sys.argv[2] if len(sys.argv) > 2 else ''; mn = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
Tk, Gk = d['Tk'], d['Gk']
G = ['ombro', 'cotovelo', 'punho', 'quadril', 'joelho', 'tornozelo', 'coluna', 'pescoço', 'salto', 'corpo', 'pele']
ks = sorted(k for k in Tk if Tk[k] >= mn and (not filtro or re.match('^(' + filtro + ')', k)))
try:
    print(f"{'estado fino':<44}{'s':>7} | " + ' '.join(f'{g[:8]:>13}' for g in G))
    for k in ks:
        row = []
        for g in G:
            v = Gk.get(g, {}).get(k)
            row.append(f"{'.':>13}" if not v else f"{100 * v['t'] / Tk[k]:4.0f}%+{v['m']:3.0f} {v['ep']:>3}x")
        print(f"{k:<44}{Tk[k]:7.1f} | " + ' '.join(row))
except BrokenPipeError:
    pass
