// Queda física: 14 corpos rígidos com massa, juntas com limite anatômico, tônus muscular, atrito com a lona e com a grade.
import * as THREE from 'three'; import { SI, SEG } from './pose.js'; import { closest, cp } from './proxy.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), cl = (x, a, b) => x < a ? a : x > b ? b : x;
const a1 = V(), a2 = V(), a3 = V(), a4 = V(), a5 = V(), a6 = V(), qa = Q(), qb = Q(), qc = Q(), qd = Q();
// corpo: segmento, outros segmentos, pai, massa, junta
const BD = [['pelvis', ['pelvis', 'spine_01'], -1, .17], ['spine_02', ['spine_02'], 0, .13, 'spine_01'], ['spine_03', ['spine_03'], 1, .20, 'spine_03'], ['head', ['head', 'neck_01'], 2, .085, 'neck_01']]; for (const s of 'lr') { const o = BD.length; BD.push(['upperarm_' + s, ['upperarm_' + s], 2, .035, 'upperarm_' + s], ['lowerarm_' + s, ['lowerarm_' + s, 'hand_' + s], o, .03, 'lowerarm_' + s], ['thigh_' + s, ['thigh_' + s], 0, .11, 'thigh_' + s], ['calf_' + s, ['calf_' + s], o + 2, .05, 'calf_' + s], ['foot_' + s, ['foot_' + s], o + 3, .018, 'foot_' + s]); }
const BI = Object.fromEntries(BD.map((b, i) => [b[0], i]));
const AP = 4.70, WALL = Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + Math.PI / 8; return V(Math.cos(a), 0, Math.sin(a)); });
const log = (q, o) => { const s = q.w < 0 ? -1 : 1, l = Math.hypot(q.x, q.y, q.z); if (l < 1e-7) return o.set(0, 0, 0); const a = 2 * Math.atan2(l, q.w * s) * s / l; return o.set(q.x * a, q.y * a, q.z * a); };
const exp = (v, o) => { const a = v.length(); if (a < 1e-8) return o.set(0, 0, 0, 1); return o.setFromAxisAngle(a6.copy(v).divideScalar(a), a); };
export class Ragdoll {
  /** rig na pose do impacto; prev: pose anterior para herdar a velocidade */
  constructor(rig, px, kg = 77, prev = null, dt = 1 / 60) {
    this.rig = rig; this.px = px; const r = rig.b.rest, M = kg; this.t = 0; this.acc = 0; this.sleep = 0; this.tone = .5; this.goal = null; this.ops = null; this.lim = AP;
    this.b = BD.map(([n, segs, p, m, jn], i) => {
      const s = SI[n], h = r[n].h, tip = n === 'pelvis' ? r.spine_02.h : n === 'spine_02' ? r.spine_03.h : n === 'spine_03' ? r.neck_01.h : r[n].t, h0 = n === 'spine_02' ? r.spine_01.h : n === 'head' ? r.neck_01.h : h, c = h0.clone().add(tip).multiplyScalar(.5); if (n === 'pelvis') c.copy(h).add(V(0, .0, -.005)); if (n === 'spine_03') c.y += .01;
      const L = Math.max(.12, h0.distanceTo(tip)), cap = px.caps.filter(c => c.s === s)[0], rr = Math.max(.05, cap ? cap.r : .06), dir = tip.clone().sub(h0).normalize(), mass = m * M, big = /pelvis|spine|head/.test(n) ? 1 : 1.6; const Ia = mass * (L * L / 12 + rr * rr / 4) * big, Ib = mass * rr * rr / 2 * (big > 1 ? 2.4 : 1.6);
      const b = { n, s, p, m: mass, im: 1 / mass, L: c, A: Q().setFromUnitVectors(Y, dir), ii: V(1 / Ia, 1 / Ib, 1 / Ia), x: V(), q: Q(), v: V(), w: V(), xp: V(), qp: Q(), qa: Q(), pts: [], dir }; for (const g of segs) { const o = r[g].h.clone().sub(c); for (const v of px.pts[SI[g]]) b.pts.push(v.clone().add(o)); } if (b.pts.length > 16) b.pts = b.pts.filter((_, k) => k % 2 === 0 || k < 10);
      b.q.copy(rig.W[s]); b.x.copy(c).sub(h).applyQuaternion(b.q).add(rig.P[s]); if (p >= 0) { b.j = r[jn].h.clone().sub(c); } return b; });
    for (const b of this.b) if (b.p >= 0) { const P = this.b[b.p]; b.jp = b.j.clone().add(b.L).sub(P.L); } // âncora no pai, no repouso
    if (prev) for (const b of this.b) { const x0 = b.L.clone().sub(r[b.n].h).applyQuaternion(prev.W[b.s]).add(prev.P[b.s]); b.v.subVectors(b.x, x0).divideScalar(dt).clampLength(0, 3.2); log(qa.copy(b.q).multiply(qb.copy(prev.W[b.s]).invert()), b.w).divideScalar(dt).clampLength(0, 9); }
    const F = s => { const d = r['upperarm_' + s].t.clone().sub(r['upperarm_' + s].h).normalize(), f = V(0, 0, 1).addScaledVector(d, -d.z).normalize(); return d.clone().cross(f).normalize(); };
    this.K = { spine_02: { lo: V(-.25, -.3, -.3), hi: V(.65, .3, .3) }, spine_03: { lo: V(-.2, -.35, -.3), hi: V(.5, .35, .3) }, head: { lo: V(-.75, -.9, -.6), hi: V(.8, .9, .6) } };
    for (const s of 'lr') { const k = s === 'l' ? 1 : -1; Object.assign(this.K, { ['lowerarm_' + s]: { hinge: F(s), lo: .06, hi: 2.45 }, ['calf_' + s]: { hinge: V(1, 0, 0), lo: .04, hi: 2.35 }, ['foot_' + s]: { lo: V(-.35, -.2, -.2), hi: V(.75, .2, .2) }, ['upperarm_' + s]: { cone: V(.62 * k, -.32, .6).normalize(), ang: 1.75, tw: 1.3 }, ['thigh_' + s]: { cone: V(.20 * k, -.80, .56).normalize(), ang: 1.12, tw: .55 } }); }
    this.pairs = []; const pr = (a, b) => { const A = px.caps.find(c => c.s === SI[a]), B = px.caps.find(c => c.s === SI[b]); if (A && B) this.pairs.push([BI[a], BI[b], A, B]); }; for (const s of 'lr') { for (const t of ['pelvis', 'spine_02', 'spine_03', 'head']) pr('lowerarm_' + s, t); pr('upperarm_' + s, 'spine_02'); pr('upperarm_' + s, 'head'); pr('lowerarm_' + s, 'thigh_l'); pr('lowerarm_' + s, 'thigh_r'); pr('calf_' + s, 'thigh_' + (s === 'l' ? 'r' : 'l')); } pr('thigh_l', 'thigh_r'); pr('calf_l', 'calf_r'); pr('foot_l', 'foot_r'); pr('foot_l', 'calf_r'); pr('foot_r', 'calf_l'); pr('lowerarm_l', 'lowerarm_r');
    this.jaw = 0;
  }
  i(n) { return this.b[BI[n]]; }
  /** pés que estavam no chão ficam presos pelo atrito enquanto há peso em cima. at: calcanhar ou ponta; keep: pés que os músculos não conseguem tirar do chão */
  pin(at, keep = '') { this.pins = []; this.pk = 1; for (const s of 'lr') { const b = this.i('foot_' + s), P = b.pts, m = P.reduce((a, v) => Math.min(a, v.y), 9), Z = P.filter(v => v.y < m + .02).map(v => v.z), z = at === 'heel' ? Math.min(...Z) + .03 : Math.max(...Z) - .07, r = V(0, m, z), x = r.clone().applyQuaternion(b.q).add(b.x); if (x.y < .09) { x.y = Math.min(x.y, .012); this.pins.push({ b, r, x, keep: keep.includes(s) }); } } }
  /** o pé preso só escorrega quando o corpo puxa de verdade; solta quando sai do chão */
  hold() { for (const p of this.pins) { const b = p.b, r = a1.copy(p.r).applyQuaternion(b.q), d = a2.copy(p.x).sub(b.x).sub(r), up = -d.y; if (!p.keep || d.y > 0) d.y = 0; const l = d.length(); if (l < 1e-5) continue; if (l > .05) p.x.addScaledVector(d, -(l - .05) / l); const n = a3.copy(d).divideScalar(l), k = Math.min(l, .05) * this.pk * .8 * (p.keep ? 1 : cl(1.4 - up / .07, 0, 1)) / this.iw(b, r, n); this.ap(b, r, n, k); } }
  /** impulso em m/s no corpo n, com giro opcional */
  hit(n, v, w) { const b = this.i(n); b.v.add(v); if (w) b.w.add(w); }
  all(v) { for (const b of this.b) b.v.add(v); }
  spinAll(w, at) { for (const b of this.b) { b.w.addScaledVector(w, .8); b.v.add(a1.subVectors(b.x, at).cross(w).negate()); } }
  iw(b, r, n) { a5.crossVectors(r, n).applyQuaternion(qd.copy(b.qa).invert()); return b.im + a5.x * a5.x * b.ii.x + a5.y * a5.y * b.ii.y + a5.z * a5.z * b.ii.z; }
  /** corrige posição: impulso p aplicado no ponto r */
  ap(b, r, p, k) { b.x.addScaledVector(p, k * b.im); a5.crossVectors(r, p).applyQuaternion(qd.copy(b.qa).invert()); a5.multiply(b.ii).applyQuaternion(b.qa).multiplyScalar(k); this.rot(b, a5); }
  rot(b, w) { const l = w.length(); if (l > .5) w.multiplyScalar(.5 / l); const q = b.q; qc.set(w.x * .5, w.y * .5, w.z * .5, 0).multiply(q); q.x += qc.x; q.y += qc.y; q.z += qc.z; q.w += qc.w; q.normalize(); }
  ang(b, u) { a5.copy(u).applyQuaternion(qd.copy(b.qa).invert()); return a5.x * a5.x * b.ii.x + a5.y * a5.y * b.ii.y + a5.z * a5.z * b.ii.z; }
  turn(b, u, k) { a5.copy(u).applyQuaternion(qd.copy(b.qa).invert()).multiply(b.ii).applyQuaternion(b.qa).multiplyScalar(k); this.rot(b, a5); }
  /** rotação permitida mais próxima */
  allowed(K, q, out) {
    if (K.hinge) { const d = q.x * K.hinge.x + q.y * K.hinge.y + q.z * K.hinge.z; let a = 2 * Math.atan2(d, q.w); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; if (a < -1.8) a = K.hi; return out.setFromAxisAngle(K.hinge, cl(a, K.lo, K.hi)); }
    if (K.cone) { const D0 = K.d; a1.copy(D0).applyQuaternion(q); const d = cl(a1.dot(K.cone), -1, 1), an = Math.acos(d); out.copy(q); if (an > K.ang) { a2.crossVectors(a1, K.cone); if (a2.lengthSq() > 1e-8) out.premultiply(qa.setFromAxisAngle(a2.normalize(), an - K.ang)); } a1.copy(D0).applyQuaternion(out); qa.setFromUnitVectors(D0, a1); qb.copy(qa).invert().multiply(out); let t = 2 * Math.atan2(qb.x * D0.x + qb.y * D0.y + qb.z * D0.z, qb.w); if (t > Math.PI) t -= 2 * Math.PI; if (t < -Math.PI) t += 2 * Math.PI; const c = cl(t, -K.tw, K.tw); if (c !== t) out.copy(qa).multiply(qb.setFromAxisAngle(D0, c)); return out; }
    log(q, a1); a1.set(cl(a1.x, K.lo.x, K.hi.x), cl(a1.y, K.lo.y, K.hi.y), cl(a1.z, K.lo.z, K.hi.z)); return exp(a1, out);
  }
  joint(b, h) {
    const P = this.b[b.p], K = this.K[b.n]; if (K.cone && !K.d) K.d = b.dir; const rel = Q().copy(P.q).invert().multiply(b.q), tg = this.allowed(K, rel, Q()); const fix = (to, k) => { qa.copy(to).multiply(qb.copy(rel).invert()); log(qa, a3); const l = a3.length(); if (l < 1e-5) return; a3.divideScalar(l).applyQuaternion(P.q); const u = a4.copy(a3), wa = this.ang(b, u), wb = this.ang(P, u), g = l * k / (wa + wb + 1e-9); this.turn(b, u, g); this.turn(P, u, -g); };
    
    // a pose do golpe pode começar com a junta além do limite: esse excesso some aos poucos (corrigir de uma vez só virava velocidade e o corpo decolava); daí em diante o limite é firme
    const ex = 2 * Math.acos(Math.min(1, Math.abs(rel.x * tg.x + rel.y * tg.y + rel.z * tg.z + rel.w * tg.w))); b.ex = b.ex === undefined ? ex : Math.max(0, Math.min(b.ex, ex) - 1.6 * h); if (ex > b.ex) fix(tg, .75 * (ex - b.ex) / ex);
     const T = this.tone * (this.tones?.[b.n] ?? 1); if (T > .004) { const g = this.goal && this.goal[b.s]; if (g) { rel.copy(P.q).invert().multiply(b.q); fix(g, 1 - Math.pow(1 - Math.min(.95, T), h * 60)); } }
    const ra = a1.copy(b.j).applyQuaternion(b.q).clone(), rb = a2.copy(b.jp).applyQuaternion(P.q).clone(), d = a3.copy(b.x).add(ra).sub(P.x).sub(rb), l = d.length(); if (l > 1e-6) { const n = d.clone().divideScalar(l), k = l / (this.iw(b, ra, n) + this.iw(P, rb, n)); this.ap(b, ra, n, -k); this.ap(P, rb, n, k); }
  }
  contact(b, r, n, dep, dp0, mu, h) { // n aponta para fora do obstáculo
    if (dep <= 0) return; const c = dep - dp0 + Math.min(Math.max(0, dp0), 1.1 * h); if (c <= 0) return; const w = this.iw(b, r, n), k = c / w; const p1 = a4.copy(r).applyQuaternion(Q()).add(b.x); this.ap(b, r, n, k);
    const pv = a1.copy(r).applyQuaternion(qa.copy(b.q).invert()).applyQuaternion(b.qp).add(b.xp), dx = p1.sub(pv); dx.addScaledVector(n, -dx.dot(n)); const l = dx.length(); if (l > 1e-7) { const t = dx.clone().divideScalar(-l), wt = this.iw(b, r, t), kt = Math.min(l / wt, mu * k); this.ap(b, r, t, kt); }
  }
  /** afasta o corpo b de quem bateu (d = quanto entrou, lento = quanto pode sair neste passo). Freia quem vinha entrando: o resto da correção muda a posição e não vira velocidade (virava, e a perna do chute alto jogava o nocauteado para o alto) */
  part(b, at, n, d, lento) {
    const r = at.clone().sub(b.x), pv = a1.copy(r).applyQuaternion(qa.copy(b.q).invert()).applyQuaternion(b.qp).add(b.xp), go = Math.max(0, pv.sub(at).dot(n)), w = this.iw(b, r, n), k = Math.min(d, go), c = Math.min(d - k, lento); if (k > 0) this.ap(b, r, n, k / w);
    if (c > 0) { const x = b.x.clone(), q = b.q.clone(); this.ap(b, r, n, c / w); b.xp.add(x.subVectors(b.x, x)); b.qp.premultiply(q.invert().premultiply(b.q)).normalize(); }
  }
  /** goal: rotações relativas pai->filho por segmento */
  setGoal(rig) { this.goal = {}; for (const b of this.b) if (b.p >= 0) this.goal[b.s] = rig.W[this.b[b.p].s].clone().invert().multiply(rig.W[b.s]); }
  step(dt) {
    this.t += dt; if (this.sleep > .45) { this.write(); return; } const sub = 10, h = Math.min(dt, 1 / 30) / sub, B = this.b, r = V(), n = V(), pp = V();
    for (let s = 0; s < sub; s++) {
      for (const b of B) { b.xp.copy(b.x); b.qp.copy(b.q); b.v.y -= 9.81 * h; b.x.addScaledVector(b.v, h); this.rot(b, a1.copy(b.w).multiplyScalar(h)); b.qa.copy(b.q).multiply(b.A); }
      for (let i = B.length - 1; i > 0; i--) { this.joint(B[i], h); B[i].qa.copy(B[i].q).multiply(B[i].A); }
      for (const [i, j, C, D] of this.pairs) { const A = B[i], E = B[j], hA = this.rig.b.rest[SEG[C.s]].h, hE = this.rig.b.rest[SEG[D.s]].h; const w = (b, c, v, o) => o.copy(v).add(c).sub(b.L).applyQuaternion(b.q).add(b.x); const p0 = w(A, hA, C.a, V()), p1 = w(A, hA, C.b, V()), q0 = w(E, hE, D.a, V()), q1 = w(E, hE, D.b, V()); if (p0.distanceToSquared(q0) > .8) continue; const l = closest(p0, p1, q0, q1), d = (C.r + D.r) * .92 - l; if (d > 0) { const nn = cp.n.clone(), rr = cp.p.clone().sub(A.x), rq = cp.q.clone().sub(E.x), k = Math.min(d, .004) / (this.iw(A, rr, nn) + this.iw(E, rq, nn)); this.ap(A, rr, nn, k); this.ap(E, rq, nn, -k); } }
      if (this.pins && this.pk > 0) this.hold();
      if (this.ops) for (const b of B) { if (/foot|lower/.test(b.n)) continue; const c0 = this.px.caps.find(c => c.s === b.s); if (!c0) continue; const hA = this.rig.b.rest[b.n].h, p0 = V().copy(c0.a).add(hA).sub(b.L).applyQuaternion(b.q).add(b.x), p1 = V().copy(c0.b).add(hA).sub(b.L).applyQuaternion(b.q).add(b.x); for (const o of this.ops) { if (o.k === 'A' || o.k === 'F' || p0.distanceToSquared(o.A) > .6) continue; const l = closest(p0, p1, o.A, o.B), d = (c0.r + o.r) * .9 - l; if (d > 0) { const nn = cp.n.clone(); nn.y = 0; if (nn.lengthSq() < .04) continue; this.part(b, cp.p, nn.normalize(), d, 1.4 * h); } } }
      n.set(0, 1, 0); for (const b of B) for (const v of b.pts) { r.copy(v).applyQuaternion(b.q); const y = r.y + b.x.y; if (y < 0) { const y0 = pp.copy(v).applyQuaternion(b.qp).y + b.xp.y; this.contact(b, r, n, -y, Math.max(0, -y0), this.mu ?? 1, h); } }
      for (const b of B) { if (b.x.x * b.x.x + b.x.z * b.x.z < 14) continue; for (const wn of WALL) { if (b.x.dot(wn) < this.lim - .6) continue; for (const v of b.pts) { r.copy(v).applyQuaternion(b.q); const e = r.dot(wn) + b.x.x * wn.x + b.x.z * wn.z - this.lim; if (e > 0) { const e0 = pp.copy(v).applyQuaternion(b.qp).add(b.xp).dot(wn) - this.lim; this.contact(b, r, a6.copy(wn).negate().clone(), e, Math.max(0, e0), .35, h); } } } }
      const ld = Math.exp(-h * .25), ad = Math.exp(-h * (this.damp ?? 1.6)); let E = 0; for (const b of B) { b.v.subVectors(b.x, b.xp).divideScalar(h).multiplyScalar(ld); log(qa.copy(b.q).multiply(qb.copy(b.qp).invert()), b.w).divideScalar(h).multiplyScalar(ad); b.w.clampLength(0, 22); b.v.clampLength(0, 9); E = Math.max(E, b.v.lengthSq() + b.w.lengthSq() * .02); }
      // juntas amortecidas
      const jd = 1 - Math.exp(-h * (this.jd ?? 5)); for (const b of B) if (b.p >= 0) { const P = B[b.p], u = a1.subVectors(P.w, b.w); b.w.addScaledVector(u, jd * .8); P.w.addScaledVector(u, -jd * .2 * b.m / P.m); }
      this.E = E;
    }
    if (this.E < .02 && this.t > .8) this.sleep += dt; else this.sleep = 0; this.write();
  }
  write() {
    const R = this.rig, W = R.W, b = n => this.i(n); W[0].copy(b('pelvis').q); W[1].copy(W[0]).slerp(b('spine_02').q, .5); W[2].copy(b('spine_02').q); W[3].copy(b('spine_03').q); W[5].copy(b('head').q); W[4].copy(W[3]).slerp(W[5], .5); for (const s of 'lr') { W[SI['clavicle_' + s]].copy(W[3]); for (const k of ['upperarm_', 'lowerarm_', 'thigh_', 'calf_', 'foot_']) W[SI[k + s]].copy(b(k + s).q); W[SI['hand_' + s]].copy(W[SI['lowerarm_' + s]]); }
    const p = b('pelvis'); R.hip.copy(this.rig.b.rest.pelvis.h).sub(p.L).applyQuaternion(p.q).add(p.x); R.fk();
  }
  get lying() { const z = V(0, 0, 1).applyQuaternion(this.i('spine_03').q).y; return z > .3 ? 'costas' : z < -.3 ? 'brucos' : 'lado'; }
}
