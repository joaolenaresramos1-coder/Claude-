"""Converte a malha humana CC0 do MakeHuman (hm08) + alvos + roupas em binários compactos p/ o jogo.
uso: export_human.py <pasta com an/ sys/ pk/> <saida assets/>"""
import sys, json, gzip, os, glob, struct
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
MP = f'{SRC}/an/anny/data/mpfb2'
os.makedirs(OUT, exist_ok=True)

def read_obj(p):
    v, vt, faces, g = [], [], [], 'none'
    for l in open(p, errors='ignore'):
        s = l.split()
        if not s: continue
        if s[0] == 'v': v.append([float(x) for x in s[1:4]])
        elif s[0] == 'vt': vt.append([float(x) for x in s[1:3]])
        elif s[0] == 'g': g = s[1] if len(s) > 1 else 'none'
        elif s[0] == 'f':
            f = [[int(a) - 1 if a else 0 for a in (t.split('/') + [''])[:2]] for t in s[1:]]
            faces.append((g, f))
    return np.array(v, np.float32), np.array(vt, np.float32), faces

V, VT, F = read_obj(f'{MP}/3dobjs/base.obj')
NB = 13380
rig = json.load(open(f'{MP}/rigs/standard/rig.game_engine.json')); rig = rig.get('bones', rig)
wts = json.load(open(f'{MP}/rigs/standard/weights.game_engine.json'))['weights']
cube = {}
for g, f in F:
    if g.startswith('joint'): cube.setdefault(g, set()).update(i for i, _ in f)
cube_names = sorted(cube)

# ---------- peças que vestem o corpo ----------
def mat_tex(mh):
    d = {}
    for l in open(mh, errors='ignore'):
        s = l.split(None, 1)
        if len(s) == 2: d[s[0]] = s[1].strip()
    return d

def read_clo(p):
    d = dict(scale={}, verts=[], delete=set(), obj=None)
    mode = None
    for l in open(p, errors='ignore'):
        s = l.split('#')[0].split()
        if not s: continue
        if s[0] == 'verts': mode = 'v'; continue
        if s[0] == 'delete_verts': mode = 'd'; continue
        if s[0] in ('weights',): mode = 'x'; continue
        if s[0] in ('obj_file',): d['obj'] = s[1]; continue
        if s[0][1:] == '_scale': d['scale'][s[0][0]] = (int(s[1]), int(s[2]), float(s[3])); continue
        if mode is None and len(s) in (6, 9) and s[0].isdigit(): mode = 'v'
        if mode == 'v':
            try:
                if len(s) == 1: d['verts'].append((int(s[0]), 0, 1, 1, 0, 0, 0, 0, 0))
                elif len(s) >= 9: d['verts'].append(tuple([int(x) for x in s[:3]] + [float(x) for x in s[3:9]]))
                elif len(s) >= 6: d['verts'].append(tuple([int(x) for x in s[:3]] + [float(x) for x in s[3:6]] + [0, 0, 0]))
                else: mode = None
            except ValueError: mode = None
        elif mode == 'd':
            t = ' '.join(s).split(); i = 0
            while i < len(t):
                if not t[i].isdigit(): break
                if i + 2 < len(t) and t[i + 1] == '-': d['delete'].update(range(int(t[i]), int(t[i + 2]) + 1)); i += 3
                else: d['delete'].add(int(t[i])); i += 1
    return d

def find(pat):
    r = glob.glob(f'{SRC}/{pat}'); assert r, pat; return r[0]
ITEMS = {  # nome: (mhclo, textura, normal, tamanho)
 'eyes': ('sys/eyes/high-poly/high-poly.mhclo', None, None, 0),
 'teeth': ('sys/teeth/teeth_base/teeth_base.mhclo', 'sys/teeth/teeth_base/teeth.png', None, 256),
 'lashes': ('sys/eyelashes/eyelashes01/eyelashes01.mhclo', 'sys/eyelashes/eyelashes01/eyelashes01.png', None, 512),
 'gloves': ('pk/gloves01_cc0/clothes/learning_mma*/*.mhclo', None, None, 0),
 'trunks': ('pk/pants03_ccby/clothes/mindfront*01/*.mhclo', 'pk/pants03_ccby/clothes/mindfront*01/M_Swimming_trunks_01.png', 'pk/pants03_ccby/clothes/mindfront*01/*NRM.png', 1024),
 'trunks2': ('pk/pants03_ccby/clothes/mindfront*02/*.mhclo', 'pk/pants03_ccby/clothes/mindfront*02/*02.png', 'pk/pants03_ccby/clothes/mindfront*02/*NRM.png', 1024),
}
for i in ('001', '003', '006', '008', '010', '012'):
    ITEMS['brow' + i] = (f'sys/eyebrows/eyebrow{i}/*.mhclo', f'sys/eyebrows/eyebrow{i}/eyebrow{i}.png', None, 256)
for h in ('short01', 'short02', 'short03', 'short04', 'afro01', 'braid01', 'ponytail01'):
    ITEMS['hair_' + h] = (f'sys/hair/{h}/{h}.mhclo', f'sys/hair/{h}/*diffuse.png', None, 1024)
ITEMS['hair_crop'] = ('pk/hair01_cc0/hair/culturalibre_hair_02/*.mhclo', 'pk/hair01_cc0/hair/culturalibre_hair_02/*iff*.png', None, 1024)
ITEMS['hair_bun'] = ('pk/hair01_cc0/hair/rehmanpolanski*/*.mhclo', 'pk/hair01_cc0/hair/rehmanpolanski*/*.png', None, 1024)
ITEMS['hair_braids'] = ('pk/hair01_cc0/hair/elvs_double*/*.mhclo', 'pk/hair01_cc0/hair/elvs_double*/*.png', None, 1024)

clos = {}; used = set()
for k, (p, t, n, sz) in ITEMS.items():
    try: p = find(p)
    except AssertionError: print('!! falta', k); continue
    c = read_clo(p); d = os.path.dirname(p)
    op = os.path.join(d, c['obj']) if c['obj'] and os.path.exists(os.path.join(d, c['obj'])) else glob.glob(d + '/*.obj')[0]
    ov, ot, of = read_obj(op)
    c.update(ot=ot, of=of, nv=len(ov), t=t, n=n, sz=sz, dir=d)
    assert len(c['verts']) == len(ov), (k, len(c['verts']), len(ov))
    for r in c['verts']: used.update(r[:3])
    for a in c['scale'].values(): used.update(a[:2])
    clos[k] = c
helpers = sorted(i for i in used if i >= NB)
remap = np.full(len(V), -1, np.int64); remap[:NB] = np.arange(NB)
for i, h in enumerate(helpers): remap[h] = NB + i
NV = NB + len(helpers); NJ = len(cube_names); NT = NV + NJ
print('verts corpo', NB, 'auxiliares', len(helpers), 'juntas', NJ)
sel = np.concatenate([np.arange(NB), np.array(helpers, int)])
def reduce(full):
    return np.concatenate([full[sel], np.stack([full[sorted(cube[c])].mean(0) for c in cube_names])]).astype(np.float32)

blob = bytearray(); man = {}
def put(name, arr):
    while len(blob) % 4: blob.append(0)
    man[name] = [len(blob), arr.size, arr.dtype.name]; blob.extend(arr.tobytes())

# ---------- alvos ----------
def load_target(p):
    d = np.zeros((len(V), 3), np.float32)
    op = gzip.open if p.endswith('.gz') else open
    for l in op(p, 'rt'):
        s = l.split()
        if len(s) == 4 and s[0].isdigit(): d[int(s[0])] = [float(x) for x in s[1:]]
    return reduce(d)
T = {}
def tgt(name, *paths, w=None):
    a = 0
    for i, p in enumerate(paths):
        a = a + load_target(p) * (w[i] if w else 1)
    T[name] = a
M = f'{MP}/targets'
for g in ('male', 'female'):
    for r in ('african', 'asian', 'caucasian'): tgt(f'{g}_{r}', f'{M}/macrodetails/{r}-{g}-young.target.gz')
    for m in ('average', 'max'):
        for w in ('min', 'average', 'max'):
            tgt(f'{g}_{m}M_{w}W', f'{M}/macrodetails/universal-{g}-young-{m}muscle-{w}weight.target.gz')
        for h in ('min', 'max'):
            tgt(f'{g}_{m}M_{h}H', f'{M}/macrodetails/height/{g}-young-{m}muscle-averageweight-{h}height.target.gz')
def pair(name, folder, a, b, both=False):
    for suf, x in (('-', a), ('+', b)):
        if both: tgt(name + suf, f'{M}/{folder}/l-{x}.target.gz', f'{M}/{folder}/r-{x}.target.gz')
        else: tgt(name + suf, f'{M}/{folder}/{x}.target.gz')
for n, f, a, b in [
 ('noseWidth','nose','nose-scale-horiz-decr','nose-scale-horiz-incr'),('noseLen','nose','nose-scale-vert-decr','nose-scale-vert-incr'),
 ('noseDepth','nose','nose-scale-depth-decr','nose-scale-depth-incr'),('noseHump','nose','nose-hump-decr','nose-hump-incr'),
 ('noseBridge','nose','nose-width1-decr','nose-width1-incr'),('noseTip','nose','nose-point-down','nose-point-up'),('nostril','nose','nose-flaring-decr','nose-flaring-incr'),
 ('noseVol','nose','nose-volume-decr','nose-volume-incr'),
 ('chinWidth','chin','chin-width-decr','chin-width-incr'),('chinHeight','chin','chin-height-decr','chin-height-incr'),('chinOut','chin','chin-prominent-decr','chin-prominent-incr'),
 ('jaw','chin','chin-bones-decr','chin-bones-incr'),('prog','chin','chin-prognathism-decr','chin-prognathism-incr'),
 ('mouthWidth','mouth','mouth-scale-horiz-decr','mouth-scale-horiz-incr'),('upperLip','mouth','mouth-upperlip-volume-decr','mouth-upperlip-volume-incr'),
 ('lowerLip','mouth','mouth-lowerlip-volume-decr','mouth-lowerlip-volume-incr'),('mouthAng','mouth','mouth-angles-down','mouth-angles-up'),
 ('browH','eyebrows','eyebrows-trans-down','eyebrows-trans-up'),('browOut','eyebrows','eyebrows-trans-backward','eyebrows-trans-forward'),('browAng','eyebrows','eyebrows-angle-down','eyebrows-angle-up'),
 ('foreH','forehead','forehead-scale-vert-decr','forehead-scale-vert-incr'),('foreSlope','forehead','forehead-nubian-decr','forehead-nubian-incr'),
 ('headW','head','head-scale-horiz-decr','head-scale-horiz-incr'),('headD','head','head-scale-depth-decr','head-scale-depth-incr'),('headH','head','head-scale-vert-decr','head-scale-vert-incr'),
 ('faceFat','head','head-fat-decr','head-fat-incr'),('age','head','head-age-decr','head-age-incr'),
 ('neckW','neck','neck-scale-horiz-decr','neck-scale-horiz-incr'),('neckD','neck','neck-scale-depth-decr','neck-scale-depth-incr'),
 ('vshape','torso','torso-vshape-decr','torso-vshape-incr'),('pecs','torso','torso-muscle-pectoral-decr','torso-muscle-pectoral-incr'),('lats','torso','torso-muscle-dorsi-decr','torso-muscle-dorsi-incr'),
 ('shoulders','torso','measure-shoulder-dist-decr','measure-shoulder-dist-incr'),('abs','stomach','stomach-tone-decr','stomach-tone-incr'),
 ('armLenU','arms','measure-upperarm-length-decr','measure-upperarm-length-incr'),('armLenL','arms','measure-lowerarm-length-decr','measure-lowerarm-length-incr'),
 ('waist','torso','measure-waist-circ-decr','measure-waist-circ-incr')]: pair(n, f, a, b)
for n, f, a, b in [('eyeSize','eyes','eye-scale-decr','eye-scale-incr'),('eyeDist','eyes','eye-trans-in','eye-trans-out'),('eyeH','eyes','eye-height2-decr','eye-height2-incr'),
 ('eyeAng','eyes','eye-corner1-down','eye-corner1-up'),('eyeBag','eyes','eye-bag-decr','eye-bag-incr'),('epic','eyes','eye-epicanthus-out','eye-epicanthus-in'),
 ('cheekBone','cheek','cheek-bones-decr','cheek-bones-incr'),('cheekVol','cheek','cheek-volume-decr','cheek-volume-incr'),
 ('ears','ears','ear-scale-decr','ear-scale-incr'),('earWing','ears','ear-wing-decr','ear-wing-incr'),
 ('armMus','arms','upperarm-muscle-decr','upperarm-muscle-incr'),('foreMus','arms','lowerarm-muscle-decr','lowerarm-muscle-incr'),('delts','arms','upperarm-shoulder-muscle-decr','upperarm-shoulder-muscle-incr'),
 ('legMus','legs','upperleg-muscle-decr','upperleg-muscle-incr'),('calfMus','legs','lowerleg-muscle-decr','lowerleg-muscle-incr')]: pair(n, f, a, b, True)
for s in ('square','round','oval','triangular','rectangular','diamond'): tgt('hs_'+s, f'{M}/head/head-{s}.target.gz')
FU = f'{SRC}/pk/fu/targets/faceunits/'
fu = lambda n, names, w=None: tgt('x_' + n, *[f'{FU}{x}.target' for x in names], w=w)
fu('blink', ['eyeBlinkLeft', 'eyeBlinkRight']); fu('jaw', ['jawOpen']); fu('brow', ['browDownLeft', 'browDownRight'])
fu('pain', ['mouthStretchLeft','mouthStretchRight','eyeSquintLeft','eyeSquintRight','noseSneerLeft','noseSneerRight','cheekSquintLeft','cheekSquintRight'])
fu('smile', ['mouthSmileLeft', 'mouthSmileRight', 'cheekSquintLeft', 'cheekSquintRight']); fu('up', ['browInnerUp','browOuterUpLeft','browOuterUpRight','eyeWideLeft','eyeWideRight'])
for s, S in (('l', 'Left'), ('r', 'Right')):
    tgt('x_swell' + S[0], f'{FU}eyeBlink{S}.target', f'{M}/eyes/{s}-eye-bag-incr.target.gz', f'{M}/cheek/{s}-cheek-volume-incr.target.gz', f'{FU}cheekSquint{S}.target', w=[.62, 1.2, 1.1, .6])
tdir = {}
for n, d in T.items():
    ix = np.nonzero(np.abs(d).max(1) > 4e-4)[0]
    s = float(np.abs(d).max()) or 1
    put('t_' + n + '_i', ix.astype(np.uint16)); put('t_' + n + '_d', np.round(d[ix] / s * 32767).astype(np.int16))
    tdir[n] = s
base = reduce(V); put('base', base)

# ---------- malha do corpo (verts únicos por uv) ----------
def build(faces, uvs, mapv=None):
    key, vi, uv, idx = {}, [], [], []
    for f in faces:
        q = []
        for a, b in f:
            k = (a, b)
            if k not in key: key[k] = len(vi); vi.append(a if mapv is None else mapv[a]); uv.append(uvs[b] if len(uvs) else [0, 0])
            q.append(key[k])
        for i in range(1, len(q) - 1): idx += [q[0], q[i], q[i + 1]]
    return np.array(vi, np.uint16), np.array(uv, np.float32), np.array(idx, np.uint16)
bf = [f for g, f in F if g == 'body']
vi, uv, idx = build(bf, VT); put('b_vi', vi); put('b_uv', uv); put('b_idx', idx); print('corpo render', len(vi), 'tris', len(idx) // 3)

# ---------- ossos + pesos (com ossos de torção) ----------
order = []
def add(b):
    if b in order: return
    p = rig[b]['parent']
    if p: add(p)
    order.append(b)
for b in rig: add(b)
order.remove('Root')
bones = []
for b in order:
    r = rig[b]; p = r['parent']
    bones.append(dict(n=b, p=order.index(p) if p in order else -1, h=cube_names.index(r['head']['cube_name']), t=cube_names.index(r['tail']['cube_name'])))
for s in 'lr':
    for b in ('upperarm', 'lowerarm'):
        o = bones[order.index(f'{b}_{s}')]
        bones.append(dict(n=f'{b}_tw_{s}', p=order.index(f'{b}_{s}'), h=o['h'], t=o['t']))
names = [b['n'] for b in bones]
W = np.zeros((len(V), len(bones)), np.float32)
for b, l in wts.items():
    if b in names:
        for i, w in l: W[int(i), names.index(b)] = w
cc = {c: V[sorted(cube[c])].mean(0) for c in cube_names}
for s in 'lr':
    for b in ('upperarm', 'lowerarm'):
        i, j = names.index(f'{b}_{s}'), names.index(f'{b}_tw_{s}')
        h, t = cc[cube_names[bones[i]['h']]], cc[cube_names[bones[i]['t']]]
        k = np.clip(((V - h) @ (t - h)) / ((t - h) @ (t - h)), 0, 1)
        W[:, j] = W[:, i] * k; W[:, i] *= 1 - k
sm = W.sum(1); hd = names.index('head'); W[sm < 1e-4, hd] = 1; W /= W.sum(1, keepdims=True)
def top4(w):
    o = np.argsort(-w, 1)[:, :4]; x = np.take_along_axis(w, o, 1); x /= x.sum(1, keepdims=True)
    return o.astype(np.uint8), np.round(x * 255).astype(np.uint8)
o, x = top4(W[vi]); put('b_si', o); put('b_sw', x)

# ---------- peças ----------
items = {}
for k, c in clos.items():
    rows = c['verts']; I = np.array([r[:3] for r in rows]); B = np.array([r[3:6] for r in rows], np.float32); O = np.array([r[6:9] for r in rows], np.float32)
    fvi, fuv, fidx = build([f for g, f in c['of']], c['ot'])
    ww = (W[I] * np.clip(B, 0, None)[:, :, None]).sum(1); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-6)
    if k.startswith('hair') or k in ('eyes', 'teeth', 'lashes') or k.startswith('brow'):
        if k in ('eyes','teeth','lashes') or k.startswith('brow') or 'short' in k: ww[:] = 0; ww[:, hd] = 1
    put(k + '_vi', fvi); put(k + '_uv', fuv); put(k + '_idx', fidx)
    put(k + '_ref', remap[I].astype(np.uint16)); put(k + '_bar', B); put(k + '_off', O)
    si, sw = top4(ww[fvi]); put(k + '_si', si); put(k + '_sw', sw)
    dl = sorted(i for i in c['delete'] if i < NB)
    if dl: put(k + '_del', np.array(dl, np.uint16))
    items[k] = dict(scale={a: [int(remap[s[0]]), int(remap[s[1]]), s[2]] for a, s in c['scale'].items()}, tex=None, nrm=None, ndel=len(dl))
    print(k, 'v', len(fvi), 'tri', len(fidx) // 3, 'del', len(dl))
    for kind, pat in (('tex', c['t']), ('nrm', c['n'])):
        if not pat: continue
        im = Image.open(find(pat)); alpha = kind == 'tex' and im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250
        im = im.convert('RGBA' if alpha else 'RGB').resize((c['sz'],) * 2, Image.LANCZOS)
        fn = f"{k}_{kind}.{'webp' if alpha else 'jpg'}"; im.save(f'{OUT}/{fn}', quality=84); items[k][kind] = fn
for e in ('brown', 'blue', 'green', 'grey', 'brownlight', 'deepblue'):
    Image.open(f'{SRC}/sys/eyes/materials/{e}_eye.png').convert('RGBA').resize((512, 512), Image.LANCZOS).save(f'{OUT}/eye_{e}.webp', quality=90)

# ---------- peles ----------
SK = {'m_cauc1':'sys/skins/young_caucasian_male/*diffuse.png','m_cauc2':'sys/skins/young_caucasian_male2/*diffuse2.png','m_cauc3':'sys/skins/middleage_caucasian_male/*diffuse.png',
 'm_asian':'sys/skins/young_asian_male/*diffuse3.png','m_eur':'pk/skins02_cc0/skins/onlytheghosts*/*diffuse.png','m_ging':'pk/skins02_cc0/skins/toigo*ginger/*Ginger.png','m_bronze':'pk/skins02_cc0/skins/toigo*bronze/*Bronze.png',
 'm_afr1':'pk/skins02_cc0/skins/mindfront_skin_male*/skin_male_african_middleage.png','m_afr2':'sys/skins/middleage_african_male/*diffuse.png','m_aksel':'pk/skins02_cc0/skins/mindfront_aksel*/Aksel_Skin_diffuse.png',
 'f_cauc':'sys/skins/young_caucasian_female/*diffuse.png','f_asian':'sys/skins/young_asian_female/*diffuse3.png','f_afr':'sys/skins/middleage_african_female/*diffuse.png'}
for k, p in SK.items(): Image.open(find(p)).convert('RGB').save(f'{OUT}/skin_{k}.jpg', quality=84)
Image.open(find('pk/skins02_cc0/skins/mindfront_skin_male*/*NRM.png')).convert('RGB').save(f'{OUT}/skin_nrm.jpg', quality=88)
Image.open(find('pk/skins02_cc0/skins/mindfront_aksel*/*SPEC.png')).convert('L').resize((1024, 1024)).save(f'{OUT}/skin_spec.jpg', quality=84)
open(f'{OUT}/human.bin', 'wb').write(blob)
json.dump(dict(nv=NV, nb=NB, nj=NJ, bones=bones, arrays=man, targets=tdir, items=items, skins=list(SK)), open(f'{OUT}/human.json', 'w'), separators=(',', ':'))
print('bin MB', len(blob) / 1e6)

# ---------- mapa de posição no espaço UV (p/ barba, couro cabeludo, tatuagens) ----------
S=1024; pos=np.full((S,S,3),np.nan,np.float32)
P=V[vi]; tri=idx.reshape(-1,3)
for t in tri:
    a,b,c=uv[t]*S; y0=1
    pts=np.array([a,b,c]); pts[:,1]=S-pts[:,1]
    lo=np.floor(pts.min(0)).astype(int)-1; hi=np.ceil(pts.max(0)).astype(int)+1
    lo=np.clip(lo,0,S-1); hi=np.clip(hi,0,S)
    if (hi<=lo).any(): continue
    X,Y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5)
    (x1,y1),(x2,y2),(x3,y3)=pts; den=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3)
    if abs(den)<1e-9: continue
    l1=((y2-y3)*(X-x3)+(x3-x2)*(Y-y3))/den; l2=((y3-y1)*(X-x3)+(x1-x3)*(Y-y3))/den; l3=1-l1-l2
    m=(l1>=-.08)&(l2>=-.08)&(l3>=-.08)
    q=l1[...,None]*P[t[0]]+l2[...,None]*P[t[1]]+l3[...,None]*P[t[2]]
    pos[lo[1]:hi[1],lo[0]:hi[0]][m]=q[m]
np.save(SRC+'/pos.npy',pos)
# máscaras: R=barba cheia G=bigode B=cavanhaque ; e couro cabeludo à parte
x,y,z=np.abs(pos[...,0]),pos[...,1],pos[...,2]
ss=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
face=pos[...,1]>5.6
# linha da bochecha: desce da costeleta (y~7.3 na lateral) até o canto da boca (y~6.75)
line=6.72+ss(.3,.78,x)*.52
beard=(1-ss(line-.24,line+.10,y))*ss(5.98,6.36,y)*ss(-.08,.36,z)
lips=((x/.27)**2+((y-6.60)/.115)**2)
beard*=ss(.8,1.25,lips)
must=ss(.8,1.2,lips)*(1-ss(.27,.36,x))*ss(6.62,6.68,y)*(1-ss(6.78,6.84,y))*(z>1)
goat=ss(.8,1.2,lips)*(1-ss(.24,.36,x))*(1-ss(6.52,6.62,y))*ss(6.0,6.15,y)*ss(.7,1.0,z)
sc=np.nan_to_num(np.maximum(ss(7.95,8.12,y)*1.0,ss(7.3,7.6,y)*(1-ss(.35,.75,z)))*(pos[...,1]>6.4))
from PIL import ImageFilter
m=np.stack([beard,must,goat],-1)*face[...,None]; m=np.nan_to_num(m)
Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)).save(f'{OUT}/mask_beard.png')
Image.fromarray((sc*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)).save(f'{OUT}/mask_scalp.png')
