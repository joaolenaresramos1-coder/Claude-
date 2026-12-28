// Última palavra sobre a dupla agarrada. O roteiro (duo.js) pede uma pose; aqui sai a mais próxima dela que um corpo consegue fazer:
// nenhuma junta passa do limite, nada se atravessa, e as pegadas (grips.js) continuam agarradas. Uma volta de conta por quadro, partindo do quadro anterior.
import * as THREE from 'three'; import { SI, NS } from './pose.js'; import { Fit, Man, bodyOf, mq, qm, pose, split, role, PI, VA, VL } from './fit.js'; import { grips } from './grips.js'; import { POSES } from './poses.js';
const Qn = () => new THREE.Quaternion(), q1 = Qn(), q2 = Qn(), D = Math.PI / 180, N1 = 42, sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sl = (a, b, t) => { q1.fromArray(a); return q1.slerp(q2.fromArray(b), t).toArray(); };
/** meta que é só de mão: pegada, ou palma num ponto */
const HAND = g => g.t === 'grip' || ((g.t === 'at' || g.t === 'rel') && /palm_/.test(Array.isArray(g.p) ? g.p[0] : g.p));
/** mistura de duas poses gravadas (frouxa e apertada) */
export function blend(a, b, t) {
  if (!b || t <= 0) return a; const o = { hip: mix(a.hip, b.hip, t), q: sl(a.q, b.q, t), sp: mix(a.sp, b.sp, t), nk: mix(a.nk, b.nk, t) }; for (const n of ['al', 'ar', 'll', 'lr']) { const p = a[n], q = b[n], r = o[n] = { q: sl(p.q, q.q, t) }; for (const k in p) if (k !== 'q') r[k] = Array.isArray(p[k]) ? mix(p[k], q[k], t) : p[k] + (q[k] - p[k]) * t; } return o;
}
/** pose gravada -> onde fica cada junta deste corpo, no referencial da dupla */
export class Doll {
  constructor(v) { this.v = v; this.B = v.bod ||= bodyOf(v); this.m = null; this.c = {}; }
  get(name, R, p = 0) { const P = POSES[name], id = name + R, one = !P[R + 2] || p <= 0; return one ? this.c[id] ||= this.of(P[R]) : this.of(blend(P[R], P[R + 2], p)); }
  /** giros de todos os segmentos (sem o referencial da dupla) da última pose calculada */
  turns() { const m = this.m, r = this.v.rig; return r.W.map((_, i) => Qn().fromArray(mq(m.C, i * 9)).multiply(r.fix[i])); }
  /** a mesma conta para uma pose qualquer, como as do meio de um caminho */
  of(P) {
    const s = pose(this.B, P); if (!this.m) this.m = new Man(this.B, s, 0); else this.m.b = s; this.m.put(s.x0, 0); const m = this.m, r = this.v.rig, V = i => new THREE.Vector3(m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]), q = i => Qn().fromArray(mq(m.C, i * 9)), o = { hip: V(0), qp: q(0), sp: [6, 7, 8].map(i => s.x0[i] / D), nk: [9, 10, 11].map(i => s.x0[i] / D) };
    for (const g of 'lr') { const a = SI['upperarm_' + g], t = SI['thigh_' + g], c = g === 'l' ? 12 : 14; o['h' + g] = { t: 'x', w: V(a + 2), e: V(a + 1), hq: q(a + 2).multiply(r.fix[a + 2]), cl: [s.x0[c] / D, s.x0[c + 1] / D] }; o['f' + g] = { t: 'x', a: V(t + 2), kn: V(t + 1), fq: q(t + 2) }; } return o;
  }
}
/** num caminho já calculado a pose pedida é boa: o tronco quase não sai dela, braços e pernas saem pouco */
const RIDE = Float64Array.from({ length: N1 }, (_, i) => i < 3 ? 5 : i < 6 ? 6 : i < 12 ? 4 : i < 16 ? 1.5 : 2);
const TOUCH = { al: 'foot_l', ar: 'foot_r', kl: 'calf_l', kr: 'calf_r' };
export class Bind {
  constructor(a, b) {
    this.v = [a, b]; const B = this.v.map(v => v.bod ||= bodyOf(v)), F = this.f = new Fit(B[0], B[1], pose(B[0], POSES.guard[0]), pose(B[1], POSES.guard[1]), [], { comfort: .2 }); this.B = B; this.C = [new Float64Array(NS * 9), new Float64Array(NS * 9)]; this.d = new Float64Array(N1 * 2); this.o = new Float64Array(N1 * 2); this.z = new Float64Array(N1 * 2); this.zn = 0; this.oe = 0; this.n = 0; this.sh = null; this.yw = [{}, {}]; this.iF = this.v.map(v => v.rig.fix.map(q => q.clone().invert())); this.sets = []; this.cw0 = F.cw.slice(); F.dp = new Float64Array(N1 * 2); this.dp0 = Float64Array.from({ length: N1 * 2 }, (_, j) => { const i = j % N1; return i < 3 ? 2.2 : i < 6 ? .05 : i < 16 ? .05 : .022; }); this.last = null; this.rq = [{}, {}]; this.pin = []; for (const m of [0, 1]) for (const j of ['al', 'ar', 'kl', 'kr', 'wl', 'wr']) this.pin.push({ t: 'pin', m, j, at: [0, 0, 0], w: 1, on: 0 }); this.make();
  }
  reset() { this.ez = 0; this.c = 0; this.d.fill(0); this.o.fill(0); this.z.fill(0); this.zn = 0; this.oe = 0; this.sh = null; this.kr = null; this.sets = []; this.last = null; this.make(); }
  /** o referencial da dupla mudou (troca de papel, posição nova): o desvio do quadril é medido nele e gira junto, senão o corpo salta; as pegadas que estão soltando continuam no lugar onde estavam */
  turn(R, t) {
    const v = new THREE.Vector3(); for (const a of [this.d, this.o, this.z, this.sh?.d]) if (a) for (const k of [0, N1]) v.fromArray(a, k).applyQuaternion(R).toArray(a, k); this.rev = Math.abs(R.w) < .3; if (!this.rev && 1 - Math.abs(R.w) < 1e-5 && t.length() < .01) return;
    for (const s of this.sets) { if (s.M0 === undefined) s.M0 = s.M; s.M = { q: R.clone().multiply(s.M?.q || q2.identity()), t: (s.M ? s.M.t.clone().applyQuaternion(R) : new THREE.Vector3()).add(t) }; }
  }
  /** metas de uma pegada: quem é A, quanto aperta, e a mudança de lugar da dupla */
  goals(s) {
    role(s.tp); const g = grips(s.name, s.pq); s.ign = g.o?.ignore || null; const K = (this.B[0].k + this.B[1].k) / 2; if (!s.M) return g.G; const v = new THREE.Vector3(); return g.G.map(x => x.t === 'pos' ? { ...x, at: v.fromArray(x.at).multiplyScalar(K).applyQuaternion(s.M.q).add(s.M.t).divideScalar(K).toArray() } : x.t === 'dir' && typeof x.b[0] === 'number' ? { ...x, b: v.fromArray(x.b).applyQuaternion(s.M.q).toArray() } : x);
  }
  make() {
    const F = this.f; F.B.length = F.ns; const all = [], own = []; role(0); for (const p of this.pin) { all.push([p, null, 0]); } for (const s of this.sets) for (const g of this.goals(s)) all.push([g, s, s.tp]); /* cada meta nasce com o papel certo */ const L = F.setG(all.map(([g, , tp]) => ({ ...g, _r: tp, _g: g }))); L.forEach((b, i) => { const [g, s] = all[i]; b.tag = g; if (s) { b.s = s; b.o = 0; b.r0 = null; own.push(b); } else g.blk = b; }); this.own = own; for (const s of this.sets) { s.bl = own.filter(b => b.s === s); s.s0 = -1; }
    for (const b of F.B) if (b.pq) b.xt = null; const mp = {}; for (const s of this.sets) if (s.ign) for (const k in s.ign) { const [x, y] = k.split('|'), f = t => { const [w, n] = t.split('.'); return ((w === 'A') === !s.tp ? 'A.' : 'B.') + n; }, a = f(x), c = f(y); mp[a + '|' + c] = mp[c + '|' + a] = [s, s.ign[k]]; } this.tolb = []; for (let i = 0; i < F.ns; i++) { const b = F.B[i], e = b.pq && mp[b.tag]; if (b.pq) b.pq[5] = 0; if (e) this.tolb.push([b, e[0], e[1] - .012]); }
  }
  /** want: [{name, tp, p, M, w}] pegadas pedidas agora. o: {Q, iQ, O} referencial; hit: [{i, s, k}] braço que está batendo; still: 0..1 parado na posição */
  step(o, want, dt, hit = null, still = 0) {
    const F = this.f, x = F.x, x0 = F.x0, vs = this.v; let mk = 0; for (const w of want) { const id = w.name + w.tp + (w.M ? `${w.M.ry}|${w.M.t.x.toFixed(2)}` : ''); let s = this.sets.find(q => q.id === id); if (!s && this.rev && w.name === 'clinch' && !w.M && (s = this.sets.find(q => q.name === 'clinch' && !q.M0))) { /* no clinch os dois fazem o mesmo: trocar de papel não muda pegada nenhuma */ s.id = id; s.tp = w.tp; } if (s && s.M0 !== undefined) { s.M = s.M0; s.M0 = undefined; mk = 1; } if (!s) { s = { id, name: w.name, tp: w.tp, M: w.M && (w.M.ry || w.M.t.lengthSq() > 1e-6) ? w.M : null, s: 0, s0: -1, pq: Math.round((w.p || 0) * 20) / 20 }; this.sets.push(s); mk = 1; } s.to = w.w; s.q = w.q; s.live = 1; if (s.s > .98 && Math.abs((w.p || 0) - s.pq) > .035) { s.pq = Math.round((w.p || 0) * 20) / 20; mk = 1; } }
    this.rev = 0; for (const s of this.sets) { if (!s.live) { s.to = 0; if (s.M0 !== undefined && s.Mk !== s.M) mk = 1; s.Mk = s.M; } else s.live = 0; } const n0 = this.sets.length; this.sets = this.sets.filter(s => s.to > 0 || s.s > .02); if (this.sets.length !== n0) mk = 1; if (mk) this.make();
    // pose pedida, em matrizes no referencial da dupla
    vs.forEach((v, i) => { const r = v.rig, C = this.C[i]; for (let s = 0; s < NS; s++) { q1.copy(o.iQ).multiply(r.W[s]).multiply(this.iF[i][s]); qm(C, s * 9, [q1.x, q1.y, q1.z, q1.w]); } const h = r.hip.clone().sub(o.O).applyQuaternion(o.iQ); split(C, [h.x, h.y, h.z], F.M[i].b, x0, i * N1, this.yw[i]); });
    /* golpe em pé num par de alturas diferentes: o mais alto fica curvado para abraçar, e o caminho do golpe, calculado para dois corpos iguais, punha os dois de tronco reto (as cabeças subiam 14 a 22 cm e desciam na volta). Enquanto o golpe dura, a inclinação da bacia e da coluna que a dupla tinha passa a fazer parte da pose pedida */
    if (o.keep) { if (!this.kr) { const kr = this.kr = new Float64Array(x.length); for (let j = 0; j < x.length; j++) { const i = j % N1; if (i >= 3 && i < 9) { kr[j] = this.d[j]; this.d[j] = 0; } } } for (let j = 0; j < x.length; j++) x0[j] += this.kr[j]; } else if (this.kr) { for (let j = 0; j < x.length; j++) this.d[j] += this.kr[j]; this.kr = null; }
    /* perna que acabou de pisar onde o pé estava: a pose pedida já é a de verdade, o desvio guardado dela não vale mais */ if (o.zero) for (const [i, g] of o.zero) for (let j = i * N1 + VL[g], e = j + 6; j < e; j++) this.d[j] = this.o[j] = this.z[j] = 0;
    for (let j = 0; j < x.length; j++) x[j] = x0[j] + this.d[j]; F.cw.set(this.cw0); if (o.cw) for (let j = 0; j < o.cw.length; j++) F.cw[j] *= o.cw[j]; this.rk = (this.rk || 0) + ((o.ride || 0) - (this.rk || 0)) * (1 - Math.exp(-dt * 9)); if (this.rk > .01) for (let j = 0; j < x.length; j++) F.cw[j] *= 1 + this.rk * RIDE[j % N1]; F.dp.set(this.dp0); F.M[0].put(x, 0); F.M[1].put(x, 0);
    // pesos: a pegada entra partindo de onde a mão está e fecha aos poucos
    let mask = 0, hk = 0; if (hit) for (const h of hit) { mask |= 1 << ((h.s === 'l' ? 1 : 2) + h.i * 5); hk = Math.max(hk, h.k); const a = h.i * N1 + VA[h.s]; for (let j = a; j < a + 7; j++) F.cw[j] *= 1 + 5 * h.k; }
    /* corpo grande demais para a pegada (o custo do quadro anterior estourou): quem cede primeiro é a mão, que afrouxa depressa e volta a fechar devagar; encaixe do quadril, lado da cabeça e apoios não cedem */
    { const t = o.soft ? sm(3.5, 8, this.c || 0) : 0 /* só em troca de posição e finalização: parado ou batendo, as pegadas não mudam */, e = this.ez || 0; this.ez = e + (t - e) * (1 - Math.exp(-dt * (t > e ? 14 : 3.5))); }
    for (const s of this.sets) { const v = dt / (s.q ? .05 : .38) /* golpe: solta e acerta na hora */, up = s.to >= s.s - 1e-6; if (up && !s.up) s.s0 = -1; s.up = up; if (!(s.s0 >= 0)) { /* começa a segurar (ou a lista de pegadas mudou): parte da distância de agora */ s.s0 = s.s; const R = this.tR = this.tR?.length >= F.R.length ? this.tR : new Float64Array(F.R.length + 64); for (const b of s.bl) { b.f(R, b.k, x); b.r0 = R.slice(b.k, b.k + b.n); b.o = s.s > .97 ? 0 : 1; } } s.s += Math.max(-v * 1.6, Math.min(v, s.to - s.s)); const w = sm(0, 1, s.s), q = 1 - sm(0, 1, s.s0); for (const b of s.bl) { if (up) b.o = q > .003 && !s.q ? (1 - w) / q : 0; /* soltando: só perde força */ b.w = w * (mask & b.g ? 1 - hk : 1) * (this.ez > .01 && !s.q && HAND(b.tag) ? 1 - (this.ezk ?? .7) * this.ez : 1); if (b.w < .02) b.w = 0; } }
    for (const [b, s, t] of this.tolb) b.pq[5] = t * sm(0, 1, s.s);
    // apoios: pé e joelho plantados não escorregam
    for (const p of this.pin) { const b = p.blk, S = o.pins?.[p.m]?.[p.j]; b.w = 0; p.soft = !S; if (S) { p.at[0] = S.p.x; p.at[1] = S.p.y; p.at[2] = S.p.z; b.w = S.w; } else if (TOUCH[p.j]) { const m = F.M[p.m], i = SI[TOUCH[p.j]], h = this.last?.[p.m][p.j], q = vs[p.m].rig.P[i], z = this.rq[p.m][p.j], v = z && dt > 0 ? z.distanceTo(q) / dt : 9; (this.rq[p.m][p.j] ||= new THREE.Vector3()).copy(q); if (still > 0 && h && m.P[i * 3 + 1] < (p.j[0] === 'a' ? .115 : .105) * this.B[p.m].k) { const w = still * Math.max(0, 1 - v / .4) * (1 - sm(.07, .16, Math.hypot(h.x - q.x, h.z - q.z))); if (w > .02) { const e = h.clone().sub(o.O).applyQuaternion(o.iQ); p.at[0] = e.x; p.at[1] = m.P[i * 3 + 1]; p.at[2] = e.z; b.w = .5 * w; } } } }
    F.near(); F.lam = 1e-3; F.mx = [2.4 * dt + .004, 11 * dt + .02]; /* por quadro, só um pedaço: nada salta */ F.run(1); F.mx = null; this.calm(dt); this.free(); if (this.oe > 0 || this.zn) { this.oe = Math.max(0, this.oe - dt / (this.rk > .5 ? .18 : .3)); const e = sm(0, 1, this.oe); for (let j = 0; j < x.length; j++) x[j] = x0[j] + this.d[j] + this.o[j] * e + this.z[j]; F.M[0].put(x, 0); F.M[1].put(x, 0); }
    const L = this.last ||= [{}, {}]; /* devolve ao corpo */ vs.forEach((v, i) => { const m = F.M[i], r = v.rig; r.hip.set(m.P[0], m.P[1], m.P[2]).applyQuaternion(o.Q).add(o.O); for (let s = 0; s < NS; s++) { const a = mq(m.C, s * 9); q1.set(a[0], a[1], a[2], a[3]); if (s === SI.foot_l || s === SI.foot_r) { const y = this.yw[i][s === SI.foot_l ? 'l' : 'r']; q1.multiply(q2.set(0, Math.sin(y / 2), 0, Math.cos(y / 2))); } r.W[s].copy(o.Q).multiply(q1).multiply(r.fix[s]); } r.fk(); for (const j in TOUCH) (L[i][j] ||= new THREE.Vector3()).copy(r.P[SI[TOUCH[j]]]); });
  }
  /** quando uma pegada solta de vez, a conta daria um salto: em cada junta, o que passar da velocidade de gente é entregue aos poucos */
  calm(dt) {
    const x = this.f.x, x0 = this.f.x0, n = x.length, e = Math.exp(-dt * 13), z = this.z; if (!this.n) return; this.zn = 0; for (let j = 0; j < n; j++) { const i = j % N1, m = i < 3 ? 1.5 * dt + .003 : (i < 16 || i >= VL.l ? 4.5 : 7.5) * dt + .01, v = x[j] - x0[j] - this.d[j]; z[j] *= e; if (v > m) z[j] -= v - m; else if (v < -m) z[j] -= v + m; if (Math.abs(z[j]) > 1e-4) this.zn = 1; else z[j] = 0; }
  }
  /** presos do lado errado um do outro: de tempos em tempos refaz a conta partindo da pose pedida; se dá bem menos trabalho, troca de solução e o corpo chega nela em poucos quadros */
  free() {
    const F = this.f, x = F.x, x0 = F.x0, n = x.length; let c = F.c; const pn = this.pin.filter(p => p.soft && p.blk.w); for (const p of pn) for (let e = p.blk.k; e < p.blk.k + 3; e++) c -= F.R[e] * F.R[e]; /* apoio que só segura o lugar atual não entra na comparação */ this.c = c; for (let j = 0; j < n; j++) this.d[j] = x[j] - x0[j]; this.n++; if (this.oe > .4) return; if (!this.sh) { if (this.rk > .5 ? c < .22 || this.n % 3 : c < .12 || this.n % 20) return; this.sh = { d: new Float64Array(n), k: 0 }; }
    const S = this.sh, dp = F.dp; for (let j = 0; j < n; j++) x[j] = x0[j] + S.d[j]; F.M[0].put(x, 0); F.M[1].put(x, 0); F.near(); for (const p of pn) p.blk.w = 0; F.dp = null; F.lam = 1e-2; F.run(1); F.dp = dp; for (let j = 0; j < n; j++) S.d[j] = x[j] - x0[j]; S.k++; if (S.k >= (this.rk > .5 ? 6 : 8)) { this.cs = [c, F.c]; /* ou custa bem menos, ou custa quase o mesmo e devolve ao pedido um corpo que estava virado (bacia mais de 40 graus fora: há equilíbrios errados, como a guarda deitada de lado entre pesados, tão baratos quanto o certo) */ const tw = a => Math.max(...[0, N1].map(k => Math.hypot(a[k + 3], a[k + 4], a[k + 5]))), t0 = tw(this.d); if (F.c < c * .7 - .03 || (this.vk !== 0 && t0 > .7 && F.c < c * 1.25 + .15 && tw(S.d) < t0 * .5)) { for (let j = 0; j < n; j++) { this.o[j] = this.d[j] - S.d[j]; this.d[j] = S.d[j]; } this.oe = 1; this.sw = (this.sw || 0) + 1; } this.sh = null; }
    F.c = c; for (let j = 0; j < n; j++) x[j] = x0[j] + this.d[j]; F.M[0].put(x, 0); F.M[1].put(x, 0);
  }
}
/** o juiz segura o pulso de um lutador, com o braço abaixado ou erguido: os dois corpos passam pela mesma conta, então a mão fecha em volta do pulso em vez de entrar nele. s: lado do juiz */
export class Grab {
  constructor(ref, v, s) { this.v = [ref, v]; this.s = s; this.w = 1; this.b = new Bind(ref, v); this.n = 0; const own = VA[s], his = N1 + VA[s === 'l' ? 'r' : 'l']; this.cw = Float64Array.from({ length: N1 * 2 }, (_, j) => { const i = j % N1; return (j >= own && j < own + 7) || (j >= his && j < his + 7) ? 2 : i < 6 || i >= VL.l ? 400 : i < 12 ? 25 : 6; }); /* só os dois braços trabalham: tronco e pernas ficam onde estão */ }
  step(dt) {
    for (const v of this.v) v.ask ||= { W: v.rig.W.map(q => q.clone()), P: v.rig.P.map(p => p.clone()) };
    const R = this.v.map(v => v.rig), a = R[0].hip, b = R[1].hip, O = new THREE.Vector3((a.x + b.x) / 2, 0, (a.z + b.z) / 2), Q = Qn().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.v[0].show.yaw), iQ = Q.clone().invert();
    const go = d => this.b.step({ Q, iQ, O, cw: this.cw }, this.w > 0 ? [{ name: 'juiz_' + this.s, tp: 0, p: 0, M: null, w: this.w }] : [], d, null, 1); if (!this.n++) { const m = R.map(r => [r.hip.clone(), r.W.map(q => q.clone())]); for (let k = 0; k < 20; k++) { go(.05); R.forEach((r, i) => { r.hip.copy(m[i][0]); r.W.forEach((q, j) => q.copy(m[i][1][j])); r.fk(); }); } } /* a cena já começa com a mão fechada no pulso */ go(dt);
    const k = this.b.sets[0]?.s || 0, c = R[0].curl; c[this.s] += (.82 * k + .3 * (1 - k) - c[this.s]) * (1 - Math.exp(-dt * 12)); for (const r of R) r.apply(); return this.w > 0 || this.b.sets.length > 0 || this.b.d.some(v => Math.abs(v) > .01);
  }
}
void PI; void VL;
