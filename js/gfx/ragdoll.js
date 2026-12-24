// Boneco físico (Verlet) para nocautes e quedas: parte da pose real no momento do golpe.
import * as THREE from 'three'; import { SI } from './pose.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const N = ['pelvis', 'chest', 'neck', 'head', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR', 'hpL', 'knL', 'anL', 'toL', 'hpR', 'knR', 'anR', 'toR'];
const RAD = { pelvis: .13, chest: .14, neck: .07, head: .1, shL: .07, shR: .07, elL: .045, elR: .045, wrL: .05, wrR: .05, hpL: .1, hpR: .1, knL: .06, knR: .06, anL: .05, anR: .05, toL: .03, toR: .03 };
export class Ragdoll {
  constructor(rig) {
    this.rig = rig; const P = rig.P, p = {}; p.pelvis = P[0].clone(); p.chest = P[SI.spine_03].clone(); p.neck = P[SI.neck_01].clone(); p.head = rig.tip(SI.head, V());
    for (const [s, S] of [['l', 'L'], ['r', 'R']]) { p['sh' + S] = P[SI['upperarm_' + s]].clone(); p['el' + S] = P[SI['lowerarm_' + s]].clone(); p['wr' + S] = P[SI['hand_' + s]].clone(); p['hp' + S] = P[SI['thigh_' + s]].clone(); p['kn' + S] = P[SI['calf_' + s]].clone(); p['an' + S] = P[SI['foot_' + s]].clone(); p['to' + S] = V(0, 0, .16).applyQuaternion(rig.W[SI['foot_' + s]]).add(p['an' + S]); }
    this.p = p; this.o = {}; for (const k of N) this.o[k] = p[k].clone(); const c = []; const L = (a, b, k = 1) => c.push([a, b, p[a].distanceTo(p[b]), k]);
    const T = ['pelvis', 'chest', 'neck', 'shL', 'shR', 'hpL', 'hpR']; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) L(T[i], T[j], /sh|neck/.test(T[i] + T[j]) && /hp|pelvis/.test(T[i] + T[j]) ? .25 : 1);
    L('neck', 'head'); L('head', 'chest', .35); L('head', 'shL', .15); L('head', 'shR', .15);
    for (const S of ['L', 'R']) { L('sh' + S, 'el' + S); L('el' + S, 'wr' + S); L('hp' + S, 'kn' + S); L('kn' + S, 'an' + S); L('an' + S, 'to' + S); L('kn' + S, 'to' + S, .4); }
    this.c = c; this.t = 0; this.acc = 0; this.tw = { pelvis: rig.W[0].clone(), ch: rig.W[SI.spine_03].clone(), hd: rig.W[SI.head].clone() }; this.b0 = this.basis(); this.lim = [['shL', 'wrL', .16], ['shR', 'wrR', .16], ['hpL', 'anL', .3], ['hpR', 'anR', .3], ['knL', 'knR', .14], ['anL', 'anR', .12], ['wrL', 'pelvis', .16], ['wrR', 'pelvis', .16], ['elL', 'chest', .17], ['elR', 'chest', .17]];
  }
  hit(k, v) { this.o[k].addScaledVector(v, -1 / 90); }
  all(v) { for (const k of N) this.o[k].addScaledVector(v, -1 / 90); }
  step(dt, blockers = []) {
    this.acc = Math.min(this.acc + dt, .06); const h = 1 / 90, d = V(); while (this.acc >= h) {
      this.acc -= h; this.t += h; const p = this.p, o = this.o, stiff = Math.max(0, .5 - this.t * 1.1);
      for (const k of N) { const a = p[k], b = o[k]; d.subVectors(a, b).multiplyScalar(.992); b.copy(a); a.add(d); a.y -= 9.8 * h * h; }
      if (stiff > 0) for (const S of ['L', 'R']) { p['kn' + S].y += stiff * .0012; }
      for (let it = 0; it < 14; it++) {
        for (const [a, b, l, k] of this.c) { d.subVectors(p[b], p[a]); const q = d.length() || 1e-4; d.multiplyScalar((q - l) / q * .5 * k); p[a].add(d); p[b].sub(d); }
        for (const [a, b, m] of this.lim) { d.subVectors(p[b], p[a]); const q = d.length() || 1e-4; if (q < m) { d.multiplyScalar((q - m) / q * .5); p[a].add(d); p[b].sub(d); } }
        for (const S of ['L', 'R']) this.hinge('hp' + S, 'kn' + S, 'an' + S);
        for (const k of N) { const a = p[k], r = RAD[k]; if (a.y < r) { a.y = r; const b = o[k]; b.x += (a.x - b.x) * .22; b.z += (a.z - b.z) * .22; } const rr = Math.hypot(a.x, a.z); if (rr > 4.5) { a.x *= 4.5 / rr; a.z *= 4.5 / rr; } }
      }
    } this.write();
  }
  hinge(a, b, c) { // joelho não dobra para a frente
    const p = this.p, fw = V(0, 0, 1).applyQuaternion(this.pelQ || this.tw.pelvis), m = p[a].clone().add(p[c]).multiplyScalar(.5), k = p[b].clone().sub(m), s = k.dot(fw); if (s < .01) { p[b].addScaledVector(fw, (.01 - s) * .35); p[c].addScaledVector(fw, -(.01 - s) * .18); }
  }
  basis() { const p = this.p, q = (l, r, u, d) => { const x = p[l].clone().sub(p[r]).normalize(), y = p[u].clone().sub(p[d]); y.addScaledVector(x, -y.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); }; return { pel: q('hpL', 'hpR', 'chest', 'pelvis'), ch: q('shL', 'shR', 'neck', 'chest') }; }
  write() {
    const r = this.rig, p = this.p, b = this.basis(), dq = (k, s) => b[k].clone().multiply(this.b0[k].clone().invert()).multiply(s); const pq = dq('pel', this.tw.pelvis), cq = dq('ch', this.tw.ch); this.pelQ = pq; r.hip.copy(p.pelvis); r.W[0].copy(pq);
    r.W[1].copy(pq).slerp(cq, .33); r.W[2].copy(pq).slerp(cq, .66); r.W[3].copy(cq); const hd = dq('ch', this.tw.hd), cur = V(0, 1, 0).applyQuaternion(hd), want = p.head.clone().sub(p.neck).normalize(); const f = new THREE.Quaternion().setFromUnitVectors(cur, want); hd.premultiply(f); r.W[5].copy(hd); r.W[4].copy(cq).slerp(hd, .5);
    for (const s of 'lr') { const S = s.toUpperCase(); r.W[SI['clavicle_' + s]].copy(cq).multiply(r.fix[SI['clavicle_' + s]]); } r.fk();
    for (const s of 'lr') { const S = s.toUpperCase(); r.limb(SI['upperarm_' + s], p['wr' + S], p['el' + S]); r.limb(SI['thigh_' + s], p['an' + S], p['kn' + S]); const i = SI['foot_' + s], fd = V(0, 0, 1).applyQuaternion(r.W[i]); r.W[i].premultiply(new THREE.Quaternion().setFromUnitVectors(fd, p['to' + S].clone().sub(p['an' + S]).normalize())); }
  }
  get rest() { let v = 0; for (const k of N) v += this.p[k].distanceToSquared(this.o[k]); return v < 2e-5; }
}
