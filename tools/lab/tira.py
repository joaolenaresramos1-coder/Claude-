# tira.py saida.jpg largura arquivo[:y0:y1[:rótulo]] ... : recorta a faixa y0..y1 de cada filme e empilha, com um rótulo na esquerda (para pôr antes e depois um em cima do outro)
import sys
from PIL import Image, ImageDraw
out,w=sys.argv[1],int(sys.argv[2]); ims=[]
for a in sys.argv[3:]:
    p=a.split(':'); im=Image.open(p[0]).convert('RGB')
    if len(p)>2: im=im.crop((0,int(p[1]),im.width,int(p[2])))
    if im.width!=w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    if len(p)>3:
        d=ImageDraw.Draw(im); d.rectangle((0,im.height-16,8+7*len(p[3]),im.height),fill=(0,0,0)); d.text((4,im.height-14),p[3],fill=(255,255,0))
    ims.append(im)
m=Image.new('RGB',(w,sum(i.height for i in ims))); y=0
for i in ims: m.paste(i,(0,y)); y+=i.height
m.save(out,quality=86); print(out,m.size)
