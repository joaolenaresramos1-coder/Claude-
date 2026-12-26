# juntas_corta.py indice_fotos.json pasta [filtro] : recorta cada caso das folhas de fotos do medidor de juntas num arquivo próprio (NN_medida_corpo_cena.jpg). filtro = pedaço do nome da medida ou da cena
import json, sys, os, re
from PIL import Image
idx, out = sys.argv[1], sys.argv[2]; flt = sys.argv[3] if len(sys.argv) > 3 else ''; os.makedirs(out, exist_ok=True); L = json.load(open(idx)); cache = {}; n = 0
for k, q in enumerate(L):
    nome = f"{q['m']}_{q['i']}{q['s']}_{re.sub(r'[^a-zA-Z0-9]+', '-', q['cn'])}_{q['n']}"
    if flt and flt not in nome: continue
    im = cache.get(q['arq']) or cache.setdefault(q['arq'], Image.open(q['arq'])); x, y, w, h = q['caixa']; f = os.path.join(out, f"{k + 1:03d}_{nome}.jpg"); im.crop((x, y, x + w, y + h)).save(f, quality=88); n += 1
print(f"{n} casos recortados em {out}")
