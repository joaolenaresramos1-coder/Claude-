// Volume real de cada lutador, medido na malha pronta: pontos de apoio (chão e grade) e cápsulas (corpo contra corpo).
import * as THREE from 'three'; import { SEG, SI, NS } from './pose.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);
const D = []; { const g = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) { D.push([0, a, b * g], [a, b * g, 0], [b * g, 0, a]); } for (const a of [-1, 1]) D.push([a, 0, 0], [0, a, 0], [0, 0, a]); for (const d of D) { const l = Math.hypot(...d); d[0] /= l; d[1] /= l; d[2] /= l; } }
const segOf = n => { if (SI[n] !== undefined) return SI[n]; const s = n.slice(-2); if (/upperarm|delt/.test(n)) return SI['upperarm' + s]; if (/lowerarm|elbow/.test(n)) return SI['lowerarm' + s]; if (/index|middle|ring|pinky|thumb/.test(n)) return SI['hand' + s]; if (/hipj/.test(n)) return SI['thigh' + s]; if (/knee/.test(n)) return SI['calf' + s]; if (/ball/.test(n)) return SI['foot' + s]; if (/tail/.test(n)) return -1; return SI.head; };
const t1 = V(), t2 = V(), t3 = V(), t4 = V(), q1 = new THREE.Quaternion();
export class Proxy {
  constructor(body) {
    const g = body.mesh.geometry.attributes, p = g.position.array, I = g.skinIndex.array, W = g.skinWeight.array, map = body.skeleton.bones.map(b => segOf(b.name)), n = p.length / 3, r = body.rest, H = SEG.map(s => r[s].h);
    const best = SEG.map(() => D.map(() => [-9, 0, 0, 0])), rad = SEG.map(() => []); const ax = SEG.map(s => { const t = r[s].t.clone().sub(r[s].h), L = t.length(); return { d: t.divideScalar(L), L }; });
    for (let i = 0; i < n; i++) { let m = 0, w = 0; for (let e = 0; e < 4; e++) if (W[i * 4 + e] > w) { w = W[i * 4 + e]; m = I[i * 4 + e]; } const s = map[m]; if (s < 0) continue; const x = p[i * 3] - H[s].x, y = p[i * 3 + 1] - H[s].y, z = p[i * 3 + 2] - H[s].z, B = best[s]; for (let k = 0; k < D.length; k++) { const d = x * D[k][0] + y * D[k][1] + z * D[k][2]; if (d > B[k][0]) { B[k][0] = d; B[k][1] = x; B[k][2] = y; B[k][3] = z; } } const a = ax[s], u = x * a.d.x + y * a.d.y + z * a.d.z; if (u > a.L * .2 && u < a.L * .75) rad[s].push(Math.hypot(x - a.d.x * u, y - a.d.y * u, z - a.d.z * u)); }
    this.pts = best.map(B => { const o = [], k = new Set(); for (const b of B) { if (b[0] < -8) continue; const h = b.slice(1).map(v => v.toFixed(3)).join(); if (!k.has(h)) { k.add(h); o.push(V(b[1], b[2], b[3])); } } return o; });
    const R = s => { const l = rad[SI[s]].sort((a, b) => a - b); return l.length ? l[Math.floor(l.length * .6)] : .04; }, ex = (s, i) => { let a = 9, b = -9; for (const v of this.pts[SI[s]]) { const q = v.getComponent(i); a = Math.min(a, q); b = Math.max(b, q); } return [a, b]; };
    // punho: esfera na mão fechada
    const hk = body.fit.g.hand * body.fit.S, box = (body.spec.wear?.gloves?.type === 'boxe'); this.fist = {}; for (const s of 'lr') { const i = SI['hand_' + s], d = ax[i].d, c = d.clone().multiplyScalar((box ? .100 : .078) * hk), rr = (box ? .078 : .052) * hk; this.fist[s] = { c, r: rr, len: c.length() + rr * .9 }; this.pts[i] = D.map(q => V(...q).multiplyScalar(rr).add(c)); }
    // cápsulas: tronco deitado no eixo x, membros no eixo do osso
    const C = this.caps = [], tor = (s, k, y0, y1) => { const x = ex(s, 0), z = ex(s, 2), y = ex(s, 1), rr = (z[1] - z[0]) / 2 * .94, hx = Math.max(.01, (x[1] - x[0]) / 2 * .97 - rr), cz = (z[0] + z[1]) / 2, cy = y[0] + (y[1] - y[0]) * k; C.push({ s: SI[s], k: 'T', a: V(-hx, cy, cz), b: V(hx, cy, cz), r: rr }); };
    tor('pelvis', .5); tor('spine_02', .5); tor('spine_03', .52); { const x = ex('head', 0), z = ex('head', 2), y = ex('head', 1), rr = Math.min((x[1] - x[0]) / 2 * .94, (z[1] - z[0]) / 2); C.push({ s: SI.head, k: 'H', a: V(0, y[0] + rr * .85, (z[0] + z[1]) / 2 + .006), b: V(0, y[1] - rr * .95, (z[0] + z[1]) / 2 - .01), r: rr }); this.headR = rr; }
    for (const s of 'lr') { for (const [n2, c2, k] of [['upperarm_', 'lowerarm_', 'A'], ['lowerarm_', 'hand_', 'A'], ['thigh_', 'calf_', 'L'], ['calf_', 'foot_', 'L']]) { const h = r[n2 + s].h, t = r[c2 + s].h; C.push({ s: SI[n2 + s], k, side: s, a: V(), b: t.clone().sub(h), r: R(n2 + s) * .95, up: /upper|thigh/.test(n2) }); } C.push({ s: SI['hand_' + s], k: 'F', side: s, a: this.fist[s].c.clone(), b: this.fist[s].c.clone(), r: this.fist[s].r }); }
    for (const c of C) { c.A = V(); c.B = V(); }
    // membros: pontos perto da junta do meio e da ponta
    this.limb = {}; for (const [k, a] of [['al', 'upperarm_l'], ['ar', 'upperarm_r'], ['ll', 'thigh_l'], ['lr', 'thigh_r']]) { const i = SI[a], mid = [], end = []; const put = (s, f) => { const A = ax[s]; for (const v of this.pts[s]) { const u = v.dot(A.d) / A.L; f(s, v, u); } }; put(i, (s, v, u) => { if (u > .55) mid.push([s, v]); }); put(i + 1, (s, v, u) => { (u < .5 ? mid : end).push([s, v]); }); put(i + 2, (s, v) => end.push([s, v])); this.limb[k] = { i, mid, end }; }
    this.box = box; this.tip = {}; for (const s of 'lr') { const f = r['foot_' + s], b = r['ball_' + s]; this.tip[SI['foot_' + s]] = { s, c: b.h.clone().sub(f.h), z: b.h.z - f.h.z }; }
  }
  /** atualiza as cápsulas para a pose atual */
  up(rig) { for (const c of this.caps) { const P = rig.P[c.s], W = rig.W[c.s]; c.A.copy(c.a).applyQuaternion(W).add(P); c.B.copy(c.b).applyQuaternion(W).add(P); } return this.caps; }
  /** ponto do pé depois de dobrar os dedos */
  flex(rig, s, v, o) { const f = this.tip[s], a = f && rig.toe[f.s]; o.copy(v); if (a && v.z > f.z) { o.sub(f.c); const c = Math.cos(a), k = Math.sin(a), y = o.y * c + o.z * k; o.z = -o.y * k + o.z * c; o.y = y; o.add(f.c); } return o; }
  low(rig, s) { let m = 9; const W = rig.W[s], P = rig.P[s]; for (const v of this.pts[s]) { const y = this.flex(rig, s, v, t1).applyQuaternion(W).y + P.y; if (y < m) m = y; } return m; }
  lowL(rig, L) { let m = 9; for (const [s, v] of L) { const y = t1.copy(v).applyQuaternion(rig.W[s]).y + rig.P[s].y; if (y < m) m = y; } return m; }
  /** nada atravessa a lona. lie: encosta o tronco no chão; skip: membros que não mexem */
  floor(rig, { lie = 0, head = 1, skip = '' } = {}) {
    let lo = 9; for (const s of [0, 1, 2, 3]) lo = Math.min(lo, this.low(rig, s)); if (lo < 0) rig.hip.y -= lo; else if (lie) rig.hip.y -= Math.min(lo, .25) * lie; if (lo < 0 || lie) rig.fk();
    if (head) for (let k = 0; k < 2; k++) { const h = this.low(rig, SI.head); if (h > -.001) break; const d = rig.P[SI.head].clone().sub(rig.P[SI.neck_01]), u = rig.tip(SI.head, t2).clone().sub(rig.P[SI.neck_01]), a = t3.crossVectors(u, Y); if (a.lengthSq() < 1e-6) break; q1.setFromAxisAngle(a.normalize(), Math.min(.7, -h / Math.max(.12, u.length()) * 1.1)); rig.spin(SI.neck_01, q1); }
    for (const k in this.limb) { if (skip.includes(k)) continue; const L = this.limb[k]; for (let it = 0; it < 3; it++) { const e = this.lowL(rig, L.end), m = this.lowL(rig, L.mid); if (e > -.002 && m > -.002) break; const T = rig.P[L.i + 2].clone(), pl = rig.P[L.i + 1].clone(); if (e < 0) T.y -= e; if (m < 0) { pl.y -= m * 1.6; if (it > 0) T.y -= m * .5; } rig.ik(L.i, T, 1, pl); rig.fk(L.i + 2); } }
  }
}
/** ponto mais próximo entre dois segmentos; devolve distância e guarda parâmetros */
export const cp = { s: 0, t: 0, n: V(), p: V(), q: V() };
export function closest(a, b, c, d) {
  const d1 = t1.subVectors(b, a), d2 = t2.subVectors(d, c), r = t3.subVectors(a, c), A = d1.lengthSq(), E = d2.lengthSq(), f = d2.dot(r); let s, t; const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
  if (A < 1e-9 && E < 1e-9) s = t = 0; else if (A < 1e-9) { s = 0; t = cl(f / E); } else { const c1 = d1.dot(r); if (E < 1e-9) { t = 0; s = cl(-c1 / A); } else { const B = d1.dot(d2), den = A * E - B * B; s = den > 1e-9 ? cl((B * f - c1 * E) / den) : .5; t = (B * s + f) / E; if (t < 0) { t = 0; s = cl(-c1 / A); } else if (t > 1) { t = 1; s = cl((B - c1) / A); } } }
  cp.s = s; cp.t = t; cp.p.copy(a).addScaledVector(d1, s); cp.q.copy(c).addScaledVector(d2, t); cp.n.subVectors(cp.p, cp.q); const l = cp.n.length(); if (l > 1e-6) cp.n.divideScalar(l); else cp.n.set(0, 1, 0); return l;
}
/** separa dois corpos: empurra o tronco de A para fora de B e desvia braços e pernas */
export function part(ra, pa, rb, pb, o = {}) {
  const ca = pa.up(ra), cb = pb.up(rb), tol = o.tol ?? .012; const mv = V(); if (o.move) for (let it = 0; it < 4; it++) { let dm = tol, bn = null; for (const a of ca) { if (a.k !== 'T' && a.k !== 'H') continue; for (const b of cb) { if (b.k === 'F' || b.k === 'A' || (b.k === 'L' && o.legs === false)) continue; const l = closest(a.A, a.B, b.A, b.B), d = a.r + b.r - l; if (d > dm) { dm = d; bn = cp.n.clone(); } } } if (!bn) break; if (o.up) { bn.y = Math.max(bn.y, .25); bn.normalize(); } bn.multiplyScalar((dm - tol) * 1.02); mv.add(bn); for (const a of ca) { a.A.add(bn); a.B.add(bn); } }
  if (o.move && mv.lengthSq() > 0) { const s = o.st || (o.st = {}); mv.clampLength(0, o.max ?? .3); ra.hip.add(mv); ra.fk(); pa.up(ra); }
  const push = (r, p, C, O) => { for (const k in p.limb) { if (o.skip && o.skip.includes(k)) continue; const L = p.limb[k], up = C.find(c => c.s === L.i), lo = C.find(c => c.s === L.i + 1); for (let it = 0; it < 2; it++) { const M = V(), E = V(); let hit = 0; for (const b of O) { if (b.k !== 'T' && b.k !== 'H') continue; let l = closest(lo.A, lo.B, b.A, b.B), d = lo.r + b.r - l - tol; if (d > 0) { hit = 1; const s = cp.s; M.addScaledVector(cp.n, d * (1 - s)); E.addScaledVector(cp.n, d * s); } l = closest(up.A, up.B, b.A, b.B); d = up.r + b.r - l - tol * 2; if (d > 0 && cp.s > .45) { hit = 1; M.addScaledVector(cp.n, d * cp.s); } } if (!hit) break; r.ik(L.i, r.P[L.i + 2].clone().add(E.clampLength(0, .16)), 1, r.P[L.i + 1].clone().add(M.multiplyScalar(1.5).clampLength(0, .3))); r.fk(L.i + 2); p.up(r); } } };
  if (o.limbs !== 0) { push(ra, pa, ca, cb); if (o.both) push(rb, pb, cb, ca); }
  return mv;
}
