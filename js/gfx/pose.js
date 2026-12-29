// Poses em espaço canônico (independentes do corpo): amostragem de mocap, mistura, IK e aplicação ao esqueleto.
import { bytes } from '../core/bytes.js'; import * as THREE from 'three';
import { THUMB } from './hands.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion();
export const SEG = ['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','thigh_l','calf_l','foot_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_r','calf_r','foot_r'];
export const SI = Object.fromEntries(SEG.map((s, i) => [s, i])); export const NS = SEG.length;
const CD = SEG.map(s => { const d = s.endsWith('_l') ? 1 : -1; if (/clav|arm|hand/.test(s)) return V(d, 0, 0); if (/thigh|calf/.test(s)) return V(0, -1, 0); if (/foot/.test(s)) return V(0, 0, 1); return V(0, 1, 0); });
const PAR = { spine_01: 'pelvis', spine_02: 'spine_01', spine_03: 'spine_02', neck_01: 'spine_03', head: 'neck_01' };
for (const s of 'lr') Object.assign(PAR, { ['clavicle_' + s]: 'spine_03', ['upperarm_' + s]: 'clavicle_' + s, ['lowerarm_' + s]: 'upperarm_' + s, ['hand_' + s]: 'lowerarm_' + s, ['thigh_' + s]: 'pelvis', ['calf_' + s]: 'thigh_' + s, ['foot_' + s]: 'calf_' + s });
export const PARENT = SEG.map(s => PAR[s] ? SI[PAR[s]] : -1);
let C = null, B = null;
export async function loadClips() { if (C) return C; C = await (await fetch('assets/clips.json')).json(); B = await bytes('assets/clips.b64.json'); for (const k in C.clips) { const c = C.clips[k]; c.q = new Int16Array(B, c.o, c.n * NS * 4); c.h = Float32Array.from(new Int16Array(B, c.o + c.n * NS * 8, c.n * 3)); for (let i = 3; i < c.h.length; i++) c.h[i] -= 65536 * Math.round((c.h[i] - c.h[i - 3]) / 65536); /* quem anda mais de 4 pernas dá a volta no número: desfaz */ c.dur = (c.n - 1) / c.fps; } return C; }
export const clipOf = n => C.clips[n];
export class Pose { constructor() { this.q = Array.from({ length: NS }, Qn); this.hip = V(0, 1, 0); }
  copy(p) { for (let i = 0; i < NS; i++) this.q[i].copy(p.q[i]); this.hip.copy(p.hip); return this; }
  lerp(p, t, mask) { for (let i = 0; i < NS; i++) { const w = mask ? t * mask[i] : t; if (w > 0) this.q[i].slerp(p.q[i], w); } this.hip.lerp(p.hip, mask ? t * mask[0] : t); return this; } }
const qa = Qn(), qb = Qn();
/** t em quadros; hip em pernas (1 = comprimento da perna) */
export function sample(name, f, out) {
  const c = C.clips[name]; f = Math.max(0, Math.min(c.n - 1.001, f)); const i = Math.floor(f), t = f - i, s = 1 / 32767;
  for (let k = 0; k < NS; k++) { const a = (i * NS + k) * 4, b = a + NS * 4; qa.set(c.q[a] * s, c.q[a + 1] * s, c.q[a + 2] * s, c.q[a + 3] * s); qb.set(c.q[b] * s, c.q[b + 1] * s, c.q[b + 2] * s, c.q[b + 3] * s); out.q[k].slerpQuaternions(qa, qb, t).normalize(); }
  out.hip.set(c.h[i * 3], c.h[i * 3 + 1], c.h[i * 3 + 2]).multiplyScalar(1 - t).addScaledVector(V(c.h[i * 3 + 3], c.h[i * 3 + 4], c.h[i * 3 + 5]), t).multiplyScalar(1 / 8000); return out;
}
/** quanto cada falange dobra no punho (indicador, médio, anelar, mindinho), em radianos */
const CURL = [[1.42, 1.72, 1.15], [1.45, 1.74, 1.15], [1.48, 1.74, 1.15], [1.52, 1.76, 1.15]];
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), q1 = Qn(), q2 = Qn(), q3 = Qn();
const between = (a, b) => Qn().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
/** Corpo articulado: aplica poses canônicas num humano concreto. Tudo no espaço local do lutador (x=esquerda dele, z=frente). */
export class Rig {
  constructor(body) {
    this.b = body; const r = body.rest; this.leg = r.thigh_l.h.distanceTo(r.calf_l.h) + r.calf_l.h.distanceTo(r.foot_l.h);
    this.len = {}; this.off = SEG.map((s, i) => { const p = PARENT[i]; return p < 0 ? r[s].h.clone() : r[s].h.clone().sub(r[SEG[p]].h); });
    this.fix = SEG.map((s, i) => { if (/pelvis|spine|neck|head/.test(s)) return Qn(); let d = r[s].t.clone().sub(r[s].h); if (/foot/.test(s)) { d.y = 0; } return between(d, CD[i]); });
    this.restDir = SEG.map(s => r[s].t.clone().sub(r[s].h).normalize());
    this.W = Array.from({ length: NS }, Qn); this.P = Array.from({ length: NS }, () => V()); this.hip = V(); this.ankle = r.foot_l.h.y;
    this.bone = SEG.map(s => body.bones[s]); this.fing = {}; for (const s of 'lr') this.fing[s] = ['index', 'middle', 'ring', 'pinky', 'thumb'].map(f => [1, 2, 3].map(i => body.bones[`${f}_0${i}_${s}`]));
    this.curl = { l: 1, r: 1 }; this.toe = { l: 0, r: 0 }; this._cur = { l: -1, r: -1 };
    this.fAxis = {}; for (const s of 'lr') { // eixo de fechamento dos dedos, no repouso
      const i1 = r['index_01_' + s].h, p1 = r['pinky_01_' + s].h; this.fAxis[s] = p1.clone().sub(i1).normalize(); this.fN = this.fN || {}; }
  }
  set(pose) { for (let i = 0; i < NS; i++) this.W[i].copy(pose.q[i]).multiply(this.fix[i]); this.hip.copy(pose.hip).multiplyScalar(this.leg); return this.fk(); }
  fk(from = 0) { for (let i = from; i < NS; i++) { const p = PARENT[i]; if (p < 0) this.P[i].copy(this.hip); else this.P[i].copy(this.off[i]).applyQuaternion(this.W[p]).add(this.P[p]); } return this; }
  tip(i, out) { const s = SEG[i], r = this.b.rest[s]; return out.copy(r.t).sub(r.h).applyQuaternion(this.W[i]).add(this.P[i]); }
  /** gira o segmento i e todos os descendentes por q (mundo local) em torno da junta i */
  spin(i, q) { const d = [i]; this.W[i].premultiply(q); for (let k = i + 1; k < NS; k++) if (d.includes(PARENT[k])) { d.push(k); this.W[k].premultiply(q); } this.fk(); }
  /** IK de 2 ossos: a=raiz (upperarm/thigh), leva a ponta (hand/foot) até alvo; polo opcional (ponto) */
  ik(a, target, w = 1, pole) {
    if (w <= 0) return; const b = a + 1, c = a + 2, A = this.P[a], Bp = this.P[b], Cp = this.P[c], L1 = A.distanceTo(Bp), L2 = Bp.distanceTo(Cp);
    const T = v5.copy(Cp).lerp(target, w), dir = v1.copy(T).sub(A); let d = dir.length(); d = Math.min(Math.max(d, Math.abs(L1 - L2) + .02), (L1 + L2) * .9985); dir.normalize();
    const pv = v2.copy(pole || Bp).sub(A); pv.addScaledVector(dir, -pv.dot(dir)); if (pv.lengthSq() < 1e-6) pv.set(0, 0, a === SI.thigh_l || a === SI.thigh_r ? 1 : -1).addScaledVector(dir, -dir.z); pv.normalize();
    const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), nB = v3.copy(A).addScaledVector(dir, L1 * ca).addScaledVector(pv, L1 * sa), nC = v4.copy(A).addScaledVector(dir, d);
    q1.setFromUnitVectors(V().subVectors(Bp, A).normalize(), V().subVectors(nB, A).normalize()); const oC = V().subVectors(Cp, Bp).normalize(); this.W[a].premultiply(q1);
    oC.applyQuaternion(q1); q2.setFromUnitVectors(oC, V().subVectors(nC, nB).normalize()).multiply(q1); this.W[b].premultiply(q2); Bp.copy(nB); Cp.copy(nC);
  }
  /** posiciona membro inteiro com torção anatômica correta (cotovelo/joelho dobram no eixo certo) */
  limb(a, target, pole, w = 1) {
    const b = a + 1, c = a + 2, arm = a !== SI.thigh_l && a !== SI.thigh_r, left = a === SI.upperarm_l || a === SI.thigh_l, A = this.P[a].clone(), L1 = this.off[b].length(), L2 = this.off[c].length();
    const T = target.clone().sub(A); let d = T.length(); d = Math.min(Math.max(d, Math.abs(L1 - L2) + .03), (L1 + L2) * .998); const dir = T.normalize(), pv = pole.clone().sub(A); pv.addScaledVector(dir, -pv.dot(dir)); if (pv.lengthSq() < 1e-6) pv.set(.01, .02, arm ? -1 : 1).addScaledVector(dir, -dir.z); pv.normalize();
    const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), B = A.clone().addScaledVector(dir, L1 * ca).addScaledVector(pv, L1 * sa), C = A.clone().addScaledVector(dir, d), u = B.clone().sub(A).normalize(), l = C.clone().sub(B).normalize();
    const n = dir.clone().cross(pv).negate().normalize(); /* normal do plano de flexão */ const cd = CD[a], cn = arm ? V(0, left ? -1 : 1, 0) : V(1, 0, 0);
    const bas = (x, y) => new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)), inv = bas(cd, cn).invert(), q = v => new THREE.Quaternion().setFromRotationMatrix(bas(v, n.clone().addScaledVector(v, -n.dot(v)).normalize()).multiply(inv)); const f = i => q3.copy(this.fix[i]);
    const qu = q(u).multiply(f(a)), ql = q(l).multiply(f(b)); this.W[a].slerp(qu, w); this.W[b].slerp(ql, w); const fc = arm ? q(l).multiply(f(c)) : null; if (arm) this.W[c].slerp(fc, w); else this.W[c].slerp(q(l).multiply(f(c)), w); this.fk(a);
  }
  apply() { // grava rotações locais nos ossos reais
    const b = this.b.bones; for (let i = 0; i < NS; i++) { const p = PARENT[i], o = this.bone[i]; if (p < 0) { o.position.copy(this.hip); o.quaternion.copy(this.W[i]); } else o.quaternion.copy(q1.copy(this.W[p]).invert()).multiply(this.W[i]); }
    for (const s of 'lr') {
      // torção distribuída: antebraço segue a mão, braço devolve torção perto do ombro
      // a torção é um ângulo que continua o do quadro anterior: perto de meia volta a pele não troca de lado de repente (só depois de passar 40 graus da meia volta),
      // e quando troca o osso de torção vai aos poucos (a pele desenrola em vez de pular; o cotovelo fica no mesmo lugar, porque o antebraço compensa)
      const M = (this._tw ||= { l: [0, 0, 0, 0], r: [0, 0, 0, 0] })[s], turn = (y, x, k, f) => { let a = 2 * Math.atan2(y, x); a -= Math.round((a - M[k + 2]) / 6.2832) * 6.2832; if (Math.abs(a) > 3.84) a -= Math.round(a / 6.2832) * 6.2832; M[k + 2] = a; const g = a * f; const d = g - M[k], m = Math.max(.12, Math.abs(d) * .12); return M[k] = this._twn ? M[k] + Math.max(-m, Math.min(m, d)) : g; };
      const h = b['hand_' + s].quaternion, ax = this.restDir[SI['lowerarm_' + s]]; const tw = b['lowerarm_tw_' + s]; const d = h.x * ax.x + h.y * ax.y + h.z * ax.z; if (d * d + h.w * h.w > 1e-6) tw.quaternion.setFromAxisAngle(ax, turn(d, h.w, 1, .8));
      const u = b['upperarm_' + s], ux = this.restDir[SI['upperarm_' + s]], e = u.quaternion, dd = e.x * ux.x + e.y * ux.y + e.z * ux.z; const ut = b['upperarm_tw_' + s];
      if (dd * dd + e.w * e.w > 1e-6) { q2.setFromAxisAngle(ux, turn(dd, e.w, 0, .6)); ut.quaternion.copy(q2); /* base do braço torce menos */ const inv = q2.clone().invert(); e.multiply(inv); const la = b['lowerarm_' + s]; la.quaternion.premultiply(q2); this.fixElbow(la, s, q2); }
      if (this._cur[s] !== this.curl[s]) { this._cur[s] = this.curl[s]; this.fingers(s, this.curl[s]); }
    }
    this._twn = 1; this.toes(); this.b.helpers();
  }
  /** ponta do pé: dobra para ficar deitada na lona quando o calcanhar sobe */
  toes(y0 = this.ground || 0) {
    const r = this.b.rest, B = this.b.bones; for (const s of 'lr') { const i = SI['foot_' + s], b = B['ball_' + s]; if (!b) continue; const f = r['foot_' + s], t = r['ball_' + s], o = v1.copy(t.h).sub(f.h).applyQuaternion(this.W[i]).add(this.P[i]), d = v2.copy(t.t).sub(t.h), L = d.length(); d.applyQuaternion(this.W[i]).divideScalar(L); const h = o.y - y0, want = Math.max(-1, Math.min(1, (t.t.y - h) / L)); let a = 0; if (h < .10 && d.y < want) a = Math.min(1.05, Math.asin(want) - Math.asin(Math.max(-1, Math.min(1, d.y)))); if (a > 0) { /* peito do pé na lona: os dedos ficam esticados */ const uy = v3.set(0, 1, 0).applyQuaternion(this.W[i]).y; a *= Math.max(0, Math.min(1, (uy + .38) * 4)); } this.toe[s] = a; b.quaternion.setFromAxisAngle(v3.set(1, 0, 0), -a); }
  }
  fixElbow() {}
  /** direção das costas da mão, no repouso */
  back(s) { return this.fAxis[s].clone().multiplyScalar(s === 'l' ? 1 : -1).cross(this.restDir[SI['hand_' + s]]).normalize().negate(); }
  /** fecha a mão (c: 0 aberta, 1 punho). Os quatro dedos dobram no mesmo eixo e perdem o leque ao fechar, senão o punho ficava com vão entre eles; o polegar vai de aberto até deitar por cima do indicador e do médio
   *  (rumos em THUMB, hands.js) e chega por último, para não atravessar os dedos no meio do caminho */
  fingers(s, c) {
    const M = this._fg ||= {}, F = this.fing[s], r = this.b.rest, Q = () => new THREE.Quaternion(); let G = M[s];
    if (!G) { const hd = this.restDir[SI['hand_' + s]], ax = this.fAxis[s].clone().addScaledVector(hd, -this.fAxis[s].dot(hd)).normalize(), sg = s === 'l' ? 1 : -1, palm = ax.clone().multiplyScalar(sg).cross(hd).normalize(), tb = THUMB.map(v => hd.clone().multiplyScalar(v[0]).addScaledVector(ax, -v[1]).addScaledVector(palm, -v[2]).normalize()), dir = n => r[n + '_' + s].t.clone().sub(r[n + '_' + s].h).normalize();
      G = M[s] = { ax: ax.multiplyScalar(sg), fan: ['index', 'middle', 'ring', 'pinky'].map(h => Q().setFromUnitVectors(dir(h + '_01'), hd)), th: [] }; let W = Q(); for (let j = 0; j < 3; j++) { const d = dir('thumb_0' + (j + 1)).applyQuaternion(W), W2 = Q().setFromUnitVectors(d, tb[j]).multiply(W); G.th.push(W.clone().invert().multiply(W2)); W = W2; } }
    for (let f = 0; f < 4; f++) { const fan = Q().slerp(G.fan[f], Math.min(1, c * 1.4)), inv = fan.clone().invert(); for (let k = 0; k < 3; k++) { const o = F[f][k]; if (!o) continue; o.quaternion.setFromAxisAngle(G.ax, c * CURL[f][k]); if (k) o.quaternion.multiply(fan).premultiply(inv); else o.quaternion.multiply(fan); } }
    const u = c <= 0 ? 0 : c < .5 ? c * .7 : .35 + (c - .5) * 1.3; for (let k = 0; k < 3; k++) F[4][k].quaternion.identity().slerp(G.th[k], Math.min(1, u));
  }
  xform(q, p) { for (let i = 0; i < NS; i++) this.W[i].premultiply(q); this.hip.applyQuaternion(q).add(p); return this.fk(); }
  /** guarda o estado atual como pose canônica */
  capture(p) { for (let i = 0; i < NS; i++) p.q[i].copy(this.W[i]).multiply(q1.copy(this.fix[i]).invert()); p.hip.copy(this.hip).divideScalar(this.leg); return p; }
}
const MIR = SEG.map(s => s.endsWith('_l') ? SI[s.slice(0, -1) + 'r'] : s.endsWith('_r') ? SI[s.slice(0, -1) + 'l'] : SI[s]);
const mt = new Pose();
export function mirror(p) { mt.copy(p); for (let i = 0; i < NS; i++) { const q = mt.q[MIR[i]]; p.q[i].set(q.x, -q.y, -q.z, q.w); } p.hip.x *= -1; return p; }
