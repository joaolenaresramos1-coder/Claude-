# junta as fotos de antes e depois de cada arena numa folha só, uma faixa por foto, com rótulo
# uso: python3 tools/lab/antesdepois.py PASTA [arenas] -> PASTA/arena_NOME_antes_depois.jpg (usa antes_alta_NOME.jpg, depois_alta_NOME.jpg, antes_leve_NOME.jpg, depois_leve_NOME.jpg)
import sys, os
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]; ids = (sys.argv[2] if len(sys.argv) > 2 else 'gym,hall,praia,rio,vegas,tokyo').split(',')
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
except Exception: f = ImageFont.load_default()
for a in ids:
    rows = [(t, os.path.join(d, n + '_' + a + '.jpg')) for t, n in [('ANTES · qualidade alta', 'antes_alta'), ('DEPOIS · qualidade alta', 'depois_alta'), ('ANTES · qualidade leve (celular)', 'antes_leve'), ('DEPOIS · qualidade leve (celular)', 'depois_leve')]]
    ims = [(t, Image.open(p)) for t, p in rows if os.path.exists(p)]
    if not ims: continue
    W = ims[0][1].width; H = sum(i.height + 44 for _, i in ims); o = Image.new('RGB', (W, H), '#101114'); y = 0; g = ImageDraw.Draw(o)
    for t, i in ims: g.rectangle([0, y, W, y + 44], fill='#7a1d1d' if t.startswith('ANTES') else '#1d6a3a'); g.text((14, y + 5), t, fill='#fff', font=f); o.paste(i, (0, y + 44)); y += i.height + 44
    o.save(os.path.join(d, 'arena_' + a + '_antes_depois.jpg'), quality=86); print('arena_' + a + '_antes_depois.jpg', o.size)
