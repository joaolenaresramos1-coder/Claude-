#!/usr/bin/env python3
# Folha "antes e depois" dos cabelos: à esquerda o corte como era (recortado das folhas antes_{g}_{n}.jpg), à direita como ficou.
#   python3 tools/lab/antes_depois.py PASTA_FOTOS g SAIDA.jpg DEPOIS.jpg[,DEPOIS2.jpg...] corte1,corte2,... [velho1,velho2,...]
# PASTA_FOTOS: onde estão antes_m_1.jpg ... antes_f_4.jpg (8 cortes por folha, 2 colunas, 4 vistas de 220 x 290: o padrão de cabelos.mjs).
# DEPOIS: folha(s) feita(s) com  node tools/lab/cabelos.mjs X g=m cortes=<os mesmos, na mesma ordem> lado=1 por=<quantos>  (uma linha por corte; várias folhas são empilhadas na ordem).
# velhos (opcional): o corte antigo que entra à esquerda de cada um; serve para corte novo, que não tinha antes (ex.: midfade ao lado do undercut antigo).
import sys
from PIL import Image, ImageDraw, ImageFont
ANT = 'careca raspado militar curto topete tras lado franja espetado undercut lateral moicano faux flat hightop afro cacheado cacheadoG twists dreads nago box coque coqueB rabo tranca chanel ondulado longo pixie'.split()  # a ordem das folhas de antes (os 30 cortes originais)
CW, CH, POR, COLS = 880, 312, 8, 2
def main():
    if len(sys.argv) < 6: print(__doc__ or 'uso: antes_depois.py PASTA_FOTOS g SAIDA.jpg DEPOIS.jpg corte1,corte2 [velho1,velho2]'); sys.exit(1)
    pasta, g, saida, depois, cortes = sys.argv[1:6]; cortes = cortes.split(','); velhos = sys.argv[6].split(',') if len(sys.argv) > 6 else cortes
    linhas = []
    for f in depois.split(','):
        im = Image.open(f).convert('RGB'); assert im.width == CW and im.height % CH == 0, f'{f}: esperava linhas de {CW} x {CH} (use lado=1 e as 4 vistas padrão), veio {im.size}'
        linhas += [im.crop((0, y, CW, y + CH)) for y in range(0, im.height, CH)]
    assert len(linhas) == len(cortes) == len(velhos), f'{len(linhas)} linhas nas folhas de depois, {len(cortes)} cortes, {len(velhos)} antigos'
    try: fonte = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
    except Exception: fonte = ImageFont.load_default()
    H0 = 34; out = Image.new('RGB', (CW * 2 + 6, H0 + CH * len(cortes)), (14, 17, 24)); d = ImageDraw.Draw(out); d.text((10, 6), 'ANTES', fill=(255, 214, 90), font=fonte); d.text((CW + 16, 6), 'DEPOIS', fill=(120, 230, 140), font=fonte); folhas = {}
    for i, (c, v) in enumerate(zip(cortes, velhos)):
        y = H0 + i * CH; out.paste(linhas[i], (CW + 6, y))
        if v not in ANT: d.text((10, y + CH // 2 - 10), 'não existia', fill=(200, 200, 200), font=fonte); continue
        k = ANT.index(v); n, p = k // POR + 1, k % POR; folhas[n] = folhas.get(n) or Image.open(f'{pasta}/antes_{g}_{n}.jpg').convert('RGB'); x0, y0 = (p % COLS) * CW, (p // COLS) * CH; out.paste(folhas[n].crop((x0, y0, x0 + CW, y0 + CH)), (0, y))
    out.save(saida, quality=88); print(saida, out.size)
main()
