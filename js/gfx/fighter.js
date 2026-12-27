// Animador: transforma o estado do motor em corpo. Mocap + IK + contato com lona, grade e rival + física nas quedas.
import * as THREE from 'three';
import { Pose, Rig, sample, clipOf, mirror, SI, NS, PARENT } from './pose.js'; import { Ragdoll } from './ragdoll.js'; import { begin, muscles, FALL } from './falls.js'; import { Proxy } from './proxy.js'; import { Show } from './show.js'; import { Stand } from './stand.js'; import { Solo, shoot } from './duo.js'; import { clamp, lerp } from '../core/rng.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), rad = Math.PI / 180, yawQ = a => new THREE.Quaternion().setFromAxisAngle(Y, a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
import { HAIRX } from './looks.js'; // cabelo: corte com parte que balança avisa com tail: 1 na tabela HAIRX
const PTS = ['hl', 'hr', 'el', 'er', 'fl', 'fr', 'kl', 'kr'];
const STUB = { x: 0, z: 0, yaw: 0, fat: 0, act: null, rock: 0, lean: { x: 0, y: 0, b: 0 }, block: 0, swell: { l: 0, r: 0 }, legHurt: () => 0, south: false, i: 0, stun: 0 };
export class FighterView {
  constructor(body, sim) {
    this.b = body; this.s = sim || { ...STUB }; this.rig = new Rig(body); this.px = new Proxy(body); this.p = new Pose(); this.p2 = new Pose(); this.t = Math.random() * 9; this.feet = null; this.k = this.rig.leg / .86; this.bl = 0; this.bh = 0; this.rs = { h: V(), hv: V(), t: V(), tv: V(), d: 0, dv: 0 }; this.expr = { pain: 0, jaw: 0, blink: 0 }; this.blinkT = 2; this.snap = null; this.mode = ''; this.rag = null; this.up = null; this.lead = this.s.south ? 'r' : 'l'; this.rear = this.s.south ? 'l' : 'r'; this.sway = 0; this.tired = 0; this.spd = 0; this.pw = null; this.S = null; this.pt = V(); this.tails = null; this.mood = null; this.gy = 0;
    this.home = this.stanceFeet(); this.hist = { x: this.s.x, z: this.s.z }; this.show = new Show(this); this.sta = new Stand(this); this.setTails();
  }
  side(s) { return s === 'L' ? this.lead : this.rear; }
  stanceFeet() { sample(this.calm ? 'em_pe' : 'idle', this.calm ? 0 : 12, this.p); if (this.s.south) mirror(this.p); this.p.hip.x = this.p.hip.z = 0; this.rig.set(this.p); const o = {}; for (const s of 'lr') { const f = this.rig.P[SI['foot_' + s]]; o[s] = { x: f.x * .92, z: f.z * .86, yaw: this.footYaw(s) }; } return o; }
  footYaw(s) { const d = V(0, 0, 1).applyQuaternion(this.rig.W[SI['foot_' + s]]); return Math.atan2(d.x, d.z); }
  /** passa da pose de agora para a próxima em dur segundos. Chamada no meio de uma apresentação, parte do quadro anterior */
  blend(dur = .3) { const o = this.inS && this.pw; this.snap = { q: (o ? o.W : this.rig.W).map(q => q.clone()), hip: o ? o.P[0].clone() : this.rig.hip.clone(), t: 0, dur }; const n = this.snap; n.r = n.q.map((q, i) => PARENT[i] < 0 ? q : n.q[PARENT[i]].clone().invert().multiply(q)); }
  /** nas apresentações nenhuma junta salta: a que giraria rápido demais chega em alguns quadros */
  tame(dt) {
    if (this.show.cut) { this.show.cut = 0; return; } const r = this.rig, W = r.W, O = this.pw.W; let ch = 0; for (const a of ['upperarm_l', 'upperarm_r', 'thigh_l', 'thigh_r']) for (let q = 0; q < 3; q++) {
      const i = SI[a] + q, p = PARENT[i], was = O[p].clone().invert().multiply(O[i]), rel = W[p].clone().invert().multiply(W[i]), m = [15, 19, 20][q] * dt; if (was.angleTo(rel) <= m) continue;
      const d = W[i].clone().invert(); W[i].copy(W[p]).multiply(was.rotateTowards(rel, m)); d.premultiply(W[i]); for (let k = i + 1; k < SI[a] + 3; k++) W[k].premultiply(d); ch = 1;
    } if (ch) r.fk();
  }
  // ---------- impacto e queda ----------
  /** south: quem bateu é canhoto (diz de que lado do corpo o golpe chegou) */
  hitReact(e, south) {
    if (this.mode === 'stand') this.sta.hit(e, (e.side === 'L' ? -1 : 1) * (south ? -1 : 1));
    const m = clamp(e.dm / 7, .15, 1.7) * (e.why === 'hit' ? 1 : .3), s = (e.side === 'L' ? 1 : -1) * (this.s.south ? -1 : 1), r = this.rs; if (e.tgt === 'head') { const up = /^up/.test(e.s), hk = /hook|hk|Hook|elbow|Elbow/.test(e.s); r.hv.x -= (up ? 17 : hk ? 4 : 11) * m; r.hv.y += (hk ? -19 : -5) * m * s; r.hv.z += (hk ? 9 : 2) * m * s; r.tv.x -= 4 * m; r.tv.y += -5 * m * s; } else if (e.tgt === 'body') { r.tv.x += 11 * m; r.hv.x += 5 * m; r.dv += .8 * m; } else { r.dv += 1.5 * m; r.tv.z += 5 * m * s; }
    if (e.why === 'hit') { this.expr.pain = Math.min(1, this.expr.pain + .35 + m * .5); this.expr.jaw = Math.min(.7, this.expr.jaw + m * .3); this.expr.blink = 1; }
  }
  /** queda física. o: {s golpe, side, tgt, dm, out: apagou} ; dir: de quem bateu para quem caiu */
  fall(e, dir, op) {
    const g = this.rag = new Ragdoll(this.rig, this.px, this.s.def?.kg || 77, this.pw); this.up = null; this.S = null; this.snap = null; this.out = !!e.out; g.op = op; this.kdT = 0; begin(this, g, e, dir); this.expr.pain = 1; this.expr.jaw = .6;
  }
  /** apagou já caído: os músculos soltam */
  faint() { const g = this.rag; this.out = true; g.con = false; g.F = FALL.desaba; g.st = 'desaba'; g.G = null; g.goal = null; }
  /** fica deitado como estava quando a luta acabou no chão */
  rest(out) { this.fall({ st: out ? 'dorme' : 'chao', out, dm: .1, side: 'R', tgt: 'head' }, V(0, 0, 1), null); this.rag.all(V()); this.expr.pain = out ? 0 : 1; this.expr.jaw = .3; }
  /** levanta sozinho do chão, terminando em x,z,yaw (ou onde o motor o colocar) */
  rise(dur = 2, to = null) { const r = this.rig; if (!this.up) this.up = (this.solo ||= new Solo(this)).lay('head'); this.rag = null; this.out = false; this.up.get(dur, to); return { x: r.hip.x, z: r.hip.z }; }
  /** caiu mas está acordado: sai da física para um corpo que se senta, se apoia e olha para o rival */
  settleDown() { const g = this.rag; if (!g.con || g.st === 'chao' || this.kdT < (g.st === 'corpo' ? .24 : .55)) return; const p = g.i('pelvis'), t = g.i('spine_03'); if ((g.st === 'corpo' && (p.x.y < .46 * g.leg || (p.x.y < .62 * g.leg && p.v.y > -.5))) || (p.x.y < .24 && t.x.y < .45 && p.v.length() < .9 && t.v.length() < 1.3) || this.kdT > 1.5) { this.up = (this.solo ||= new Solo(this)).lay(g.T); this.rag = null; } }
  springs(dt) { const r = this.rs, k = 130, c = 15; for (const [p, v] of [[r.h, r.hv], [r.t, r.tv]]) { v.addScaledVector(p, -k * dt).multiplyScalar(Math.exp(-c * dt)); p.addScaledVector(v, dt); p.clampLength(0, 1.0); } r.dv += (-r.d * 90) * dt; r.dv *= Math.exp(-11 * dt); r.d = clamp(r.d + r.dv * dt, -.05, .26); }
  // ---------- quadro ----------
  /** F: luta, op: outro FighterView */
  update(dt, F, op, ctx = {}) {
    const s = this.s, r = this.rig; this.t += dt; dt = Math.min(dt, .05); this.springs(dt); this.tired = lerp(this.tired, s.fat, .05);
    if (!this.pw) this.pw = { W: r.W.map(q => q.clone()), P: r.P.map(p => p.clone()) }; else { const o = this.ask || r; /* se o juiz segura este corpo, a referência é a pose pedida, não a já encaixada */ o.W.forEach((q, i) => this.pw.W[i].copy(q)); o.P.forEach((p, i) => this.pw.P[i].copy(p)); this.ask = null; }
    const gr = op && ((F && F.mode === 'grap') || this.dz) && !this.show.on, m = this.show.on ? 'show' : this.rag && !gr ? 'rag' : this.up && !gr ? 'up' : ctx.stool ? 'stool' : 'stand'; if (gr && m === 'stand') return; /* agarrados: quem anima é a dupla (duo.js) */
    if (m !== this.mode) { const p = this.mode; if (p && m !== 'rag' && m !== 'up' && m !== 'show') this.blend(this.calm ? .5 : p === 'cl' || p === 'up' ? .34 : .3); this.mode = m; if (m === 'stand') { this.feet = null; this.sta.enter(); } }
    if (m === 'rag') this.physics(dt, op); else if (m === 'up') { const g = this.up.go; if (g && op && F) s.yaw = Math.atan2(op.s.x - s.x, op.s.z - s.z); if (!this.up.tick(dt, op)) this.up = null; } else if (m === 'show') { this.inS = 1; this.show.step(dt, F, op); this.inS = 0; } else if (m === 'stool') this.sit(ctx); else if (!this.calm && op) { this.sta.pose(F, op, dt, ctx); const A = s.act, on = A?.k === 'td' && !A.done && F, u = on ? A.t * A.sp / A.hit - 1 : 0, c = on ? (1 - sm(1.10, 1.62, F.dist())) * (1 - op.sta.spw) : 0, w = c * sm(-.80, -.22, u), z = c * sm(-.50, -.03, u), q = this.sh ||= { w: 0, z: 0 }; for (const [n, x] of [['w', w], ['z', z]]) q[n] = x > q[n] ? x : Math.max(x, q[n] - dt / .22); if (on) q.k = A.kind === 'single' ? 'single' : 'double'; if (q.w > .004) shoot(this, op, q.k, q.w, q.z); } else this.stand(dt, ctx);
    if (F && F.downI === s.i && (m === 'rag' || (m === 'up' && this.up && !this.up.go))) { s.x = r.hip.x; s.z = r.hip.z; } // caído: a posição do motor segue o quadril
    if (this.snap && m !== 'rag' && m !== 'up') { const n = this.snap; n.t += dt; const k = sm(0, 1, n.t / n.dur); if (k >= 1) this.snap = null; else { if (m === 'show' || this.calm) { /* fora da luta as poses não têm parentesco: cada junta vai pelo giro dela em relação ao osso de cima, e o corpo nunca se torce no caminho */ const T = r.W.map((q, i) => PARENT[i] < 0 ? q.clone() : r.W[PARENT[i]].clone().invert().multiply(q)); for (let i = 0; i < NS; i++) { const p = PARENT[i], q = r.W[i].copy(n.r[i]).slerp(T[i], k); if (p >= 0) q.premultiply(r.W[p]); } } else for (let i = 0; i < NS; i++) { const q = r.W[i], c = q.clone(); q.copy(n.q[i]).slerp(c, k); } const h = r.hip.clone(); r.hip.copy(n.hip).lerp(h, k); r.fk(); if (m === 'show') { if (r.hip.y - this.show.y < .75 * r.leg) this.show.ground(); } else if (r.hip.y < .75 * r.leg) this.px.floor(r); } }
    if (m === 'show') { this.show.plant(dt); this.tame(dt); } r.apply(); this.face(dt, F); this.swing(dt);
  }
  physics(dt, op) {
    const g = this.rag; this.kdT += dt; muscles(this, g, dt);
    g.ops = op && !op.rag ? op.px.up(op.rig) : null; g.step(dt); if (!g.fell && Math.min(g.i('pelvis').x.y, g.i('spine_03').x.y) < .21) { g.fell = this.kdT; this.onFall?.(g.i('spine_03').x.y < .4 ? 1 : .6); } this.rig.curl.l = this.rig.curl.r = g.con ? .5 : .32; this.settleDown();
  }
  face(dt, F) {
    const x = this.expr, s = this.s, o = this.mood || {}; this.blinkT -= dt; if (this.blinkT < 0) { x.blink = 1; this.blinkT = 1.5 + Math.random() * 4; } x.blink = Math.max(0, x.blink - dt * 7); x.pain = Math.max(0, x.pain - dt * 1.3); x.jaw = Math.max(0, x.jaw - dt * 1.2); const out = this.out;
    this.b.setExpr({ blink: out ? 1 : clamp(x.blink + (s.rock > 0 ? .3 : 0) + (o.blink || 0)), pain: clamp(x.pain + (F?.sub && F.sub.by !== s.i ? .7 : 0) + (o.pain || 0)), jaw: clamp(x.jaw + this.tired * .3 * (.6 + .4 * Math.sin(this.t * 6)) + (out ? .35 : 0) + (o.jaw || 0)), brow: o.brow ?? .55, smile: o.smile || 0, up: o.up || 0, swellL: s.swell.l * .95, swellR: s.swell.r * .95 });
  }
  // ---------- cabelo comprido ----------
  setTails() { const b = this.b, r = b.rest; if (!(HAIRX[b.spec.hair]?.tail || /rabo|tran|long|cauda|coque|maria|viking|solto|dread/i.test(b.spec.hair || ''))) return; this.tails = ['tail1', 'tail2', 'tail3'].map((n, i) => ({ n, L: r[n].h.distanceTo(i < 2 ? r['tail' + (i + 2)].h : r[n].t.clone().add(V(0, -.07, 0))), d: (i < 2 ? r['tail' + (i + 2)].h.clone() : r[n].h.clone().add(V(0, -.08, 0))).sub(r[n].h).normalize(), p: null, v: V() })); }
  swing(dt) {
    if (!this.tails) return; const r = this.rig, H = SI.head, W = r.W[H]; let a = this.b.rest.tail1.h.clone().sub(this.b.rest.head.h).applyQuaternion(W).add(r.P[H]), pq = W.clone(); const hc = V(0, .10, 0).multiplyScalar(this.b.fit.g.head * this.b.fit.S).applyQuaternion(W).add(r.P[H]), hr = this.px.headR * 1.02, cr = this.px.caps[2], cc = V().addVectors(cr.a, cr.b).multiplyScalar(.5).applyQuaternion(r.W[3]).add(r.P[3]);
    for (const t of this.tails) { const rest = t.d.clone().applyQuaternion(W).multiplyScalar(t.L).add(a); if (!t.p || t.p.distanceTo(rest) > .5) { t.p = rest.clone(); t.v.set(0, 0, 0); } t.v.y -= 9.8 * dt * .8; t.v.addScaledVector(V().subVectors(rest, t.p), dt * 55).multiplyScalar(Math.exp(-dt * 5)).clampLength(0, 6); const o = t.p.clone(); t.p.addScaledVector(t.v, dt); for (const [c, R] of [[hc, hr], [cc, cr.r * 1.05]]) { const d = V().subVectors(t.p, c), l = d.length(); if (l < R) t.p.copy(c).addScaledVector(d, R / l); } if (t.p.y < .02) t.p.y = .02; const d = V().subVectors(t.p, a).normalize(); t.p.copy(a).addScaledVector(d, t.L); if (dt > 0) t.v.subVectors(t.p, o).divideScalar(Math.max(dt, .008)); const q = new THREE.Quaternion().setFromUnitVectors(t.d.clone().applyQuaternion(pq), d).multiply(pq); this.b.bones[t.n].quaternion.copy(pq.clone().invert()).multiply(q); pq = q; a = t.p; }
  }
  // ---------- quem não luta: árbitro e treinador parados ou andando ----------
  stand(dt, ctx) {
    const s = this.s, r = this.rig, p = this.p, k = this.k; if (this.calm) { const c = clipOf('em_pe'); sample('em_pe', (this.t * c.fps * .8) % (c.n - 1), p); } else { const n = 34, u = (this.t * 9) % (n * 2); sample('idle', 6 + (u > n ? n * 2 - u : u), p); } if (s.south) mirror(p); p.hip.x *= .25; p.hip.z *= .25; r.set(p);
    if (!this.feet) { this.hist.x = s.x; this.hist.z = s.z; } /* acabou de chegar aqui por corte de cena: o salto de lugar não é velocidade (as pernas esticavam atrás de um ponto a metros dali por um quadro) */
    const yq = yawQ(s.yaw), pos = V(s.x, 0, s.z), v = V(s.x - this.hist.x, 0, s.z - this.hist.z).multiplyScalar(1 / Math.max(dt, .001)).clampLength(0, 6); this.hist.x = s.x; this.hist.z = s.z; this.spd = lerp(this.spd, Math.min(3, v.length()), .2); const lv = v.clone().clampLength(0, 3).applyQuaternion(yq.clone().invert()); this.mvx = lerp(this.mvx || 0, lv.x, .12); this.mvz = lerp(this.mvz || 0, lv.z, .12); r.hip.y -= this.spd * .012 * k; for (const n of ['spine_01', 'spine_02', 'spine_03']) r.spin(SI[n], E(this.mvz * .017, 0, -this.mvx * .017)); r.xform(yq, pos); if (this.calm) { const S = this.show, y = S.yaw; S.yaw = s.yaw; S.gaze(.12, Math.sin(this.t * .7) * .05, 0, .85); S.yaw = y; } /* olha para a frente: o clipe parado deixa o queixo no peito */
    // pés plantados com passos
    const w2 = (x, z) => V(x, 0, z).applyQuaternion(yq).add(pos), other = { l: 'r', r: 'l' }; if (!this.feet) { this.feet = {}; for (const q of 'lr') { const h = this.home[q], g = w2(h.x, h.z), o = this.calm && this.snap && this.pw, i = SI['foot_' + q]; let y = s.yaw + h.yaw; if (o && Math.hypot(o.P[i].x - g.x, o.P[i].z - g.z) < .7) { g.set(o.P[i].x, 0, o.P[i].z); const d = V(0, 0, 1).applyQuaternion(o.W[i]); y = Math.atan2(d.x, d.z); } /* vem de uma pose: os pés continuam onde estavam e o resto é passo */ this.feet[q] = { p: g, yaw: y, st: 0, a: g.clone(), b: g.clone(), ya: 0, yb: 0 }; } }
    for (const q of 'lr') { const f = this.feet[q], h = this.home[q], tg = w2(h.x * k, h.z * k).addScaledVector(v, .2), ty = s.yaw + h.yaw, e = f.p.distanceTo(tg); if (e > 1.7) { f.p.copy(tg); f.yaw = ty; f.st = 0; } f.e = e + Math.abs(wrap(ty - f.yaw)) * .25; if (f.st > 0) { f.st += dt / clamp(.24 - this.spd * .035, .11, .24); f.b.lerp(tg, .5); f.yb = ty; if (f.st >= 1) { f.st = 0; f.p.copy(f.b); f.yaw = f.yb; f.y = 0; } else { const u = sm(0, 1, f.st); f.p.lerpVectors(f.a, f.b, u); f.yaw = f.ya + wrap(f.yb - f.ya) * u; f.y = Math.sin(Math.PI * f.st) * (.035 + this.spd * .02); } } }
    { const q = this.feet.l.e > this.feet.r.e ? 'l' : 'r', f = this.feet[q]; const os = this.feet[other[q]].st; if (!f.st && (!os || (this.spd > 1.4 && os > .55)) /* correndo, um pé sai antes de o outro pousar */ && f.e > .09) { f.st = .001; f.a.copy(f.p); f.b.copy(f.p); f.ya = f.yaw; f.yb = f.yaw; } }
    for (const q of 'lr') { const i = SI['thigh_' + q], f = this.feet[q], pole = r.P[i + 1].clone().add(V(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(.35)); const fi = i + 2, w0 = r.W[fi].clone(); r.limb(i, V(f.p.x, r.ankle + (f.y || 0), f.p.z), pole, 1); r.W[fi].copy(w0).slerp(yawQ(f.yaw).multiply(r.fix[fi]), .85); }
    r.fk(); if (ctx.relax) this.show.loose(yq, ctx.relax); r.fk(); if (this.calm) this.lower(dt); r.curl.l = r.curl.r = ctx.relax ? .3 : 1;
  }
  // ---------- poses livres: pélvis, coluna e membros por alvos (entradas, comemorações, banco do córner) ----------
  /** converte uma pose escrita em estado numérico */
  state(p) { const S = { hip: V(...p.hip), pel: p.pel.isQuaternion ? p.pel.clone() : E(p.pel[0] * rad, p.pel[1] * rad, p.pel[2] * rad), sp: V(...p.sp), nk: V(...(p.nk || [0, 0, 0])) }; for (const k of PTS) if (p[k]) S[k] = V(...p[k]); return S; }
  /** lê a pose atual como estado do par */
  grab(Q, O) { const r = this.rig, iQ = Q.clone().invert(), k = this.k, g = p => p.clone().sub(O).applyQuaternion(iQ).divideScalar(k), eu = (a, b) => { const e = new THREE.Euler().setFromQuaternion(a.clone().invert().multiply(b), 'YXZ'); return V(e.x / rad, e.y / rad, e.z / rad); }; const S = { hip: g(r.hip), pel: iQ.clone().multiply(r.W[0]), sp: eu(r.W[0], r.W[3]), nk: eu(r.W[3], r.W[5]) }; for (const s of 'lr') { S['h' + s] = g(r.P[SI['hand_' + s]]); S['e' + s] = g(r.P[SI['lowerarm_' + s]]); S['f' + s] = g(r.P[SI['foot_' + s]]); S['k' + s] = g(r.P[SI['calf_' + s]]); } return S; }
  /** mola: o corpo persegue a pose alvo com inércia */
  chase(S, T, w, dt) { const U = this.Vv || (this.Vv = {}); const g = (k, a, b, f) => { const v = U[k] || (U[k] = V()); const n = Math.ceil(dt / .009), h = dt / n; for (let i = 0; i < n; i++) { v.addScaledVector(V().subVectors(b, a), f * f * h).multiplyScalar(1 / (1 + 2 * f * h)); a.addScaledVector(v, h); } }; g('hip', S.hip, T.hip, w); g('sp', S.sp, T.sp, w); g('nk', S.nk, T.nk, w * 1.1); for (const k of PTS) { if (!T[k]) { delete S[k]; delete U[k]; continue; } if (!S[k]) { S[k] = T[k].clone(); continue; } g(k, S[k], T[k], /^[hf]/.test(k) ? w * 1.25 : w); } S.pel.slerp(T.pel, 1 - Math.exp(-w * .8 * dt)); return S; }
  free(S, Q, O) {
    const r = this.rig, k = this.k, W = r.W, g = a => a.clone().multiplyScalar(k).applyQuaternion(Q).add(O); r.hip.copy(g(S.hip)); W[0].copy(Q).multiply(S.pel); const st = E(S.sp.x * rad / 3, S.sp.y * rad / 3, S.sp.z * rad / 3); W[1].copy(W[0]).multiply(st); W[2].copy(W[1]).multiply(st); W[3].copy(W[2]).multiply(st); const nq = E(S.nk.x * rad / 2, S.nk.y * rad / 2, S.nk.z * rad / 2); W[4].copy(W[3]).multiply(nq); W[5].copy(W[4]).multiply(nq);
    for (const s of 'lr') { const i = SI['clavicle_' + s]; W[i].copy(W[3]).multiply(r.fix[i]); for (const a of ['upperarm_', 'lowerarm_', 'hand_', 'thigh_', 'calf_', 'foot_']) W[SI[a + s]].copy(/thigh|calf|foot/.test(a) ? W[0] : W[3]).multiply(r.fix[SI[a + s]]); } r.fk();
    for (const s of 'lr') { const h = S['h' + s], f = S['f' + s]; if (h) r.limb(SI['upperarm_' + s], g(h), S['e' + s] ? g(S['e' + s]) : r.P[SI['upperarm_' + s]].clone().add(V(s === 'l' ? .3 : -.3, -.3, -.1).applyQuaternion(W[3]))); if (f) r.limb(SI['thigh_' + s], g(f), g(S['k' + s] || V())); }
  }
  /** o ombro acompanha o braço: solto ele cai, erguido ele sobe. Muito clipe vem com o ombro encolhido; tira só o excesso e deixa o balanço */
  lower(dt) {
    const r = this.rig, F = V(0, 0, 1).applyQuaternion(r.W[3]), U = V(0, 1, 0).applyQuaternion(r.W[3]), S = this.sho ||= {}; let n = 0; for (const q of 'lr') {
      const i = SI['clavicle_' + q], a = r.P[i + 2].clone().sub(r.P[i + 1]).normalize(), c = r.P[i + 1].clone().sub(r.P[i]).normalize(), th = Math.acos(clamp(-a.dot(U), -1, 1)) / rad, is = Math.asin(clamp(c.dot(U), -1, 1)) / rad, d = Math.max(0, is - (th < 90 ? lerp(-11, 8, sm(25, 90, th)) : lerp(8, 32, sm(90, 160, th))));
      S[q] = S[q] == null ? d : lerp(S[q], d, 1 - Math.exp(-dt * 4)); if (S[q] > .3) { r.W[i].premultiply(new THREE.Quaternion().setFromAxisAngle(F, (q === 'l' ? -1 : 1) * S[q] * rad)); n = 1; }
    } if (n) r.fk(); return n;
  }
  sit(ctx) { const y = ctx.stool.yaw, Q = yawQ(y), O = V(ctx.stool.x, 0, ctx.stool.z), b = Math.sin(this.t * 5) * 2.5; this.free(this.state({ hip: [0, .56, 0], pel: [6, 0, 0], sp: [14 + b, 0, 0], nk: [4, Math.sin(this.t * .7) * 8, 0], hl: [.20, .69, .40], hr: [-.20, .69, .40], el: [.46, .84, .10], er: [-.46, .84, .10], fl: [.24, .08, .5], fr: [-.24, .08, .5], kl: [.3, .6, .9], kr: [-.3, .6, .9] }), Q, O); for (const q of 'lr') { const i = SI['foot_' + q]; this.rig.W[i].copy(yawQ(y + (q === 'l' ? .25 : -.25))).multiply(this.rig.fix[i]); } this.px.floor(this.rig); this.rig.curl.l = this.rig.curl.r = .5; this.feet = null; }
}
