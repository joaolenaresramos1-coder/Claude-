# folha para o dono: um quadro de cada golpe novo em três momentos (prepara, acerta, volta).
# uso: python3 tools/lab/folha_golpes.py saida.jpg   (antes: os filmes fo_<golpe>.jpg feitos com cena.sh, VIEW=lado C=5)
import sys
from PIL import Image, ImageDraw, ImageFont
S = 'tools/lab/saida/'; G = [('kneeB', 'Joelhada em pé'), ('spinF', 'Soco giratório'), ('spinK', 'Chute giratório'), ('super', 'Soco voador'), ('flyK', 'Joelhada voadora')]
ims = [Image.open(S + 'fo_' + g + '.jpg') for g, _ in G]; w = ims[0].width // 5; h = ims[0].height; top = h - w if h > w else 0
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except Exception: F = f2 = ImageFont.load_default()
ch = h - top; out = Image.new('RGB', (w * 3, 40 + len(G) * (ch + 34)), (24, 26, 30)); d = ImageDraw.Draw(out)
for j, t in enumerate(['prepara', 'acerta', 'volta']): d.text((j * w + 12, 10), t, font=f2, fill=(200, 205, 215))
for i, (im, (g, n)) in enumerate(zip(ims, G)):
    y = 40 + i * (ch + 34); d.text((12, y + 4), n, font=F, fill=(255, 220, 90))
    for j in range(3): out.paste(im.crop(((j + 1) * w, top, (j + 2) * w, h)), (j * w, y + 34))
out.save(sys.argv[1], quality=88); print(out.size)
