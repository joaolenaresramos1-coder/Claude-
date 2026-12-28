#!/usr/bin/env python3
# Mede, de frente, quanto o cabelo sobe e abre: altura do topo acima da linha do cabelo / altura do rosto, e largura do cabelo / largura da cabeça nas têmporas.
# A folha tem de vir de tools/lab/cabelos.mjs com cabelo magenta, o primeiro corte "raspado" (dá a linha do cabelo e a largura da cabeça) e uma vista só, de frente:
#   node tools/lab/cabelos.mjs SAIDA g=m cortes=raspado,moicano,americano "cor=#ff00ff" "vistas=@0:0" w=500 h=800 zoom=1 lado=9 barra=0 sombra=0
#   python3 tools/lab/cabelo_alto.py SAIDA_1.jpg raspado,moicano,americano [queixo em px: 694 no homem, 688 na mulher, com h=800]
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); names = sys.argv[2].split(','); W = im.size[0] // len(names); H = im.size[1]; px = im.load()
chin = float(sys.argv[3]) if len(sys.argv) > 3 else 694 * H / 800
hair = lambda p: p[0] > 120 and p[2] > 120 and p[1] < .78 * min(p[0], p[2])
bg = lambda p: abs(p[0] - 0x5d) < 26 and abs(p[1] - 0x8a) < 26 and abs(p[2] - 0xa3) < 26
def rows(i, f, y0, y1):  # por linha: primeira e última coluna onde f vale
    o = {}
    for y in range(y0, y1):
        xs = [x for x in range(W) if f(px[i * W + x, y])]
        if len(xs) > 2: o[y] = (xs[0], xs[-1])
    return o
brow = int(H * .46)  # acima da sobrancelha (ela tem a cor do cabelo)
r0 = rows(0, hair, 0, brow); cx = W // 2; top0 = min(r0)
line = max(y for y in r0 if any(hair(px[x, y]) for x in range(cx - 12, cx + 12)))  # linha do cabelo no meio da testa
face = chin - line; yt = int(line + .15 * face); xs = [x for x in range(W) if not bg(px[x, yt])]; headw = xs[-1] - xs[0]
print(f'linha do cabelo y={line}  queixo y={chin:.0f}  rosto={face:.0f}px  cabeca nas temporas={headw}px  cranio raspado sobe {(line - top0) / face:.2f} do rosto')
print('corte        altura/rosto  largura/temporas  franja abaixo da linha/rosto')
for i, n in enumerate(names):
    r = rows(i, hair, 0, brow); top = min(r); w, yw = max((b - a, y) for y, (a, b) in r.items() if y < line + .05 * face)
    fr = max((y for y in r if any(hair(px[i * W + x, y]) for x in range(cx - 90, cx + 90))), default=line)
    print(f'{n:12s} {(line - top) / face:10.2f} {w / headw:14.2f} {(fr - line) / face:16.2f}   (mais largo {(line - yw) / face:+.2f} do rosto acima da linha; no meio da altura {max(b - a for y, (a, b) in r.items() if abs(y - (line + top) / 2) < 4) / headw:.2f})')
