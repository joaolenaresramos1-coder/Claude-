// Os dois agarrados: clinch, quedas, chão e finalizações. Um só cálculo para a dupla: primeiro os troncos encostam sem se atravessar,
// depois pernas e braços vão para o ponto de contato (lona, corpo do rival, próprio corpo). Trocas de posição são caminhos, nunca saltos.
import * as THREE from 'three'; import { SI } from './pose.js'; import { closest, cp } from './proxy.js'; import { sm } from './stand.js'; import { clamp, lerp } from '../core/rng.js'; import { STANDP } from '../sim/data.js'; import { HOLD, WAY, SUB, DROP, HUG, STANCE, KNEELUP, GETUP, BLOW, LIMP, DOWN } from './holds.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), Y = V(0, 1, 0), D = Math.PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), yawQ = a => Qn().setFromAxisAngle(Y, a), E = (x, y, z) => Qn().setFromEuler(new THREE.Euler(x * D, y * D, z * D, 'YXZ')), Rz = a => Qn().setFromAxisAngle(V(0, 0, 1), a), ex = x => Math.exp(x);
const log = q => { const w = q.w < 0 ? -1 : 1, v = V(q.x * w, q.y * w, q.z * w), s = v.length(); return s < 1e-7 ? v.set(0, 0, 0) : v.multiplyScalar(2 * Math.atan2(s, q.w * w) / s); }, exp = r => { const a = r.length(); return a < 1e-7 ? Qn() : Qn().setFromAxisAngle(r.clone().divideScalar(a), a); };
const CAP = { pel: 0, bel: 1, che: 2, hed: 3, ua: 0, la: 1, th: 2, ca: 3, ha: 4 }, capI = n => n in CAP ? CAP[n] : 4 + (n[2] === 'r' ? 5 : 0) + CAP[n.slice(0, 2)], LIM = ['hl', 'hr', 'fl', 'fr'], ROOT = { hl: 'upperarm_l', hr: 'upperarm_r', fl: 'thigh_l', fr: 'thigh_r' }, ID = { q: Qn(), t: V(), ry: 0 }, XYZ = ['x', 'y', 'z'];
/** curva por pontos sem passar do alvo; fb: chega com velocidade (queda) */
function spl(P, u, fb) {
  const n = P.length; if (n === 1 || u <= P[0][0]) return P[0][1]; if (u >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (u > P[i + 1][0]) i++; const d = j => (P[j + 1][1] - P[j][1]) / (P[j + 1][0] - P[j][0]);
  const s = j => { if (j <= 0) return 0; if (j >= n - 1) return fb ? d(n - 2) * 1.55 : 0; const a = d(j - 1), b = d(j); if (a * b <= 0) return 0; const h0 = P[j][0] - P[j - 1][0], h1 = P[j + 1][0] - P[j][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / a + w2 / b); }, h = P[i + 1][0] - P[i][0], t = (u - P[i][0]) / h, a = s(i) * h, b = s(i + 1) * h, y0 = P[i][1], y1 = P[i + 1][1]; return y0 + t * (a + t * (3 * (y1 - y0) - 2 * a - b + t * (a + b - 2 * (y1 - y0))));
}
const spv = (P, us, u, fb) => P.length === 1 ? P[0].clone() : V(...XYZ.map(c => spl(P.map((p, j) => [us[j], p[c]]), u, fb)));
/** peso de cada chave no ponto u */
const hat = (K, u, j) => K.length === 1 ? 1 : j && u < K[j].u ? clamp((u - K[j - 1].u) / (K[j].u - K[j - 1].u)) : j < K.length - 1 && u > K[j].u ? clamp((K[j + 1].u - u) / (K[j + 1].u - K[j].u)) : 1;
/** chave de um caminho: posição pronta (tp: quem faz o papel A) e o que muda nela */
const key = (u, P, tp, o = {}) => ({ u, M: o.M, g: (i, a, b, p) => { const R = i === tp ? 'A' : 'B', q = P[R](a, b, p), x = o[R]; return x ? { ...q, ...(typeof x === 'function' ? x(a, b, p) : x) } : q; } });
/** o que cada lutador guarda de um quadro para o outro */
class Side {
  constructor(v) { this.v = v; this.r = v.rig; this.k = v.k; this.o = {}; this.w = {}; this.y = {}; this.d = {}; this.g = { l: 0, r: 0 }; this.ft = { s: {}, k: {} }; this.hd = {}; this.hq = {}; this.fo = {}; this.xo = { hl: V(), hr: V(), el: V(), er: V(), fl: V(), fr: V(), kl: V(), kr: V() }; this.ov = {}; this.pc = v.px.caps.map(() => ({ A: V(), B: V(), q: Qn() })); this.iF = v.rig.fix.map(q => q.clone().invert()); this.pq = Qn(); this.nr = v.k * .066; this.sh = V(); }
}
export class Duo {
  constructor(a, b) { this.v = [a, b]; this.s = [new Side(a), new Side(b)]; this.on = false; this.t = Math.random() * 20; this.yaw = 0; this.Q = Qn(); this.iQ = Qn(); this.O = V(); this.sq = null; this.cur = null; this.om = 9; this.km = (a.k + b.k) / 2; this.age = 0; this.sp = 0; }
  toP(p) { return p.clone().sub(this.O).applyQuaternion(this.iQ); }
  toW(p) { return p.clone().applyQuaternion(this.Q).add(this.O); }
  // ---------- entra, sai e troca de referencial ----------
  /** lê a pose que o corpo tem agora */
  read(S) { const r = S.r, y = S.y; y.hip = this.toP(r.hip); S.pq = this.iQ.clone().multiply(r.W[0]); const eu = (a, b) => { const e = new THREE.Euler().setFromQuaternion(a.clone().invert().multiply(b), 'YXZ'); return V(e.x / D, e.y / D, e.z / D); }; y.sp = eu(r.W[0], r.W[3]); y.nk = eu(r.W[3], r.W[5]); for (const n of LIM) { const i = SI[ROOT[n]]; y[n] = this.toP(r.P[i + 2]); y[(n[0] === 'h' ? 'e' : 'k') + n[1]] = this.toP(r.P[i + 1]); } S.d = {}; for (const n in y) S.d[n] = V(); S.dq = V(); S.o = {}; S.w = {}; S.g.l = S.g.r = 0; S.ft = { s: {}, k: {} }; S.hd = {}; S.hq = {}; S.fo = {}; S.ov = {}; for (const n in S.xo) S.xo[n].set(0, 0, 0); S.sh.set(0, 0, 0); this.keep(S); }
  /** guarda onde ficaram braços e pernas, para o rival se segurar neles */
  keep(S) { S.v.px.up(S.r); this.keepC(S, 4); }
  keepC(S, n = 0) { S.v.px.caps.forEach((c, i) => { if (i < n) return; const p = S.pc[i]; p.A.copy(c.A).sub(this.O).applyQuaternion(this.iQ); p.B.copy(c.B).sub(this.O).applyQuaternion(this.iQ); p.q.copy(this.iQ).multiply(S.r.W[c.s]).multiply(S.iF[c.s]); }); }
  setF(x, z, yaw) { this.yaw = yaw; this.Q = yawQ(yaw); this.iQ = this.Q.clone().invert(); this.O.set(x, 0, z); }
  /** muda o referencial sem mexer em ninguém */
  rebase(x, z, yaw) { const Q0 = this.Q.clone(), O0 = this.O.clone(); this.setF(x, z, yaw); const R = this.iQ.clone().multiply(Q0), t = O0.sub(this.O).applyQuaternion(this.iQ); for (const S of this.s) { for (const n in S.y) if (n !== 'sp' && n !== 'nk') { S.y[n].applyQuaternion(R).add(t); S.d[n]?.applyQuaternion(R); } S.pq.premultiply(R); S.dq?.applyQuaternion(R); S.sh.applyQuaternion(R); for (const n in S.xo) S.xo[n].applyQuaternion(R); for (const n in S.hq) S.hq[n].premultiply(R); for (const p of S.pc) { p.A.applyQuaternion(R).add(t); p.B.applyQuaternion(R).add(t); p.q.premultiply(R); } } this.cut = 1; }
  reset() { this.on = false; this.sq = null; this.cur = null; this.low = false; for (const v of this.v) { if (v.dz) v.mode = 'cl'; v.dz = 0; } }
  // ---------- molas de troca: a pose nova parte de onde o corpo estava ----------
  glue(S, n, T, dt) { const e = ex(-this.om * dt), l = S.y[n], an = n === 'sp' || n === 'nk'; let o = S.o[n], w = S.w[n]; if (!o) { o = S.o[n] = V(); w = S.w[n] = V(); } if (this.cut && l) { o.subVectors(l, T); w.copy(S.d[n] || V()).multiplyScalar(.6).clampLength(0, an ? 400 : 4); } const b = w.clone().addScaledVector(o, this.om).multiplyScalar(dt); o.add(b).multiplyScalar(e); w.addScaledVector(b, -this.om).multiplyScalar(e); const y = T.clone().add(o); if (l && dt > 0) (S.d[n] ||= V()).subVectors(y, l).divideScalar(dt); S.y[n] = y; return y.clone(); }
  glueQ(S, T, dt) { const e = ex(-this.om * dt); let o = S.o.pel, w = S.w.pel; if (!o) { o = S.o.pel = V(); w = S.w.pel = V(); } if (this.cut) { o.copy(log(S.pq.clone().multiply(T.clone().invert()))); w.copy(S.dq || V()).multiplyScalar(.6).clampLength(0, 8); } const b = w.clone().addScaledVector(o, this.om).multiplyScalar(dt); o.add(b).multiplyScalar(e); w.addScaledVector(b, -this.om).multiplyScalar(e); const y = exp(o).multiply(T); if (dt > 0) S.dq = log(y.clone().multiply(S.pq.clone().invert())).divideScalar(dt); S.pq.copy(y); return y; }
  // ---------- roteiro: que posição, que caminho, em que ponto dele ----------
  want(F) { return F.mode === 'grap' || (this.on && this.low && F.mode === 'stand' && F.downI < 0); }
  /** no clinch de frente ninguém manda: quem tenta algo assume o papel A */
  etop(F) { return F.pos !== 'clinch' ? F.top : F.tr ? F.tr.by : F.sub ? F.sub.by : this.cur?.pos === 'clinch' ? this.cur.top : F.top; }
  frame(F, tp) { const A = F.f[tp], B = F.f[1 - tp]; return { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, yaw: Math.atan2(B.x - A.x, B.z - A.z) }; }
  /** caminho entre duas posições: direto, com pontos no meio, ou o inverso de outro caminho */
  way(from, to, t0, t1) {
    if (t0 !== t1) return this.roll(from, to, t0, t1); const w = WAY[from + '>' + to], r = WAY[to + '>' + from], X = w || r, H0 = HOLD[from], H1 = HOLD[to] || H0, K = [key(0, H0, t0)], M = X?.M && w ? this.mkM(X.M) : null;
    for (const q of (X?.k || []).map(q => w ? q : { ...q, u: 1 - q.u, of: 1 - (q.of || 0) }).sort((a, b) => a.u - b.u)) K.push(key(q.u, q.of ? H1 : H0, t0, { A: q.A, B: q.B, M: q.of ? M : null })); if (HOLD[to]) K.push(key(1, H1, t0, { M })); return { K, d: X?.d || .5, M };
  }
  mkM(m) { const km = this.km; return { q: yawQ((m.ry || 0) * D), t: V((m.x || 0) * km, 0, (m.z || 0) * km), ry: m.ry || 0 }; }
  /** rolar juntos (raspagem e upa): a dupla abraçada gira em volta do próprio eixo e quem estava embaixo sai por cima */
  roll(from, to, t0, t1) {
    const km = this.km, h = .255 * km, out = d => { const w = this.toW(V(-d * .45 * km, 0, 0)); return Math.hypot(w.x, w.z); }, dir = out(1) < out(-1) ? 1 : -1, M = th => { const q = Rz(dir * th * D), t = V(0, h, 0).sub(V(0, h, 0).applyQuaternion(q)); t.x -= dir * .45 * km * th / 180; return { q, t, ry: 0 }; }, W = WAY[from + '>' + to + '*'] || {}, me = { q: Qn(), t: V(-dir * .45 * km, 0, 0), ry: 0 };
    return { K: [key(0, HOLD[from], t0), key(.26, HUG, t0, { A: W.A, B: W.B }), key(.42, HUG, t0, { M: M(50), A: W.A, B: W.B }), key(.58, HUG, t0, { M: M(128) }), key(.74, HUG, t0, { M: M(180) }), key(1, HOLD[to], t1, { M: me })], d: .95, M: me, mv: .5, tw: .26 };
  }
  /** queda: escolhe onde o corpo cai (dentro da grade) e monta o caminho até a posição */
  fall(F) {
    const D0 = F.drop, by = D0.by, X = DROP[D0.kind] || DROP.double, km = this.km, a = this.s[by].r.hip, B = this.s[1 - by].r, b = B.hip, dx = b.x - a.x, dz = b.z - a.z, off = (X.off || 0) * km; let yw = (Math.hypot(dx, dz) > .08 ? Math.atan2(dx, dz) : F.f[by].yaw) + (X.ry || 0) * D, best = null;
    if (D0.kind === 'follow') { const hd = B.P[5], h = Math.atan2(hd.x - b.x, hd.z - b.z); yw += clamp(wrap(h - yw), -1.1, 1.1) * .75; } for (let q = 0; q < 13; q++) for (const sg of q ? [1, -1] : [1]) for (const pull of [0, .2, .4]) { const y = yw + sg * q * 15 * D, z = V(Math.sin(y), 0, Math.cos(y)), L = V(b.x, 0, b.z).addScaledVector(z, off), l = L.length(); if (l > .5) L.multiplyScalar(1 - pull * Math.min(1, l / 3) / l); const over = Math.max(0, L.clone().addScaledVector(z, km).length() - 4.25) + Math.max(0, L.clone().addScaledVector(z, -.95 * km).length() - 4.3), c = over * 12 + q * .10 + pull * 1.2; if (!best || c < best.c) best = { c, L, y }; }
    F.G = { x: best.L.x, z: best.L.z, yaw: best.y }; const to = HOLD[F.pos], K = X.k.map(q => key(q.u, to, by, { A: q.A, B: q.B })); for (const q of X.end?.[F.pos] || []) K.push(key(q.u, to, by, { A: q.A, B: q.B })); K.push(key(1, to, by)); return { K, hard: X.land, mv: .5, v: 'drop' };
  }
  /** separar do chão: os dois ficam de pé olhando um para o outro */
  out(F) {
    const c = this.cur || { pos: 'guard', top: 0 }, t0 = c.top, h = this.s.map(S => this.toP(S.r.hip)), yc = this.s.map(S => { const f = V(0, 0, 1).applyQuaternion(S.pq), u = V(0, 1, 0).applyQuaternion(S.pq); return Math.atan2(f.x - u.x * f.y, f.z - u.z * f.y); });
    const mk = w => [0, 1].map(i => { const s = F.f[i], e = this.toP(V(s.x, 0, s.z)), y = yc[i] + wrap(s.yaw - this.yaw - yc[i]) * Math.min(1, w * 1.35); return { q: yawQ(y), t: V(lerp(h[i].x, e.x, w), 0, lerp(h[i].z, e.z, w)), ry: y / D }; }), k2 = (u, P, w) => ({ u, Mi: mk(w), g: (i, a, b) => P[i === t0 ? 0 : 1](a, b) }); return { K: [key(0, HOLD[c.pos] || HOLD.guard, t0), k2(.36, [KNEELUP, GETUP[0]], .28), k2(.68, [STANCE.low, GETUP[1]], .66), k2(1, [STANCE.up, STANCE.up], 1)], d: .95, v: 'out', p: 0, mv: .5, id: F };
  }
  plan(F, dt) {
    const pos = F.pos, top = this.etop(F); let s = this.sq, c = this.cur; const start = q => { this.sq = s = q; this.cut = 1; };
    if (F.mode !== 'grap') { if (!s || s.v !== 'out') start(this.out(F)); s.p += dt / s.d; if (s.p >= 1) return null; }
    else if (F.drop) { if (!s || s.id !== F.drop) { const G = this.fall(F); this.rebase(F.G.x, F.G.z, F.G.yaw); start({ ...G, id: F.drop }); } s.p = clamp(F.drop.t / F.drop.dur); this.cur = { pos, top }; }
    else if (F.tr) { if (!s || s.id !== F.tr) { const o = F.tr.o, t1 = o[2] ? F.tr.by : top; start({ ...this.way(pos, o[1] === 'stand' && F.tr.by !== top ? 'stand*' : o[1], top, t1), id: F.tr, v: 'try', to: o[1], t1, p: 0 }); } const w = clamp(F.tr.t / F.tr.dur), lim = s.tw || .40; s.p = lim * (.55 * sm(0, .4, w) + .45 * sm(.4, 1, w)) + .035 * Math.sin(F.tr.t * 9.5) * sm(0, .3, w) * (1 - sm(.8, 1, w)); this.cur = { pos, top }; }
    else if (!c || c.pos !== pos || c.top !== top) { if (s && s.v === 'try' && s.to === pos && s.t1 === top) s.v = 'go'; else if (c && HOLD[c.pos]) start({ ...this.way(c.pos, pos, c.top, top), v: 'go', p: 0 }); else { this.sq = s = null; this.cut = 1; } this.cur = { pos, top }; this.age = 0; }
    else if (s && s.v === 'drop') { this.sq = s = null; this.cut = 1; } else if (s && s.v === 'try') s.v = 'back';
    if (s && s.v === 'go') { s.p += dt / s.d; if (s.p >= 1) { const M = s.M; this.sq = s = null; if (M && F.G) { const o = this.toW(M.t); F.G = { x: o.x, z: o.z, yaw: this.yaw + M.ry * D }; this.rebase(o.x, o.z, F.G.yaw); } this.cut = 1; } } else if (s && s.v === 'back') { s.p -= dt / .8; if (s.p <= 0) { this.sq = s = null; this.cut = 1; } }
    const st = F.mode === 'grap' && STANDP.includes(pos) && !F.drop, H = HOLD[pos], o = { p: 0, tp: top, st }; if (!s) { if (F.sub || (this.sp > 0 && this.sid)) return this.subm(F, H, o, dt); return { K: [key(0, H, top, F.res && F.res.w === top && /KO/.test(F.res.method) ? { B: LIMP } : {})], u: 0, snug: H.snug, mv: H.snug.mv, ...o }; } this.sp = 0; this.sid = null;
    let K = s.K; const u = s.p, hd = s.hard, j = hd ? K.findIndex(q => q.u >= hd) : -1, fb = !!hd && u <= hd; if (hd) K = fb ? K.slice(0, j + 1) : K.slice(j); return { K, u, fb, mv: s.mv ?? (st ? .5 : 1), snug: {}, ...o };
  }
  /** finalização: entra na pegada e vai apertando */
  subm(F, H, o, dt) {
    const s = F.sub, tp = o.tp; if (s) { this.sid = SUB[s.id + '_' + F.pos] ? s.id + '_' + F.pos : s.id; this.sp = Math.min(1, this.sp + dt / .9); this.tg = lerp(this.tg ?? .4, clamp(s.p / 100), 1 - ex(-dt * 5)); } else { this.sp -= dt / .5; if (this.sp <= 0) { this.sp = 0; this.sid = null; this.cut = 1; } } const X = SUB[this.sid]; if (!X) return { K: [key(0, H, tp)], u: 0, snug: H.snug, mv: H.snug.mv, ...o };
    const K = [key(0, H, tp)]; for (const q of X.k || []) K.push(key(q.u, H, tp, { A: q.A, B: q.B })); K.push(key(1, H, tp, { A: X.A, B: X.B })); return { K, u: this.sp, snug: X.snug || { ...H.snug, d: null }, mv: X.snug?.mv ?? H.snug.mv, ...o, p: this.tg ?? .4 };
  }
  // ---------- quadro ----------
  step(F, dt) {
    if (!this.want(F)) { if (this.on) this.reset(); return false; } const s = this.s, st = F.mode === 'grap' && STANDP.includes(F.pos) && !F.drop, tp = this.etop(F); if (!this.on) { const f = this.frame(F, tp); this.setF(f.x, f.z, f.yaw); for (const S of s) { this.read(S); S.v.rag = S.v.up = S.v.snap = null; S.v.out = false; } this.on = true; this.cut = 1; this.sq = this.cur = null; this.sp = 0; this.age = 0; } else for (const S of s) this.keep(S);
    if (st) { const f = this.frame(F, tp); if (Math.abs(wrap(f.yaw - this.yaw)) > .5 || Math.hypot(f.x - this.O.x, f.z - this.O.z) > .2) this.rebase(f.x, f.z, f.yaw); else this.setF(f.x, f.z, f.yaw); } else if (F.mode === 'grap' && !F.drop && !F.G) { const f = this.frame(F, tp); F.G = f; this.rebase(f.x, f.z, f.yaw); }
    this.t += dt; this.age += dt; const ph = this.plan(F, dt); if (!ph) { this.reset(); return false; } const a = Math.sin(this.t * 1.3), b = Math.sin(this.t * 2.1 + 1); this.low = !ph.st;
    const R = s.map((S, i) => { const K = ph.K.map(q => ({ ...q.g(i, a, b, ph.p), u: q.u, M: q.Mi?.[i] || q.M || ID })); return { S, i, K, o: null, T: this.trunk(S, K, ph.u, ph.fb), X: this.blow(S, F, i, dt) }; }); R[0].o = R[1]; R[1].o = R[0];
    for (const q of R) { const { S, T } = q; T.hip = this.glue(S, 'hip', T.hip, dt); T.q = this.glueQ(S, T.q, dt); T.sp = this.glue(S, 'sp', T.sp, dt); T.nk = this.glue(S, 'nk', T.nk, dt); this.over(q); this.put(S, T); }
    this.press(R, ph, dt); for (const q of R) this.gaze(q, q.o); this.heads(R);
    for (const S of s) S.v.px.up(S.r); for (const q of R) this.legs(q, q.o, ph, dt); for (const S of s) { S.v.px.up(S.r); this.keepC(S, 4); } for (const q of R) this.arms(q, q.o, ph, dt, F); this.cut = 0;
    for (const S of s) { S.v.px.floor(S.r, { skip: 'alar' }); S.v.mode = ph.st ? 'cl' : 'gr'; S.v.dz = 1; S.v.feet = null; } if (!ph.st && F.mode === 'grap') this.place(F); return true;
  }
  /** no chão, as posições do motor seguem os quadris */
  place(F) { for (const S of this.s) { const s = S.v.s; s.x = S.r.hip.x; s.z = S.r.hip.z; } const [a, b] = F.f; if (Math.hypot(b.x - a.x, b.z - a.z) > .05) { a.yaw = Math.atan2(b.x - a.x, b.z - a.z); b.yaw = a.yaw + Math.PI; } }
  /** quadril e coluna no ponto u do caminho */
  trunk(S, K, u, fb) {
    const N = K.length, km = this.km, k = S.k, us = K.map(q => q.u), H = K.map(q => V(q.hip[0] * km, q.hip[1] * k, q.hip[2] * km).applyQuaternion(q.M.q).add(q.M.t)), Q = K.map(q => { const c = E(...q.pel); if (q.tl) c.premultiply(Rz((q.tl[1] || 0) * D)).premultiply(Qn().setFromAxisAngle(V(1, 0, 0), q.tl[0] * D)); return c.premultiply(q.M.q); }), num = f => N === 1 ? f(K[0]) : spl(K.map(q => [q.u, f(q)]), u, fb), v3 = f => V(num(q => f(q)[0]), num(q => f(q)[1]), num(q => f(q)[2])), n0 = [0, 0, 0];
    let q = Q[0]; if (N > 1) { const m = N >> 1, ref = Q[m].clone().invert(), r = Q.map(c => log(c.clone().multiply(ref))); q = exp(spv(r, us, u, fb)).multiply(Q[m]); } return { hip: spv(H, us, u, fb), q, sp: v3(n => n.sp || n0), nk: v3(n => n.nk || n0), lie: num(n => n.lie || 0), lk: num(n => n.lk ?? .6) };
  }
  /** golpes e pancadas somados à pose */
  over(q) { const { S, T } = q, o = S.ov, rs = S.v.rs; T.sp.x += (o.sx || 0) + rs.t.x / D * .8; T.sp.y += (o.sy || 0) + rs.t.y / D * .8; T.sp.z += (o.sz || 0) + rs.t.z / D * .8; T.nk.x += (o.nx || 0) + rs.h.x / D * .75; T.nk.y += (o.ny || 0) + rs.h.y / D * .75; T.nk.z += rs.h.z / D * .75; const f = V(o.hx || 0, o.hy || 0, o.hz || 0).multiplyScalar(S.k), h = V(0, 0, 1).applyQuaternion(T.q); T.hip.add(f.applyQuaternion(yawQ(Math.atan2(h.x, h.z)))); T.hip.y -= rs.d * .5; if (o.pp) T.q.multiply(E(o.pp, 0, 0)); }
  /** monta quadril, coluna e cabeça; braços e pernas acompanham até serem resolvidos */
  put(S, T) {
    const r = S.r, W = r.W; r.hip.copy(this.toW(T.hip)).add(S.sh.clone().applyQuaternion(this.Q)); W[0].copy(this.Q).multiply(T.q); const st = E(T.sp.x / 3, T.sp.y / 3, T.sp.z / 3); W[1].copy(W[0]).multiply(st); W[2].copy(W[1]).multiply(st); W[3].copy(W[2]).multiply(st); const nq = E(T.nk.x / 2, T.nk.y / 2, T.nk.z / 2); W[4].copy(W[3]).multiply(nq); W[5].copy(W[4]).multiply(nq);
    for (const q of 'lr') { const i = SI['clavicle_' + q]; W[i].copy(W[3]).multiply(r.fix[i]); for (const n of ['upperarm_', 'lowerarm_', 'hand_', 'thigh_', 'calf_', 'foot_']) { const j = SI[n + q]; W[j].copy(/thigh|calf|foot/.test(n) ? W[0] : W[3]).multiply(r.fix[j]); } } r.fk(); S.v.px.floor(r, { lie: clamp(T.lie), skip: 'alarlllr' });
  }
  /** troncos: empurra para fora o que entrou e fecha o vão quando a posição pede peito com peito */
  press(R, ph, dt) {
    const sg = ph.snug || {}, A = R[ph.tp], B = R[1 - ph.tp], mv = ph.mv ?? 1, tol = sg.tol ?? .03, ca = A.S.v.px.up(A.S.r), cb = B.S.v.px.up(B.S.r), n = V(), mvA = V(), mvB = V(), sh = (C, d, m) => { if (d.lengthSq() < 1e-10) return; for (const c of C) { c.A.add(d); c.B.add(d); } m.add(d); }, pair = f => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const h = (i === 3) + (j === 3); if (h && !(sg.hd && h === 1)) continue; f(ca[i], cb[j]); } };
    let had = 0; for (let it = 0; it < 6; it++) { let dm = .0015; pair((c, d) => { const p = c.r + d.r - Math.max(tol, .008) - closest(c.A, c.B, d.A, d.B); if (p > dm) { dm = p; n.copy(cp.n); } }); if (dm <= .0015) break; had = 1; const e = n.clone(); if (mv === 1 && e.y < 0) { e.y = 0; if (e.lengthSq() < .01) e.set(0, 1, 0); e.normalize(); } sh(ca, e.clone().multiplyScalar(dm * 1.02 * mv), mvA); sh(cb, e.multiplyScalar(-dm * 1.02 * (1 - mv)), mvB); }
    if (!had && sg.d) { let g = 9; pair((c, d) => { g = Math.min(g, closest(c.A, c.B, d.A, d.B) - c.r - d.r + tol); }); const dl = V(...sg.d), mx = (sg.max ?? .10) * this.km; g = Math.min(g, mx - (mv > .3 ? A.S.sh.dot(dl) / mv : -B.S.sh.dot(dl) / (1 - mv))); if (g > .004) { const e = dl.applyQuaternion(this.Q).multiplyScalar(Math.min(g * .8, .55 * dt * sm(0, .5, this.age))); if (mv) sh(ca, e.clone().multiplyScalar(mv), mvA); if (mv < 1) sh(cb, e.clone().multiplyScalar(-(1 - mv)), mvB); } }
    for (const [q, m] of [[A, mvA], [B, mvB]]) { if (m.lengthSq() > 0) { q.S.r.hip.add(m); q.S.r.fk(); } q.S.sh.add(m.applyQuaternion(this.iQ)).clampLength(0, .17); if (sg.d) { const e = V(...sg.d), a = q.S.sh.dot(e), l = q.S.sh.clone().addScaledVector(e, -a).multiplyScalar(ex(-dt * 2)); q.S.sh.copy(e.multiplyScalar(a).add(l)); } else q.S.sh.multiplyScalar(ex(-dt * 4)); }
  }
  /** olhar no rosto do rival, sem quebrar o pescoço */
  gaze(q, o) { const w = clamp(q.T.lk); if (w <= .01) return; const r = q.S.r, O = o.S.r, h = r.W[5], f = V(0, -.06, 1).normalize().applyQuaternion(h), t = O.P[5].clone().add(V(0, .12, .02).applyQuaternion(O.W[5])).sub(r.P[5].clone().add(V(0, .12, 0).applyQuaternion(h))).normalize(), d = Qn().setFromUnitVectors(f, t), a = 2 * Math.acos(Math.min(1, Math.abs(d.w))), g = Math.min(1, .85 / Math.max(.01, a)) * w; r.spin(4, Qn().slerp(d, g * .4)); const f2 = V(0, -.06, 1).normalize().applyQuaternion(r.W[5]); r.spin(5, Qn().slerp(Qn().setFromUnitVectors(f2, t), Math.min(1, .5 / Math.max(.01, f2.angleTo(t))) * w)); }
  /** cabeças: desviam girando o pescoço */
  heads(R) { for (let it = 0; it < 3; it++) { let any = 0; for (const q of R) { const o = q.o, r = q.S.r, C = q.S.v.px.caps, H = C[3], up = c => { c.A.copy(c.a).applyQuaternion(r.W[c.s]).add(r.P[c.s]); c.B.copy(c.b).applyQuaternion(r.W[c.s]).add(r.P[c.s]); }; up(H); let dm = .004; const n = V(); for (let j = 0; j < 4; j++) { const d = o.S.v.px.caps[j], p = H.r + d.r - .012 - closest(H.A, H.B, d.A, d.B); if (p > dm) { dm = p; n.copy(cp.n); } } if (dm <= .004) continue; any = 1; const u = H.A.clone().lerp(H.B, .5).sub(r.P[4]), ax = u.clone().cross(n), l = ax.length(); if (l < 1e-4) continue; r.spin(4, Qn().setFromAxisAngle(ax.divideScalar(l), Math.min(.35, dm * .6 / Math.max(.08, u.length())))); up(H); } if (!any) break; } }
  // ---------- contato: superfície do corpo ----------
  /** ponto da pele: c nome da parte, u posição ao longo dela, d rumo no referencial da parte. Devolve ponto e normal no referencial da dupla */
  skin(S, c, u, d) {
    if (c === 'nec') { const r = S.r, W = r.W[4], n = V(...d).normalize().applyQuaternion(W), a = r.P[4].clone().lerp(r.P[5], u); return { p: this.toP(a.addScaledVector(n, S.nr)), n: n.applyQuaternion(this.iQ), q: this.iQ.clone().multiply(W) }; }
    const i = capI(c), C = S.v.px.caps[i], pc = S.pc[i], trunk = i < 4, A = trunk ? this.toP(C.A) : pc.A, B = trunk ? this.toP(C.B) : pc.B, q = trunk ? this.iQ.clone().multiply(S.r.W[C.s]) : pc.q, n = V(...d).normalize().applyQuaternion(q); return { p: A.clone().lerp(B, u).addScaledVector(n, C.r), n, q };
  }
  // ---------- apoio na lona: fica plantado e só anda (com passo) quando a base saiu do lugar ----------
  plant(B, s, mates, h, y, sh, he, dt, from) {
    let f = B[s]; if (!f) { const a = from ? this.toW(from).setY(0) : h.clone(); if (a.distanceTo(h) > .9) a.copy(h); f = B[s] = { p: a, y, sh, he, st: 0, a: a.clone(), b: a.clone(), ya: y, sa: sh, yb: y, sb: sh, up: 0, e: 0 }; }
    const o = s === 'l' ? 'r' : 'l', ds = this.sq ? .17 : .21; let bz = 0, me = 0; for (const m of mates) if (m[o]) { if (m[o].st > 0) bz = 1; else me = Math.max(me, m[o].e); } f.he += (he - f.he) * (1 - ex(-dt * 8)); f.e = f.p.distanceTo(h) + (Math.abs(wrap(y - f.y)) + Math.abs(wrap(sh - f.sh))) * .08; if (f.st > 0) { f.st += dt / ds; if (f.st < .8) { f.b.lerp(h, .5); f.yb = y; f.sb = sh; } if (f.st >= 1) { f.st = 0; f.p.copy(f.b); f.y = f.yb; f.sh = f.sb; f.up = 0; } else { const w = sm(0, 1, f.st); f.p.lerpVectors(f.a, f.b, w); f.y = f.ya + wrap(f.yb - f.ya) * w; f.sh = f.sa + wrap(f.sb - f.sa) * w; f.up = Math.sin(Math.PI * f.st) * clamp(.018 + f.a.distanceTo(f.b) * .10, .02, .07); } } else if (f.e > .065 && (!bz || f.e > .24) && f.e >= me * .8) { f.st = .001; f.a.copy(f.p); f.b.copy(f.p); f.ya = f.y; f.sa = f.sh; f.yb = y; f.sb = sh; } return f;
  }
  // ---------- pernas ----------
  legs(q, o, ph, dt) {
    const { S, K, X } = q, r = S.r, N = K.length, u = ph.u, us = K.map(k => k.u), pq = this.iQ.clone().multiply(r.W[0]), kind = p => p.t === 'p' ? 's' : p.t; S.v.tt ||= {}; for (const n of LIM) { let t = 0; K.forEach((k, j) => { t += hat(K, u, j) * (k[n].tt || 0); }); S.v.tt[(n[0] === 'h' ? 'a' : 'l') + n[1]] = t; } for (const s of 'lr') {
      const n = 'f' + s, i = SI['thigh_' + s], H = this.toP(r.P[i]), L1 = r.off[i + 1].length(), L2 = r.off[i + 2].length(), G = {}; for (const kd of ['s', 'k']) { let W = 0, x = 0, z = 0, a = 0, c = 0, a2 = 0, c2 = 0, he = 0; K.forEach((k, j) => { const p = k[n], w = hat(K, u, j); if (kind(p) !== kd || w <= 0) return; const h = this.home(S, s, k, p, H, L1), y = (p.a[kd === 's' ? 2 : 0] + k.M.ry) * D, y2 = kd === 'k' ? (p.a[1] + k.M.ry) * D : y; W += w; x += h.x * w; z += h.z * w; a += Math.sin(y) * w; c += Math.cos(y) * w; a2 += Math.sin(y2) * w; c2 += Math.cos(y2) * w; he += (kd === 's' ? p.a[3] || 0 : 0) * w; }); if (W > 0) G[kd] = this.plant(S.ft[kd], s, [S.ft.s, S.ft.k], this.toW(V(x / W, 0, z / W)), Math.atan2(a, c) + this.yaw, Math.atan2(a2, c2) + this.yaw, he / W, dt, S.y[(kd === 'k' ? 'k' : 'f') + s]); else delete S.ft[kd][s]; }
      const L = K.map((k, j) => this.leg(q, o, s, k, H, L1, L2, pq, hat(K, u, j) > 0 ? G[kind(k[n])] : null)); const an = this.glue(S, n, spv(L.map(e => e.a), us, u, ph.fb), dt), kn = this.glue(S, 'k' + s, spv(L.map(e => e.kn), us, u, ph.fb), dt); if (X && X.leg === s) { const w = X.legs(an.clone(), kn.clone(), H, pq, L1, L2); S.xo[n].subVectors(w.a, an); S.xo['k' + s].subVectors(w.kn, kn); } else { const e = ex(-dt * 13); S.xo[n].multiplyScalar(e); S.xo['k' + s].multiplyScalar(e); } an.add(S.xo[n]); kn.add(S.xo['k' + s]);
      r.limb(i, this.toW(an), this.toW(kn)); let j = 0; while (j < N - 2 && u > K[j + 1].u) j++; const j1 = Math.min(N - 1, j + 1), w = N === 1 ? 0 : sm(K[j].u, K[j1].u, u), fo = e => e.fq ? this.Q.clone().multiply(e.fq).multiply(r.fix[i + 2]) : r.W[i + 1].clone().multiply(E(e.fx || 0, 0, 0)), fq = fo(L[j]).slerp(fo(L[j1]), w), P = S.fo[s], ty = K[w < .5 ? j : j1][n].t; if (!P) S.fo[s] = { q: r.W[i + 2].clone(), w: 1, ty }; else { if (this.cut || P.ty !== ty) { P.w = 1; P.ty = ty; } P.w = Math.max(0, P.w - dt * 3.2); if (P.w > 0) fq.slerp(P.q, sm(0, 1, P.w) * .92); P.q.copy(fq); } r.W[i + 2].copy(fq);
    } r.fk();
  }
  /** onde o pé ou o joelho gostaria de estar */
  home(S, s, k, p, H, L1) { const M = k.M, km = this.km, a = p.a; if (p.t === 'k') { const l = this.reach(S, s, H, L1).l, z = (a[0] + M.ry) * D; return V(H.x + Math.sin(z) * l, 0, H.z + Math.cos(z) * l); } return V(k.hip[0] * km + a[0] * S.k, 0, k.hip[2] * km + a[1] * S.k).applyQuaternion(M.q).add(M.t); }
  reach(S, s, H, L1) { const y = Math.max(S.v.px.caps[s === 'l' ? 7 : 12].r * .95, H.y - L1 * .998), dy = H.y - y; return { y, l: Math.sqrt(Math.max(0, L1 * L1 - dy * dy)) }; }
  leg(q, o, s, k, H, L1, L2, pq, f) {
    const { S } = q, r = S.r, g = s === 'l' ? 1 : -1, p = k['f' + s], a = p.a, M = k.M, Kk = S.k, km = this.km, kd = (d, b) => V(d[0] * g, d[1], d[2]).normalize().multiplyScalar(L1).applyQuaternion(pq).add(b || H);
    if (p.t === 'k') { const { y, l } = this.reach(S, s, H, L1), c = f ? this.toP(f.p) : this.home(S, s, k, p, H, L1), sh = f ? f.sh - this.yaw : (a[1] + M.ry) * D, d = V(c.x - H.x, 0, c.z - H.z), dl = d.length(); if (dl > .03) d.multiplyScalar(l / dl); else d.set(Math.sin((a[0] + M.ry) * D) * l, 0, Math.cos((a[0] + M.ry) * D) * l); const up = f ? f.up : 0, kn = V(H.x + d.x, y + up, H.z + d.z), sy = clamp(((a[2] ? .150 : .080) * Kk + up * .5 - kn.y) / L2, -.7, .7), cy = Math.sqrt(1 - sy * sy); return { a: V(kn.x + Math.sin(sh) * L2 * cy, kn.y + sy * L2, kn.z + Math.cos(sh) * L2 * cy), kn, fx: a[2] ? -4 : 74 }; }
    if (p.t === 's' || p.t === 'p') { const c = f ? this.toP(f.p) : this.home(S, s, k, p, H, L1), y = f ? f.y - this.yaw : (a[2] + M.ry) * D, he = (f ? f.he : a[3] || 0) + (f && f.st > 0 ? Math.sin(Math.PI * f.st) * 14 : 0), an = V(c.x, r.ankle + (f ? f.up : 0) + Math.sin(he * D) * .13 * Kk, c.z), dr = V(Math.sin(y), 0, Math.cos(y)), kn = p.kd ? kd(p.kd) : p.t === 'p' ? H.clone().lerp(an, .5).add(dr.multiplyScalar(.5).setY(1).multiplyScalar(L1)) : H.clone().addScaledVector(dr, L1).add(V(g * .12, 0, 0).applyQuaternion(pq)); return { a: an, kn, fq: yawQ(y).multiply(E(he, 0, 0)) }; }
    if (p.t === 'w') return { a: V(a[0] * km, a[1] * km, a[2] * km).applyQuaternion(M.q).add(M.t), kn: kd(p.kd || [.3, .8, .6]), fx: p.fx || 0 };
    if (p.t === 'j') { const kn = kd(p.kd); return { a: V(p.sd[0] * g, p.sd[1], p.sd[2]).normalize().multiplyScalar(L2 * .995).applyQuaternion(pq).add(kn), kn, fx: p.fx ?? 18 }; }
    const c = this.skin(p.t === 'm' ? S : o.S, p.c, p.u, p.d); return { a: c.p.addScaledVector(c.n, .040 * Kk + (p.th || 0) * Kk), kn: kd(p.kd || [.5, .7, .6]), fx: p.fx || 0 };
  }
  // ---------- braços ----------
  arms(q, o, ph, dt, F) {
    const { S, K, X } = q, r = S.r, N = K.length, u = ph.u, us = K.map(k => k.u); for (const s of 'lr') {
      const n = 'h' + s, i = SI['upperarm_' + s], cq = this.iQ.clone().multiply(r.W[3]), hp = K.findIndex((k, j) => k[n].t === 'f' && hat(K, u, j) > 0); let G = null; if (hp >= 0) { const k = K[hp], p = k[n].a, A = this.toP(r.P[i]), of = V(p[0] * S.k, 0, p[1] * S.k).applyQuaternion(k.M.q), y = (p[2] + k.M.ry) * D + this.yaw; G = this.plant(S.hd, s, [S.hd], this.toW(V(A.x + of.x, 0, A.z + of.z)), y, y, 0, dt, S.y[n]); } else delete S.hd[s];
      const L = K.map((k, j) => this.arm(q, o, s, k, cq, hat(K, u, j) > 0 ? G : null)); let j = 0; while (j < N - 2 && u > K[j + 1].u) j++; const j1 = Math.min(N - 1, j + 1), A = L[(N === 1 ? 0 : sm(K[j].u, K[j1].u, u)) < .5 ? j : j1], wr = this.glue(S, n, spv(L.map(e => e.w), us, u), dt), el = this.glue(S, 'e' + s, spv(L.map(e => e.e), us, u), dt); let hq = A.hq, cu = A.c;
      if (X && X.hand === s) { const w = X.arms(wr.clone(), el.clone(), cq); S.xo[n].subVectors(w.w, wr); S.xo['e' + s].subVectors(w.e, el); hq = w.k > .15 ? null : hq; cu = lerp(cu, 1, w.k); } else { const e = ex(-dt * 13); S.xo[n].multiplyScalar(e); S.xo['e' + s].multiplyScalar(e); } wr.add(S.xo[n]); el.add(S.xo['e' + s]);
      this.girdle(S, s, wr); r.limb(i, this.toW(wr), this.toW(el)); const gw = S.g[s] = lerp(S.g[s], hq ? 1 : 0, 1 - ex(-dt * 10)); if (hq) { const c = S.hq[s]; if (c) c.slerp(hq, 1 - ex(-dt * 16)); else S.hq[s] = hq.clone(); }
      if (gw > .01 && S.hq[s]) { const h = i + 2, w0 = r.W[h].clone(), t = this.Q.clone().multiply(S.hq[s]), rd = r.restDir[h], d0 = rd.clone().applyQuaternion(w0), d1 = rd.clone().applyQuaternion(t), wb = Math.min(1, .72 / Math.max(.01, d0.angleTo(d1))), bend = Qn().setFromUnitVectors(d0, d1), rv = log(t.clone().multiply(bend.clone().multiply(w0).invert())), rl = Math.min(1, 1.9 / Math.max(.01, rv.length())); /* punho dobra até ~41°, o antebraço gira o resto */ r.W[h].copy(Qn().slerp(bend, wb * gw)).multiply(exp(rv.multiplyScalar(rl * gw).applyQuaternion(bend.clone().invert()))).multiply(w0); }
      r.curl[s] = lerp(r.curl[s], cu, 1 - ex(-dt * 12)); (S.v.open ||= {})[s] = clamp(1.15 - r.curl[s]); r.fk(i + 2);
    } r.fk(); S.v.px.up(r); this.keepC(S, 4); void F;
  }
  /** o ombro acompanha o alcance da mão */
  girdle(S, s, w) { const r = S.r, g = s === 'l' ? 1 : -1, i = SI['clavicle_' + s], a = i + 1, d = this.toW(w).sub(r.P[a]).applyQuaternion(r.W[3].clone().invert()), L = r.off[a + 1].length() + r.off[a + 2].length(), l = clamp(d.length() / L, 0, 1.2), f = clamp(l - .55, 0, .6) * 34; d.normalize(); r.W[i].copy(r.W[3]).multiply(E(0, -f * clamp(d.z, -.5, 1) * g, (4 + 16 * clamp(d.y + .15)) * g)).multiply(r.fix[i]); r.fk(i); }
  /** cotovelo de um braço que leva o punho até T */
  elbow(A, T, pole, L1, L2) { const d = T.clone().sub(A), n = clamp(d.length(), Math.abs(L1 - L2) + .02, (L1 + L2) * .998), u = d.normalize(), p = pole.clone().sub(A); p.addScaledVector(u, -p.dot(u)); if (p.lengthSq() < 1e-6) p.set(0, -1, 0); p.normalize(); const c = (L1 * L1 + n * n - L2 * L2) / (2 * L1 * n); return A.clone().addScaledVector(u, L1 * c).addScaledVector(p, L1 * Math.sqrt(Math.max(0, 1 - c * c))); }
  /** punho fechado com o centro em T: devolve onde fica a junta da mão */
  fist(S, s, T, pole) { const r = S.r, i = SI['upperarm_' + s], A = this.toP(r.P[i]), L1 = r.off[i + 1].length(), L2 = r.off[i + 2].length(), B = this.elbow(A, T, pole, L1, L2 + S.v.px.fist[s].c.length()); return B.add(T.clone().sub(B).setLength(L2)); }
  arm(q, o, s, k, cq, G) {
    const { S } = q, r = S.r, i = SI['upperarm_' + s], g = s === 'l' ? 1 : -1, p = k['h' + s], a = p.a, M = k.M, km = this.km, Kk = S.k, L1 = r.off[i + 1].length(), L2 = r.off[i + 2].length(), A = this.toP(r.P[i]), fi = S.v.px.fist[s], e = p.e || [.7, -.8, 0], pole = A.clone().add(V(e[0] * g, e[1], e[2]).normalize().multiplyScalar(L1).applyQuaternion(cq));
    if (p.t === 'c') return { w: this.fist(S, s, V(a[0] * g, a[1], a[2]).multiplyScalar(Kk).applyQuaternion(cq).add(this.toP(r.P[3])), pole), e: pole, c: p.cu ?? 1 };
    if (p.t === 'h') { const hr = S.v.px.headR, T = V(a[0] * g * hr, a[1] * hr + .13 * Kk, a[2] * hr).applyQuaternion(this.iQ.clone().multiply(r.W[5])).add(this.toP(r.P[5])); return { w: this.fist(S, s, T, pole), e: pole, c: p.cu ?? 1 }; }
    if (p.t === 'w') return { w: V(a[0] * km, a[1] * km, a[2] * km).applyQuaternion(M.q).add(M.t), e: pole, c: p.cu ?? 1 };
    if (p.t === 'f') { const c = G ? this.toP(G.p) : V(a[0] * Kk, 0, a[1] * Kk).applyQuaternion(M.q).add(V(A.x, 0, A.z)), y = G ? G.y - this.yaw : (a[2] + M.ry) * D, f = V(Math.sin(y), 0, Math.cos(y)); c.addScaledVector(f, -fi.c.length() * .9).setY(.045 * Kk + (G ? G.up : 0)); return { w: c, e: pole, hq: this.hand(r, s, f, Y), c: p.cu ?? .12 }; }
    const c = this.skin(p.t === 'm' ? S : o.S, p.c, p.u, p.d), P = c.p.addScaledVector(c.n, .036 * Kk + (p.th || 0) * Kk), hl = fi.c.length() * .85; let f = P.clone().sub(A); const B = this.elbow(A, P.clone().addScaledVector(f.clone().addScaledVector(c.n, -f.dot(c.n)).normalize(), -hl), pole, L1, L2); f = P.clone().sub(B); f.addScaledVector(c.n, -f.dot(c.n)); if (f.lengthSq() < 1e-6) f.set(0, 1, 0); f.normalize(); if (p.f) { const d = V(...p.f).applyQuaternion(c.q); d.addScaledVector(c.n, -d.dot(c.n)); if (d.lengthSq() > 1e-4) f.lerp(d.normalize(), .65).normalize(); }
    return { w: P.clone().addScaledVector(f, -hl), e: pole, hq: this.hand(r, s, f, c.n), c: p.cu ?? .42 };
  }
  /** orientação da mão: dedos em f, costas da mão em n (palma encostada) */
  hand(r, s, f, n) { const i = SI['hand_' + s], a = r.restDir[i], b = r.back(s), m = (x, y) => new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)), o = (x, y) => y.clone().addScaledVector(x, -x.dot(y)).normalize(); return Qn().setFromRotationMatrix(m(f, o(f, n)).multiply(m(a.clone().normalize(), o(a.clone().normalize(), b)).invert())); }
  // ---------- golpes dados agarrado ----------
  /** curva do golpe no tronco e função que leva a mão ou a perna até o alvo */
  blow(S, F, i, dt) {
    const s = S.v.s, A = s.act, ov = S.ov, B = A && A.k === 'str' && !A.feint ? BLOW[A.id || A.s.id] : null; if (!B) { const e = ex(-dt * 11); for (const n in ov) ov[n] *= e; return null; }
    const T = A.t * A.sp, h = A.s.hit, e = A.s.end, u = T < h ? T / h - 1 : Math.min(1, (T - h) / (e - h)), q = S.v.side(A.s.side), g = q === 'l' ? 1 : -1, am = F.isTop(s) || STANDP.includes(F.pos) ? HOLD[F.pos]?.amp ?? 1 : 1, O = this.s[1 - i]; for (const n in B.k) ov[n] = spl([[-1, 0], ...B.k[n], [1, 0]], u) * (n === 'sy' || n === 'sz' || n === 'ny' || n === 'hx' ? g : 1) * am;
    const env = sm(-1, -.7, u) * (1 - sm(.45, 1, u)); if (B.t === 'knee') return { leg: q, legs: (a, kn, H, pq, L1, L2) => this.knee(S, O, A, u, a, kn, H, pq, L1, L2) }; return { hand: q, arms: (w, el, cq) => this.punch(S, O, A, B, u, env, q, g, w, el, cq) };
  }
  /** ponto do rival que o golpe procura: rosto ou costela; se ele cobre, a luva dele */
  aim(S, O, A, q, g, from) {
    const hd = A.s.tgt === 'head', C = O.v.px.caps[hd ? 3 : 1], m = this.toP(C.A.clone().lerp(C.B, hd ? .35 : .5)), n = m.clone().sub(from).normalize(); if (!hd) { const side = V(-g, 0, 0).applyQuaternion(this.iQ.clone().multiply(S.r.W[3])); n.addScaledVector(side, .8).normalize(); m.addScaledVector(side, -C.B.distanceTo(C.A) * .4); } const p = m.clone().addScaledVector(n, -C.r); if (O.v.s.block === 1 && hd) { const h = O.v.px.caps[q === 'l' ? 13 : 8]; p.lerp(this.toP(h.A).addScaledVector(n, -h.r), .8); } return { p, n };
  }
  punch(S, O, A, B, u, env, q, g, w, el, cq) {
    const r = S.r, a = this.toP(r.P[SI['upperarm_' + q]]), Kk = S.k, X = this.aim(S, O, A, q, g, a), fr = S.v.px.fist[q].r, pol = d => a.clone().add(V(d[0] * g, d[1], d[2]).normalize().multiplyScalar(.3).applyQuaternion(cq)); if (!S.bp || S.bp.A !== A) S.bp = { A, C: X.p.clone(), n: X.n.clone() }; if (u < 0) { S.bp.C.lerp(X.p, .5); S.bp.n.lerp(X.n, .5).normalize(); } const C = S.bp.C.clone(), n = S.bp.n, E1 = pol(B.el || [.8, 0, -.5]), el2 = el.clone().lerp(E1, sm(-1, -.6, u) * (1 - sm(.3, .95, u)));
    if (B.t === 'elbow') { const L1 = r.off[SI['lowerarm_' + q]].length(), eb = a.clone().add(C.clone().addScaledVector(n, -.045 * Kk).sub(a).setLength(L1)), up = a.clone().add(V(g * .55, .35, .25).applyQuaternion(cq).setLength(L1)), e2 = el.clone().lerp(up, sm(-1, -.55, u) * (1 - sm(.5, 1, u))).lerp(eb, sm(-.75, -.12, u) * (1 - sm(.3, .85, u))), wt = this.toP(r.P[3]).add(V(-g * .06, .14, .26).multiplyScalar(Kk).applyQuaternion(cq)); return { w: w.clone().lerp(wt, env), e: e2, k: env }; }
    const FC = this.fist(S, q, C.clone().addScaledVector(n, -fr * .82), E1), FL = this.fist(S, q, V(B.ld[0] * g, B.ld[1], B.ld[2]).multiplyScalar(Kk).applyQuaternion(cq).add(this.toP(r.P[3])), E1), uL = -.48; let p; if (u < uL) p = w.clone().lerp(FL, sm(-1, uL, u)); else if (u < 0) { const t = Math.pow((u - uL) / -uL, 1.45), Kp = FL.clone().lerp(FC, .5).add(V(B.arc[0] * g, B.arc[1], B.arc[2]).multiplyScalar(Kk).applyQuaternion(cq)); p = FL.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(Kp, 2 * t * (1 - t)).addScaledVector(FC, t * t); } else p = FC.clone().addScaledVector(n, .03 * Math.sin(Math.min(1, u / .14) * Math.PI)).lerp(w, sm(.12, .95, u)); return { w: p, e: el2, k: env };
  }
  knee(S, O, A, u, a, kn, H, pq, L1, L2) {
    const hd = A.s.tgt === 'head', C = O.v.px.caps[hd ? 3 : 1], d = this.toP(C.A.clone().lerp(C.B, .5)).sub(H), l = d.length(), hit = H.clone().addScaledVector(d, Math.min(L1, Math.max(L1 * .8, l - C.r * .75)) / l), z = V(0, 0, 1).applyQuaternion(pq).setY(0).normalize(), k0 = H.clone().addScaledVector(z, -.10).add(V(0, -.98 * L1, 0)), a0 = k0.clone().addScaledVector(z, -.85 * L2).add(V(0, -.45 * L2, 0)), fold = hit.clone().addScaledVector(z, -.42 * L2).add(V(0, -.88 * L2, 0)), w1 = sm(-1, -.5, u) * (1 - sm(-.5, -.05, u)), w2 = sm(-.55, 0, u) * (1 - sm(.15, .75, u)), an = a.clone().lerp(a0, w1).lerp(fold, w2); an.y = Math.max(an.y, S.r.ankle); return { a: an, kn: kn.clone().lerp(k0, w1).lerp(hit, w2) };
  }
}
/** um lutador sozinho no chão: senta depois do knockdown, apoia a mão, procura o rival e levanta */
export class Solo extends Duo {
  constructor(v) { super(v, v); this.s = [this.s[0]]; this.om = 5.2; }
  /** assume o corpo que a física deixou. why: head, body ou leg */
  lay(why) {
    const S = this.s[0], r = S.r, g = S.v.rag, lie = g ? g.lying : 'costas', u = V(0, 1, 0).applyQuaternion(r.W[1]), pr = lie === 'brucos', f = pr ? 1 : -1; let yaw = Math.hypot(u.x, u.z) > .2 ? Math.atan2(u.x * f, u.z * f) : S.v.s.yaw; if (u.y > .8) yaw = S.v.s.yaw;
    this.setF(r.hip.x, r.hip.z, yaw); this.read(S); this.cut = 1; this.why = pr ? 'prone' : why === 'body' || why === 'leg' ? why : 'sit'; this.P = DOWN[this.why]; this.go = null; this.on = true; return this;
  }
  /** começa a levantar: sentado, um joelho, base baixa, de pé virado para onde o motor manda */
  get(d, to) {
    const S = this.s[0], h = this.toP(S.r.hip), P0 = this.P, pr = this.why === 'prone', L = pr ? [[0, P0, 0], [.42, KNEELUP, .30], [.70, STANCE.low, .75], [1, STANCE.up, 1]] : [[0, P0, 0], [.26, GETUP[0], .05], [.56, GETUP[1], .38], [.80, STANCE.low, .84], [1, STANCE.up, 1]];
    this.go = (a, b) => { const s = to || S.v.s, e = this.toP(V(s.x, 0, s.z)), dy = wrap(s.yaw - this.yaw); return L.map(([u, P, w]) => { const y = dy * sm(0, 1, w); return { ...P(a, b), u, M: { q: yawQ(y), t: V(lerp(h.x, e.x, w), 0, lerp(h.z, e.z, w)), ry: y / D } }; }); }; this.p = 0; this.d = d; this.cut = 1; this.sq = 1; this.om = 8;
  }
  /** devolve false quando já está de pé */
  tick(dt, op) {
    const S = this.s[0], v = S.v; this.t += dt; this.age += dt; const a = Math.sin(this.t * 1.5), b = Math.sin(this.t * 2.6 + 1); this.keep(S); let K, u = 0; if (this.go) { this.p += dt / this.d; if (this.p >= 1) return false; u = this.p; K = this.go(a, b); } else K = [{ ...this.P(a, b), u: 0, M: ID }];
    const o = op || v, q = { S, i: 0, K, X: null, o: { S: { r: o.rig, v: o, pc: S.pc } } }, T = q.T = this.trunk(S, K, u); T.hip = this.glue(S, 'hip', T.hip, dt); T.q = this.glueQ(S, T.q, dt); T.sp = this.glue(S, 'sp', T.sp, dt); T.nk = this.glue(S, 'nk', T.nk, dt); this.over(q); this.put(S, T); if (op) this.gaze(q, q.o); v.px.up(S.r); this.legs(q, q.o, { u }, dt); v.px.up(S.r); this.keepC(S, 4); this.arms(q, q.o, { u }, dt, null); this.cut = 0; v.px.floor(S.r, { skip: 'alar' }); return true;
  }
}
