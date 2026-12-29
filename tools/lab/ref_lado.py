#!/usr/bin/env python3
# Folha "foto de referência ao lado do jogo": à esquerda a foto que serviu de modelo para um corte, à direita uma ou mais fotos do jogo, todas na mesma altura.
#   python3 tools/lab/ref_lado.py FOTO.jpg JOGO.jpg[,JOGO2.jpg...] SAIDA.jpg [altura] [corte_de_cima] [corte_de_baixo]
# JOGO: folha de uma vista só feita com  node tools/lab/cabelos.mjs X g=m cortes=moicano vistas=@110:6 w=560 h=700 lado=1 por=1  (@giro:altura em graus).
# corte_de_cima / corte_de_baixo: fração da FOTO a tirar em cima e embaixo (para o tamanho da cabeça bater com o do jogo). A foto de referência não entra no repositório: só a folha pronta, na pasta de fotos.
import sys
from PIL import Image
def main():
    if len(sys.argv) < 4: print('uso: ref_lado.py FOTO.jpg JOGO.jpg[,JOGO2.jpg] SAIDA.jpg [altura] [corte_de_cima] [corte_de_baixo]'); sys.exit(1)
    H = int(sys.argv[4]) if len(sys.argv) > 4 else 700; top = float(sys.argv[5]) if len(sys.argv) > 5 else 0; bot = float(sys.argv[6]) if len(sys.argv) > 6 else 0
    ims = []; f = Image.open(sys.argv[1]).convert('RGB'); f = f.crop((0, int(f.height * top), f.width, int(f.height * (1 - bot)))); ims.append(f)
    for p in sys.argv[2].split(','):
        g = Image.open(p).convert('RGB'); ims.append(g.crop((0, 22, g.width, g.height)))  # tira a barra do título da folha
    ims = [i.resize((round(i.width * H / i.height), H), Image.LANCZOS) for i in ims]; W = sum(i.width for i in ims) + 6 * (len(ims) - 1)
    out = Image.new('RGB', (W, H), (16, 18, 24)); x = 0
    for i in ims: out.paste(i, (x, 0)); x += i.width + 6
    out.save(sys.argv[3], quality=88); print('gravado', sys.argv[3], out.size)
main()
