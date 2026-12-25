"""Recorta golpes do mocap CMU (livre para qualquer uso) -> assets/clips.json|bin  (quaternions em pose canônica)
uso: export_clips.py <pasta mc/> <saida> [lista.json]"""
import sys, json, numpy as np, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../tests'))
from mocap_peaks import load, fk
from scipy.spatial.transform import Rotation as R
SEG = [('pelvis','Hips','LowerBack',(0,1,0)),('spine_01','LowerBack','Spine',(0,1,0)),('spine_02','Spine','Spine1',(0,1,0)),('spine_03','Spine1','Neck1',(0,1,0)),('neck_01','Neck1','Head',(0,1,0)),('head','Head','Head_end',(0,1,0))]
for s, S, d in (('l', 'Left', 1), ('r', 'Right', -1)):
    SEG += [(f'clavicle_{s}',f'{S}Shoulder',f'{S}Arm',(d,0,0)),(f'upperarm_{s}',f'{S}Arm',f'{S}ForeArm',(d,0,0)),(f'lowerarm_{s}',f'{S}ForeArm',f'{S}Hand',(d,0,0)),(f'hand_{s}',f'{S}Hand',None,(d,0,0)),
     (f'thigh_{s}',f'{S}UpLeg',f'{S}Leg',(0,-1,0)),(f'calf_{s}',f'{S}Leg',f'{S}Foot',(0,-1,0)),(f'foot_{s}',f'{S}Foot',f'{S}ToeBase',(0,0,1))]
def between(a, b):
    a, b = np.array(a, float), np.array(b, float); a /= np.linalg.norm(a); b /= np.linalg.norm(b)
    c = np.cross(a, b); w = 1 + a @ b; q = np.array([*c, w]); return R.from_quat(q / np.linalg.norm(q))
def segs(f, a, b, step=4):
    J, D = cache[f] if f in cache else cache.setdefault(f, load(f)); O = {j['n']: j['o'] for j in J}
    D = D[1:][a:b:step]; P, Q = fk(J, D); out = []
    par = {j['n']: (J[j['p']]['n'] if j['p'] >= 0 else None) for j in J}
    for n, s, c, cd in SEG:
        off = O.get(c) if c else np.array(cd, float)
        if off is None or np.linalg.norm(off) < 1e-3: off = np.array(cd, float)
        if n.startswith('foot'): off = np.array([0, 0, 1.])
        if n in ('pelvis','spine_01','spine_02','spine_03','neck_01','head'): off = np.array([0, 1., 0])
        out.append((Q[s] * between(cd, off)))
    leg = np.linalg.norm(O['LeftLeg']) + np.linalg.norm(O['LeftFoot'])
    # frente = para onde a cabeça olha em média
    h = Q['Head'].apply([0, 0, 1]).mean(0); yaw = np.arctan2(h[0], h[2])
    return out, P['Hips'] / leg, yaw, {k: P[k] / leg for k in P}
cache = {}
def clip(f, a, b, step=4, yaw=0, mirror=False, loop=0, face='head'):
    o, hip, y, P = segs(f, a, b + (loop * step), step)
    if face == 'dir': d = hip[-1] - hip[0]; y = np.arctan2(d[0], d[2])
    if face == 'hip': h = o[0].apply([0, 0, 1]).mean(0); y = np.arctan2(h[0], h[2])
    if face == 'hip0': h = o[0].apply([0, 0, 1])[:4].mean(0); y = np.arctan2(h[0], h[2])
    if face == 'hip1': h = o[0].apply([0, 0, 1])[-4:].mean(0); y = np.arctan2(h[0], h[2])
    Y = R.from_euler('y', -y + np.radians(yaw)); q = np.stack([(Y * r).as_quat() for r in o], 1)  # n,seg,4
    hip = Y.apply(hip); fl = min(P['LeftToeBase'][:, 1].min(), P['RightToeBase'][:, 1].min()); hip[:, 1] -= fl
    hip[:, [0, 2]] -= hip[0, [0, 2]]
    if mirror:
        nm = [s[0] for s in SEG]; q2 = q.copy()
        for i, n in enumerate(nm):
            m = n[:-1] + {'l': 'r', 'r': 'l'}[n[-1]] if n[-2:] in ('_l', '_r') else n; q2[:, i] = q[:, nm.index(m)] * [1, -1, -1, 1]
        q = q2; hip = hip * [-1, 1, 1]
    for i in range(1, len(q)):
        s = np.sign((q[i] * q[i - 1]).sum(-1, keepdims=True)); s[s == 0] = 1; q[i] *= s
    sp = 0.
    if loop: # laço perfeito: tira o deslocamento e mistura o fim com o começo
        n = len(q) - loop; T = n * step / 120.; dr = (hip[n] - hip[0]); sp = float(np.hypot(dr[0], dr[2]) / T); t = np.arange(len(q)) / n; hip[:, 0] -= dr[0] * t; hip[:, 2] -= dr[2] * t; hip[:, 1] -= dr[1] * (t - .5)
        for i in range(loop):
            w = (i + 1) / (loop + 1); a_ = q[n + i]; b_ = q[i]; sg = np.sign((a_ * b_).sum(-1, keepdims=True)); sg[sg == 0] = 1; m = a_ * sg * (1 - w) + b_ * w; q[i] = m / np.linalg.norm(m, axis=-1, keepdims=True); hip[i] = hip[n + i] * (1 - w) + hip[i] * w
        q = np.concatenate([q[:n], q[:1]]); hip = np.concatenate([hip[:n], hip[:1]]); hip[:, 0] -= hip[:, 0].mean(); hip[:, 2] -= hip[:, 2].mean()
        for i in range(1, len(q)):
            s = np.sign((q[i] * q[i - 1]).sum(-1, keepdims=True)); s[s == 0] = 1; q[i] *= s
    return q, hip, sp
if __name__ == '__main__':
    L = json.load(open(sys.argv[3])); bin_ = bytearray(); man = {}
    for n, (f, a, b, kw) in L.items():
        d = next(x for x in sys.argv[1].split(':') if os.path.exists(f'{x}/{f}.bvh')); q, h, sp = clip(f'{d}/{f}.bvh', a, b, **kw); man[n] = dict(o=len(bin_), n=len(q), fps=120 / kw.get('step', 4))
        if kw.get('loop'): man[n]['lp'] = 1; man[n]['v'] = round(sp, 3)
        limb = {'jab':'LeftHand','cross':'RightHand','cross2':'RightHand','hookL':'LeftHand','hookL2':'LeftHand','overhand':'RightHand','overhand2':'RightHand','upperR':'RightHand','upperL':'LeftHand','bodyR':'RightHand','bodyL':'LeftHand','roundR':'RightFoot','roundL':'LeftFoot','frontR':'RightFoot','frontL':'LeftFoot','sideR':'RightFoot'}.get(n)
        if limb: # quadro de impacto = extensão máxima à frente
            _, hp, y, P = segs(f'{d}/{f}.bvh', a, b, kw['step']); Y = R.from_euler('y', -y); e = Y.apply(P[limb] - P['Hips'])[:, 2]; ln=len(e); k0=ln//4; man[n]['hit'] = int(k0 + np.argmax(e[k0:]))
        bin_ += np.round(q * 32767).astype(np.int16).tobytes(); bin_ += np.round(h * 8000).astype(np.int16).tobytes()
        while len(bin_) % 4: bin_ += b'\0'
    json.dump(dict(seg=[s[0] for s in SEG], clips=man), open(sys.argv[2] + '.json', 'w'), separators=(',', ':')); json.dump(__import__('base64').b64encode(bin_).decode(), open(sys.argv[2] + '.b64.json', 'w')); print({k:(v['n'],v.get('hit')) for k,v in man.items()}); print(len(man), 'clipes', len(bin_) / 1e6, 'MB')
