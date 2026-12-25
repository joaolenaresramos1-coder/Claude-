// Animador: transforma o estado do motor em corpo. Mocap + IK + contato com lona, grade e rival + física nas quedas.
import * as THREE from 'three';
import { Pose, Rig, sample, clipOf, mirror, SI, NS, SEG } from './pose.js'; import { Ragdoll } from './ragdoll.js'; import { Proxy, part } from './proxy.js'; import { Show } from './show.js'; import { clamp, lerp } from '../core/rng.js'; import { STANDP } from '../sim/data.js'; import { GP, SP, TD, UPS } from './grapple.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), rad = Math.PI / 180, yawQ = a => new THREE.Quaternion().setFromAxisAngle(Y, a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const LIMB = { hand: 'upperarm_', elbow: 'upperarm_', foot: 'thigh_', knee: 'thigh_' }, PTS = ['hl', 'hr', 'el', 'er', 'fl', 'fr', 'kl', 'kr'];
const STUB = { x: 0, z: 0, yaw: 0, fat: 0, act: null, rock: 0, lean: { x: 0, y: 0, b: 0 }, block: 0, swell: { l: 0, r: 0 }, legHurt: () => 0, south: false, i: 0, stun: 0 };
export class FighterView {
  constructor(body, sim) {
    this.b = body; this.s = sim || { ...STUB }; this.rig = new Rig(body); this.px = new Proxy(body); this.p = new Pose(); this.p2 = new Pose(); this.t = Math.random() * 9; this.feet = null; this.k = this.rig.leg / .86; this.bl = 0; this.bh = 0; this.rs = { h: V(), hv: V(), t: V(), tv: V(), d: 0, dv: 0 }; this.expr = { pain: 0, jaw: 0, blink: 0 }; this.blinkT = 2; this.snap = null; this.mode = ''; this.rag = null; this.up = null; this.lead = this.s.south ? 'r' : 'l'; this.rear = this.s.south ? 'l' : 'r'; this.sway = 0; this.tired = 0; this.spd = 0; this.pw = null; this.S = null; this.pt = V(); this.tails = null; this.mood = null; this.gy = 0;
    this.home = this.stanceFeet(); this.hist = { x: this.s.x, z: this.s.z }; this.show = new Show(this); this.setTails();
  }
  side(s) { return s === 'L' ? this.lead : this.rear; }
  stanceFeet() { sample(this.calm ? 'em_pe' : 'idle', this.calm ? 0 : 12, this.p); if (this.s.south) mirror(this.p); this.p.hip.x = this.p.hip.z = 0; this.rig.set(this.p); const o = {}; for (const s of 'lr') { const f = this.rig.P[SI['foot_' + s]]; o[s] = { x: f.x * .92, z: f.z * .86, yaw: this.footYaw(s) }; } return o; }
  footYaw(s) { const d = V(0, 0, 1).applyQuaternion(this.rig.W[SI['foot_' + s]]); return Math.atan2(d.x, d.z); }
  blend(dur = .3) { this.snap = { q: this.rig.W.map(q => q.clone()), hip: this.rig.hip.clone(), t: 0, dur }; }
  // ---------- impacto e queda ----------
  hitReact(e) {
    const m = clamp(e.dm / 7, .15, 1.7) * (e.why === 'hit' ? 1 : .3), s = (e.side === 'L' ? 1 : -1) * (this.s.south ? -1 : 1), r = this.rs; if (e.tgt === 'head') { const up = /^up/.test(e.s), hk = /hook|hk|Hook|elbow|Elbow/.test(e.s); r.hv.x -= (up ? 17 : hk ? 4 : 11) * m; r.hv.y += (hk ? -19 : -5) * m * s; r.hv.z += (hk ? 9 : 2) * m * s; r.tv.x -= 4 * m; r.tv.y += -5 * m * s; } else if (e.tgt === 'body') { r.tv.x += 11 * m; r.hv.x += 5 * m; r.dv += .8 * m; } else { r.dv += 1.5 * m; r.tv.z += 5 * m * s; }
    if (e.why === 'hit') { this.expr.pain = Math.min(1, this.expr.pain + .35 + m * .5); this.expr.jaw = Math.min(.7, this.expr.jaw + m * .3); this.expr.blink = 1; }
  }
  /** queda física. o: {s golpe, side, tgt, dm, out: apagou} ; dir: de quem bateu para quem caiu */
  fall(e, dir, op) {
    const g = this.rag = new Ragdoll(this.rig, this.px, this.s.def?.kg || 77, this.pw), p = clamp((e.dm || 7) / 7.5, .7, 1.9), s = (e.side === 'L' ? 1 : -1) * (this.s.south ? -1 : 1), rt = V(dir.z, 0, -dir.x), up = V(0, 1, 0), D = k => dir.clone().multiplyScalar(k), R = k => rt.clone().multiplyScalar(k), id = e.s || '', T = e.tgt; this.up = null; this.S = null; this.snap = null; this.out = !!e.out; g.op = op; const conscious = !e.out; g.all(D(.35));
    // eixo de queda: rt aponta para a direita de quem bate; s: lado do golpe
    if (T === 'leg') { g.hit('calf_l', R(-2.4 * s)); g.hit('calf_r', R(-2.4 * s)); g.hit('spine_03', R(.9 * s)); g.tone = .3; }
    else if (T === 'body') { g.hit('pelvis', D(1.1).add(V(0, -.4, 0))); g.hit('head', D(-1.2)); g.hit('spine_03', D(-.4)); g.tone = .34; }
    else if (/^hk/.test(id)) { g.hit('head', R(-3.6 * p * s).add(D(.6)), up.clone().multiplyScalar(-9 * s)); g.hit('spine_03', R(-1.7 * p * s).add(D(.5))); g.hit('upperarm_l', R(-1.1 * p * s)); g.hit('upperarm_r', R(-1.1 * p * s)); g.hit('spine_02', R(-.6 * p * s)); }
    else if (/hook|Hook|bow/.test(id)) { g.hit('head', R(-2.6 * p * s).add(D(1.1)), up.clone().multiplyScalar(-14 * s)); g.hit('spine_03', R(-.9 * p * s).add(D(.9 * p)), up.clone().multiplyScalar(-4.5 * s)); g.hit('pelvis', R(.5 * s)); }
    else if (/^up/.test(id)) { g.hit('head', D(2.2 * p).add(V(0, 1.7, 0)), rt.clone().multiplyScalar(9)); g.hit('spine_03', D(1.4 * p).add(V(0, .7, 0)), rt.clone().multiplyScalar(3)); }
    else { g.hit('head', D(2.9 * p).add(R(-.5 * s)), rt.clone().multiplyScalar(8)); g.hit('spine_03', D(1.5 * p), rt.clone().multiplyScalar(2.4)); g.hit('spine_02', D(.6)); }
    g.tone = conscious ? .30 : .16; g.dec = conscious ? .55 : .035; g.con = conscious; g.T = T; this.kdT = 0; this.expr.pain = 1; this.expr.jaw = .6;
  }
  /** levanta sozinho (vindo do chão físico ou da luta agarrada), terminando em x,z,yaw */
  rise(dur = 2, to = null) {
    const g = this.rag, lie = g ? g.lying : 'costas', r = this.rig, U = UPS[lie], u = U[(Math.random() * U.length) | 0], c = clipOf(u.c); sample(u.c, u.a, this.p); r.capture(this.p2); const ax = q => { const v = V(0, 1, 0).applyQuaternion(q); return Math.atan2(v.x, v.z); }; const yb = ax(r.W[3]), yc = ax(this.p.q[3]); const y0 = wrap(yb - yc), h0 = this.p.hip.clone().multiplyScalar(this.k * .86).applyQuaternion(yawQ(y0)); this.up = { c: u.c, a: u.a, b: Math.min(u.b, c.n - 1), t: 0, dur, y0, px: r.hip.x - h0.x, pz: r.hip.z - h0.z, to }; this.blend(.45); this.rag = null; this.feet = null; this.S = null; this.out = false; return { x: r.hip.x, z: r.hip.z };
  }
  rising(dt) {
    const u = this.up, r = this.rig, s = this.s; u.t += dt; const k = clamp(u.t / u.dur), f = lerp(u.a, u.b, k < .5 ? k * 1.06 : lerp(.53, 1, (k - .5) / .5)); sample(u.c, f, this.p); r.set(this.p); const w = sm(.35, 1, k), ty = u.to ? u.to.yaw : s.yaw, yq = yawQ(u.y0 + wrap(ty - u.y0) * w); const h = V(this.p.hip.x, 0, this.p.hip.z).multiplyScalar(this.rig.leg), o = h.clone().applyQuaternion(yq); let X = u.px + o.x, Z = u.pz + o.z; const tx = u.to ? u.to.x : s.x, tz = u.to ? u.to.z : s.z; X = lerp(X, tx, w); Z = lerp(Z, tz, w); r.xform(yq, V(X - o.x, 0, Z - o.z)); this.px.floor(r); r.curl.l = r.curl.r = .5; if (k >= 1) { this.up = null; this.blend(.35); this.feet = null; this.mode = ''; }
  }
  springs(dt) { const r = this.rs, k = 130, c = 15; for (const [p, v] of [[r.h, r.hv], [r.t, r.tv]]) { v.addScaledVector(p, -k * dt).multiplyScalar(Math.exp(-c * dt)); p.addScaledVector(v, dt); p.clampLength(0, 1.0); } r.dv += (-r.d * 90) * dt; r.dv *= Math.exp(-11 * dt); r.d = clamp(r.d + r.dv * dt, -.05, .26); }
  // ---------- quadro ----------
  /** F: luta, op: outro FighterView */
  update(dt, F, op, ctx = {}) {
    const s = this.s, r = this.rig; this.t += dt; dt = Math.min(dt, .05); this.springs(dt); this.tired = lerp(this.tired, s.fat, .05);
    if (!this.pw) this.pw = { W: r.W.map(q => q.clone()), P: r.P.map(p => p.clone()) }; else { r.W.forEach((q, i) => this.pw.W[i].copy(q)); r.P.forEach((p, i) => this.pw.P[i].copy(p)); }
    const gr = F && F.mode === 'grap' && !this.show.on; let m = this.show.on ? 'show' : this.rag && !gr ? 'rag' : this.up ? 'up' : ctx.stool ? 'stool' : gr ? (STANDP.includes(F.pos) && !F.drop ? 'cl' : 'gr') : 'stand';
    if (m !== this.mode) { const p = this.mode; if (m === 'gr') { this.enterGround(F, op); this.snap = null; } else if (p && m !== 'rag' && m !== 'up' && m !== 'show') this.blend(p === 'gr' ? .8 : p === 'cl' || m === 'cl' ? .34 : .3); this.wasG = p === 'gr' && m === 'stand' ? (F && F.lastTop === s.i ? 1 : 2) : 0; this.mode = m; if (m === 'stand' || m === 'cl') this.feet = null; }
    if (m === 'rag') this.physics(dt, op); else if (m === 'up') this.rising(dt); else if (m === 'show') this.show.step(dt, F, op); else if (m === 'stool') this.sit(ctx); else if (m === 'gr') this.ground(F, op, dt); else this.stand(F, op, dt, ctx);
    if (this.snap && m !== 'rag') { const n = this.snap; n.t += dt; const k = sm(0, 1, n.t / n.dur); if (k >= 1) { this.snap = null; this.wasG = 0; } else { for (let i = 0; i < NS; i++) { const q = r.W[i], c = q.clone(); q.copy(n.q[i]).slerp(c, k); } const h = r.hip.clone(); r.hip.copy(n.hip).lerp(h, k); r.fk(); if (this.wasG) { const b = Math.sin(Math.PI * k); r.spin(1, new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0).applyQuaternion(yawQ(s.yaw)), b * .45)); if (this.wasG === 2 && k < .7) { const q = this.rear, a = SI['upperarm_' + q]; r.ik(a, V(r.P[a].x, .06, r.P[a].z).add(V(0, 0, -.1).applyQuaternion(yawQ(s.yaw))), sm(0, .12, k) * (1 - sm(.4, .7, k))); r.fk(); } } if (m === 'show') { if (r.hip.y - this.show.y < .75 * r.leg) this.show.ground(); } else if (r.hip.y < .75 * r.leg || this.wasG) this.px.floor(r); } }
    this.fpk = lerp(this.fpk || 0, ctx.fp && m === 'stand' ? 1 : 0, 1 - Math.exp(-dt * 12)); if (this.fpk > .02) this.fpHands(this.fpk);
    r.apply(); this.face(dt, F); this.swing(dt);
  }
  physics(dt, op) {
    const g = this.rag; this.kdT += dt; g.tone = Math.max(g.con ? .05 : .012, g.tone * Math.exp(-dt / (g.con ? .5 : .10))); if (g.con) { // consciente: dobra as pernas, apoia as mãos e protege a cabeça
      if (!g.goalSet) { const r2 = this.rig, W = r2.W.map(q => q.clone()), h = r2.hip.clone(), Q = yawQ(this.s.yaw); this.free(this.state(g.T === 'body' ? { hip: [0, .5, 0], pel: [38, 0, 0], sp: [55, 0, 0], nk: [35, 0, 0], hl: [.06, .52, .34], hr: [-.06, .5, .34], el: [.35, .5, .2], er: [-.35, .5, .2], fl: [.15, .1, -.2], fr: [-.15, .1, -.25], kl: [.22, .2, .5], kr: [-.22, .2, .45] } : { hip: [0, .3, 0], pel: [-30, 0, 0], sp: [35, 0, 0], nk: [30, 0, 0], hl: [.42, .05, -.25], hr: [-.42, .05, -.25], el: [.6, .3, -.4], er: [-.6, .3, -.4], fl: [.22, .08, .75], fr: [-.2, .08, .65], kl: [.25, .6, .45], kr: [-.25, .6, .4] }), Q, V()); g.setGoal(r2); r2.W.forEach((q, i) => q.copy(W[i])); r2.hip.copy(h); r2.fk(); g.goalSet = 1; } g.tones = { head: 1.5 }; }
    g.ops = op && !op.rag ? op.px.up(op.rig) : null; g.step(dt); this.rig.curl.l = this.rig.curl.r = g.con ? .5 : .32;
  }
  face(dt, F) {
    const x = this.expr, s = this.s, o = this.mood || {}; this.blinkT -= dt; if (this.blinkT < 0) { x.blink = 1; this.blinkT = 1.5 + Math.random() * 4; } x.blink = Math.max(0, x.blink - dt * 7); x.pain = Math.max(0, x.pain - dt * 1.3); x.jaw = Math.max(0, x.jaw - dt * 1.2); const out = this.out;
    this.b.setExpr({ blink: out ? 1 : clamp(x.blink + (s.rock > 0 ? .3 : 0) + (o.blink || 0)), pain: clamp(x.pain + (F?.sub && F.sub.by !== s.i ? .7 : 0) + (o.pain || 0)), jaw: clamp(x.jaw + this.tired * .3 * (.6 + .4 * Math.sin(this.t * 6)) + (out ? .35 : 0) + (o.jaw || 0)), brow: o.brow ?? .55, smile: o.smile || 0, up: o.up || 0, swellL: s.swell.l * .95, swellR: s.swell.r * .95 });
  }
  // ---------- cabelo comprido ----------
  setTails() { const b = this.b, r = b.rest; if (!/rabo|tran|long|cauda|coque|maria|viking|solto|dread/i.test(b.spec.hair || '')) return; this.tails = ['tail1', 'tail2', 'tail3'].map((n, i) => ({ n, L: r[n].h.distanceTo(i < 2 ? r['tail' + (i + 2)].h : r[n].t.clone().add(V(0, -.07, 0))), d: (i < 2 ? r['tail' + (i + 2)].h.clone() : r[n].h.clone().add(V(0, -.08, 0))).sub(r[n].h).normalize(), p: null, v: V() })); }
  swing(dt) {
    if (!this.tails) return; const r = this.rig, H = SI.head, W = r.W[H]; let a = this.b.rest.tail1.h.clone().sub(this.b.rest.head.h).applyQuaternion(W).add(r.P[H]), pq = W.clone(); const hc = V(0, .10, 0).multiplyScalar(this.b.fit.g.head * this.b.fit.S).applyQuaternion(W).add(r.P[H]), hr = this.px.headR * 1.02, cr = this.px.caps[2], cc = V().addVectors(cr.a, cr.b).multiplyScalar(.5).applyQuaternion(r.W[3]).add(r.P[3]);
    for (const t of this.tails) { const rest = t.d.clone().applyQuaternion(W).multiplyScalar(t.L).add(a); if (!t.p || t.p.distanceTo(rest) > .5) { t.p = rest.clone(); t.v.set(0, 0, 0); } t.v.y -= 9.8 * dt * .8; t.v.addScaledVector(V().subVectors(rest, t.p), dt * 55).multiplyScalar(Math.exp(-dt * 5)).clampLength(0, 6); const o = t.p.clone(); t.p.addScaledVector(t.v, dt); for (const [c, R] of [[hc, hr], [cc, cr.r * 1.05]]) { const d = V().subVectors(t.p, c), l = d.length(); if (l < R) t.p.copy(c).addScaledVector(d, R / l); } if (t.p.y < .02) t.p.y = .02; const d = V().subVectors(t.p, a).normalize(); t.p.copy(a).addScaledVector(d, t.L); if (dt > 0) t.v.subVectors(t.p, o).divideScalar(Math.max(dt, .008)); const q = new THREE.Quaternion().setFromUnitVectors(t.d.clone().applyQuaternion(pq), d).multiply(pq); this.b.bones[t.n].quaternion.copy(pq.clone().invert()).multiply(q); pq = q; a = t.p; }
  }
  // ---------- em pé ----------
  strikeClip(A) { const c = clipOf(A.s.clip); if (!c || c.hit === undefined) return null; const T = A.t * A.sp, h = A.s.hit, e = A.s.end; return { T, f: T < h ? lerp(0, c.hit, Math.pow(T / h, .92)) : lerp(c.hit, c.n - 1, (T - h) / (e - h)) }; }
  stand(F, op, dt, ctx) {
    const s = this.s, r = this.rig, p = this.p, k = this.k, A = s.act; const span = 34, u = (this.t * (9 + this.spd * 4)) % (span * 2), fr = 6 + (u > span ? span * 2 - u : u); if (this.calm) { const c = clipOf('em_pe'); sample('em_pe', (this.t * c.fps * .8) % (c.n - 1), p); } else sample('idle', fr, p); if (s.south) mirror(p); p.hip.x *= .25; p.hip.z *= .25;
    let wt = 0, sc = null; if (A && A.k === 'str') { sc = this.strikeClip(A); if (sc) { wt = sm(0, .09, sc.T) * (1 - sm(A.s.end - .2, A.s.end, sc.T)); if (A.feint) wt *= 1 - sm(A.s.hit * .6, A.s.hit, sc.T); sample(A.s.clip, sc.f, this.p2); if (s.south) mirror(this.p2); this.p2.hip.x *= .3; this.p2.hip.z = clamp(this.p2.hip.z * .45, -.1, .22); p.lerp(this.p2, wt); } }
    r.set(p); const rock = s.rock > 0 ? 1 : 0; this.sway = lerp(this.sway, rock, .06);
    // esquivas, agachamento e reação aos golpes
    const L = s.lean, tdk = A && A.k === 'td' ? sm(.05, .38, A.t * A.sp) * (1 - sm(.6, .95, A.t * A.sp)) : 0; const yq = yawQ(s.yaw), pos = V(s.x, 0, s.z), v = V(s.x - this.hist.x, 0, s.z - this.hist.z).multiplyScalar(1 / Math.max(dt, .001)); this.hist.x = s.x; this.hist.z = s.z; this.spd = lerp(this.spd, Math.min(3, v.length()), .2); const lv = v.clone().clampLength(0, 3).applyQuaternion(yq.clone().invert()); this.mvx = lerp(this.mvx || 0, lv.x, .12); this.mvz = lerp(this.mvz || 0, lv.z, .12);
    let drop = L.y * .27 + this.rs.d + this.sway * .05 + tdk * .42 + this.tired * .035 + s.legHurt() * .02 + this.spd * .012, lean = L.y * .55 - L.b * .5 + tdk * .85 + this.rs.t.x * .55 + this.tired * .1 + this.mvz * .05 + Math.sin(this.t * lerp(2, 6, this.tired)) * lerp(.008, .03, this.tired), side = -L.x * .5 - this.mvx * .05 + this.rs.t.z * .4 + Math.sin(this.t * 2.3) * .1 * this.sway, tw = this.rs.t.y * .4 + Math.cos(this.t * 1.9) * .1 * this.sway;
    r.hip.y -= drop * k; r.hip.x += L.x * .1 * k; r.hip.z += (-L.b * .12 - lean * .05) * k; for (const [n, w] of [['spine_01', .34], ['spine_02', .33], ['spine_03', .33]]) r.spin(SI[n], E(lean * w, tw * w, side * w));
    r.xform(yq, pos); const cl = F && F.mode === 'grap' && op; if (cl) this.clinch(F, op, yq);
    // pés plantados com passos
    const w2 = (x, z) => V(x, 0, z).applyQuaternion(yq).add(pos);
    if (!this.feet) { this.feet = {}; for (const q of 'lr') { const h = this.home[q], g = w2(h.x, h.z); this.feet[q] = { p: g, yaw: s.yaw + h.yaw, st: 0, a: g.clone(), b: g.clone(), ya: 0, yb: 0 }; } }
    const kickS = A && A.k === 'str' && (A.s.limb === 'foot' || A.s.limb === 'knee') ? this.side(A.side) : null; const other = { l: 'r', r: 'l' }; for (const q of 'lr') { const f = this.feet[q], h = this.home[q], tg = w2(h.x * k, h.z * k).addScaledVector(v, .2), ty = s.yaw + h.yaw; const dy = wrap(ty - f.yaw); const e = f.p.distanceTo(tg); if (e > 1.2) { f.p.copy(tg); f.yaw = ty; f.st = 0; } f.e = e + Math.abs(dy) * .25;
      if (f.st > 0) { f.st += dt / clamp(.24 - this.spd * .035, .11, .24); f.b.lerp(tg, .5); f.yb = ty; if (f.st >= 1) { f.st = 0; f.p.copy(f.b); f.yaw = f.yb; f.y = 0; } else { const u = sm(0, 1, f.st); f.p.lerpVectors(f.a, f.b, u); f.yaw = f.ya + wrap(f.yb - f.ya) * u; f.y = Math.sin(Math.PI * f.st) * (.035 + this.spd * .02) * (1 - s.legHurt() * .5); } } }
    if (!kickS) { const q = this.feet.l.e > this.feet.r.e ? 'l' : 'r', f = this.feet[q]; if (!f.st && !this.feet[other[q]].st && f.e > .09) { f.st = .001; f.a.copy(f.p); f.b.copy(f.p); f.ya = f.yaw; f.yb = f.yaw; } }
    for (const q of 'lr') { const i = SI['thigh_' + q], f = this.feet[q]; const kw = q === kickS ? 1 - wt : 1; if (kw < .02) continue; const pole = r.P[i + 1].clone().add(V(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(.35)); r.ik(i, V(f.p.x, r.ankle + (f.y || 0), f.p.z), kw, pole); const fi = SI['foot_' + q], fq = yawQ(f.yaw).multiply(r.fix[fi]); r.W[fi].slerp(fq, kw * .85); }
    r.fk();
    // braços: bloqueio, cansaço, mira
    this.bh = lerp(this.bh, s.block === 1 ? 1 : 0, 1 - Math.exp(-dt * 20)); this.bl = lerp(this.bl, s.block === 2 ? 1 : 0, 1 - Math.exp(-dt * 20)); const hd = r.P[SI.head], hq = r.W[SI.head], hr = this.px.headR; const loc = (x, y, z) => V(x, y, z).applyQuaternion(hq).add(hd);
    if (!cl) for (const q of 'lr') { const sg = q === 'l' ? 1 : -1, ai = SI['upperarm_' + q]; const act = A && A.k === 'str' && A.s.limb !== 'foot' && this.side(A.side) === q ? wt : 0; if (this.bh > .02 && !act) r.ik(ai, loc(sg * hr * .72, hr * .10, hr * 1.42), this.bh, r.P[SI.spine_03].clone().add(V(sg * .22, -.12, .2).applyQuaternion(yq))); if (this.bl > .02 && !act) { const c = r.P[SI.spine_02]; r.ik(ai, c.clone().add(V(sg * .12, .16, .29).multiplyScalar(k).applyQuaternion(yq)), this.bl, c.clone().add(V(sg * .4, -.1, .1).applyQuaternion(yq))); } if (this.tired > .45 && !act) r.ik(ai, r.P[ai + 2].clone().add(V(0, -.16 * (this.tired - .45), 0)), 1); if (tdk > .02 && op) { const T = op.rig.P[SI['calf_' + (q === 'l' ? 'r' : 'l')]].clone().add(V(sg * .08, .12, 0).applyQuaternion(yq)); r.ik(ai, T, tdk * .9, r.P[ai].clone().add(V(sg * .3, -.3, 0).applyQuaternion(yq))); } }
    if (A && A.k === 'str' && op && wt > 0 && !A.feint) this.aim(A, sc.T, op, yq, F);
    if (ctx.relax) this.show.loose(yq, ctx.relax); else if (!cl) this.look(op, .75);
    r.spin(SI.head, E(this.rs.h.x * .75, this.rs.h.y * .85, this.rs.h.z * .7).premultiply(yq).multiply(yq.clone().invert())); r.fk(); r.curl.l = r.curl.r = cl || ctx.relax ? .3 : 1;
    if (cl && this.s.i === F.top) part(r, this.px, op.rig, op.px, { move: 1, legs: false, limbs: 0, max: .12, tol: .03 });
  }
  /** primeira pessoa: gira o antebraço para a câmera ver as costas da luva, e não a palma */
  fpHands(w) {
    const r = this.rig, H = SI.head, eye = V(0, .13, -.05).multiplyScalar(this.px.headR / .11).applyQuaternion(r.W[H]).add(r.P[H]);
    for (const q of 'lr') { const i = SI['lowerarm_' + q], ax = r.P[i + 1].clone().sub(r.P[i]).normalize(), flat = v => v.addScaledVector(ax, -v.dot(ax)).normalize(), n = flat(r.back(q).applyQuaternion(r.W[i + 1])), t = flat(eye.clone().sub(r.P[i + 1])), a = Math.atan2(n.clone().cross(t).dot(ax), n.dot(t)); r.W[i + 1].premultiply(new THREE.Quaternion().setFromAxisAngle(ax, clamp(a * .78, -1.7, 1.7) * w)); }
    r.fk();
  }
  look(op, w) { if (!op) return; const r = this.rig, h = SI.head, t = op.rig.P[h].clone().add(V(0, .06, 0)).sub(r.P[h].clone().add(V(0, .06, 0))).normalize(), c = V(0, -.04, 1).normalize().applyQuaternion(r.W[h]); const q = new THREE.Quaternion().setFromUnitVectors(c, t); const a = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (a > 1.4) return; r.spin(h, new THREE.Quaternion().slerp(q, w)); }
  /** ponto da superfície do rival onde o golpe encosta, com a normal que aponta para dentro dele */
  target(A, op, yq, from) {
    const o = op.rig, sg = this.side(A.side) === 'l' ? 1 : -1, ty = A.s.type, C = op.px.caps, rot = v => v.applyQuaternion(yq), w = (c, u) => V().lerpVectors(c.a, c.b, u).applyQuaternion(o.W[c.s]).add(o.P[c.s]); let c, r, n; const hk = /hook|kick/.test(ty) || A.s.limb === 'elbow';
    if (A.s.tgt === 'head') { const h = C.find(x => x.k === 'H'); c = w(h, ty === 'up' ? .0 : .32); r = h.r; n = ty === 'up' ? rot(V(-sg * .1, .8, .6)) : hk ? rot(V(-sg * .84, 0, .54)) : c.clone().sub(from).setY(0); }
    else if (A.s.tgt === 'body') { const h = C[hk ? 1 : ty === 'push' ? 1 : 2]; c = w(h, .5); if (!hk && ty !== 'push') c.y -= .10; r = h.r; if (hk) { c.add(rot(V(sg * h.b.x * .9, .02, 0))); n = rot(V(-sg * .8, .05, .6)); } else n = c.clone().sub(from).setY(0); }
    else { const near = o.P[SI.calf_l].distanceTo(this.rig.P[0]) < o.P[SI.calf_r].distanceTo(this.rig.P[0]) ? 'l' : 'r', h = C.find(x => x.s === SI['thigh_' + near]); c = w(h, .62); r = h.r; n = rot(V(-sg * .75, 0, .66)); }
    n.normalize(); return { c, n, p: c.clone().addScaledVector(n, -r), r };
  }
  aim(A, T, op, yq, F) {
    const r = this.rig, s = A.s, q = this.side(A.side), h = s.hit, w = sm(h * .4, h, T) * (1 - sm(h + .05, h + .22, T)); if (w <= .01) return; const i = SI[LIMB[s.limb] + q], root = r.P[i], tg = this.target(A, op, yq, root), f = this.px.fist[q];
    if (s.limb === 'hand') {
      const str = s.type === 'str', hd = V().copy(f.c).applyQuaternion(r.W[i + 1]).normalize(); if (str) hd.lerp(tg.n, .8).normalize(); const goal = tg.p.clone().addScaledVector(tg.n, -f.r * .82).addScaledVector(hd, -f.c.length()); let pole;
      if (str) { const d = goal.clone().sub(root), lack = clamp((r.off[i + 1].length() + r.off[i + 2].length()) * .93 - d.length(), 0, .24) * w; if (lack > .005) { const e = d.clone().setY(0).normalize(); r.spin(SI.spine_01, new THREE.Quaternion().setFromAxisAngle(V(e.z, 0, -e.x), -lack / .5)); } pole = r.P[i].clone().add(V(q === 'l' ? .16 : -.16, -.42, .06).applyQuaternion(yq)); }
      r.ik(i, goal, w * .96, pole); r.W[i + 2].slerp(r.W[i + 1].clone(), w * .8);
    }
    else if (s.limb === 'elbow') r.ik(i, r.P[SI.spine_03].clone().add(V(q === 'l' ? -.05 : .05, .12, .3).applyQuaternion(yq)), w, tg.p.clone().add(V(0, .05, 0)));
    else if (s.limb === 'foot') { const push = s.type === 'push', d = tg.c.clone().sub(root).normalize(); r.ik(i, push ? tg.p.clone().addScaledVector(tg.n, -.07) : tg.p.clone().addScaledVector(d, .07).addScaledVector(tg.n, -.045), w * .92, push ? undefined : r.P[i + 1].clone().add(V(0, .05, 0))); }
    else this.knee(i, q, tg.p, w, yq); r.fk();
  }
  knee(i, q, tp, w, yq) { const r = this.rig, a = r.P[i], d = tp.clone().sub(a).normalize(), kn = a.clone().addScaledVector(d, r.off[i + 1].length()), foot = kn.clone().add(V(0, -.36, -.16).multiplyScalar(this.k).applyQuaternion(yq)); r.limb(i, foot, kn.clone().add(d.multiplyScalar(.4)), w); }
  clinch(F, op, yq) {
    const r = this.rig, o = op.rig, top = F.isTop(this.s), A = this.s.act, k = this.k, P = F.pos; const T = A?.k === 'str' ? A.t * A.sp : 0, w = A?.k === 'str' ? sm(0, A.s.hit, T) * (1 - sm(A.s.hit + .05, A.s.end, T)) : 0, tr = F.tr && F.tr.by === this.s.i ? Math.sin(clamp(F.tr.t / F.tr.dur) * Math.PI) : 0, wob = Math.sin(this.t * 2.1) * .05 + tr * .18;
    const bow = P === 'thai' && !top ? .55 : P === 'cback' ? (top ? .12 : .3) : .24; for (const n of ['spine_01', 'spine_02', 'spine_03']) r.spin(SI[n], E(bow / 3, wob / 3, wob / 4).premultiply(yq).multiply(yq.clone().invert())); r.hip.y -= (.05 + tr * .06) * k; r.fk(); if (P === 'cback' && !top) { r.spin(0, yawQ(Math.PI)); r.fk(); }
    for (const q of 'lr') { const sg = q === 'l' ? 1 : -1, i = SI['upperarm_' + q], L = (x, y, z) => V(x, y, z).applyQuaternion(yq); let t; const on = o.P[SI.neck_01], oc = o.P[SI.spine_03]; if (P === 'thai' && top) t = on.clone().add(L(sg * -.03, .09, .10)); else if (P === 'cback' && top) t = o.P[SI.spine_01].clone().add(L(sg * -.05, .04, .20)); else if (P === 'cback') t = r.P[SI.spine_01].clone().add(L(-sg * .1, .05, -.22)); else if (q === this.lead) t = on.clone().add(L(sg * .08, .04, .12)); else t = oc.clone().add(L(sg * .19, -.08, .15)); r.ik(i, t, .92, r.P[i].clone().add(L(sg * .45, -.35, .05))); if (w > 0 && A.s.limb !== 'knee' && this.side(A.side) === q) { const tg = this.target(A, op, yq, r.P[i]); if (A.s.limb === 'elbow') r.ik(i, r.P[SI.spine_03].clone().add(L(-sg * .12, .16, .22)), w, tg.p.clone().add(L(sg * .1, .1, 0))); else { const back = r.P[i].clone().add(L(sg * .22, -.3, -.12)), u = sm(A.s.hit * .5, A.s.hit, T); r.ik(i, back.lerp(tg.p, u), w); } } }
    r.fk(); if (w > 0 && A.s.limb === 'knee') { const q = this.side(A.side), i = SI['thigh_' + q]; this.knee(i, q, this.target(A, op, yq, r.P[i]).p, w, yq); }
  }
  // ---------- solo e poses livres: pélvis, coluna e membros por alvos, no referencial do par ----------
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
  /** referencial do par no chão: longe da grade e virado para a cabeça de quem está por baixo */
  frame(F) { const G = F.G; return { Q: yawQ(G.yaw), O: V(G.x, 0, G.z) }; }
  enterGround(F, op) {
    const me = F.isTop(this.s) ? this : op, bt = me === this ? op : this; if (!F.G) { const a = me.s, b = bt.s, rg = bt.rag; let yaw = Math.atan2(b.x - a.x, b.z - a.z), x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; if (rg) { const h = V(0, 1, 0).applyQuaternion(rg.i('spine_03').q); if (Math.hypot(h.x, h.z) > .3) yaw = Math.atan2(h.x, h.z); x = bt.rig.hip.x; z = bt.rig.hip.z; } const l = Math.hypot(x, z), m = Math.min(1, 3.25 / (l || 1)); F.G = { x, z, yaw, tx: x * m, tz: z * m }; }
    this.S = null; this.Vv = null; this.rag = null; this.up = null; this.out = false;
  }
  ground(F, op, dt) {
    const s = this.s, r = this.rig, top = F.isTop(s), A = s.act, P = STANDP.includes(F.pos) ? 'guard' : F.pos, t = this.t; if (!F.G) { this.enterGround(F, op); op.S = null; } const G = F.G; if (top) { const q = 1 - Math.exp(-dt * 5); G.x += (G.tx - G.x) * q; G.z += (G.tz - G.z) * q; const c = V(0, 0, .25).applyQuaternion(yawQ(G.yaw)); s.x = G.x - c.x; s.z = G.z - c.z; op.s.x = G.x + c.x; op.s.z = G.z + c.z; s.yaw = G.yaw; op.s.yaw = wrap(G.yaw + Math.PI); F.lastTop = s.i; }
    const { Q, O } = this.frame(F), L = (x, y, z) => V(x, y, z).applyQuaternion(Q), w1 = Math.sin(t * 1.7), w2 = Math.sin(t * 1.1 + 1), tr = F.tr ? Math.sin(clamp(F.tr.t / F.tr.dur) * Math.PI) * (F.tr.by === s.i ? 1 : .6) : 0; if (!this.S) this.S = this.grab(Q, O);
    let g = GP[P][top ? 0 : 1](w1, w2, tr), w = 9, D = F.drop; if (F.sub) { const u = F.sub, sp = SP[u.id]?.[u.by === s.i ? 0 : 1]; if (sp) g = { ...g, ...sp(w1, w2, u.p / 100) }; w = 7; } if (D && TD[D.kind]) { const u = D.t / D.dur, K = TD[D.kind][top ? 0 : 1]; let j = 0; while (j < K.length && u > K[j][0]) j++; if (j < K.length) g = { ...g, ...K[j][1] }; w = 15; }
    this.chase(this.S, this.state(g), w, dt); this.free(this.S, Q, O); const o = op.rig, lie = !top || P === 'back' || (F.sub && /arm|rnc/.test(F.sub.id)) ? clamp(1 - sm(.18, .34, this.S.hip.y)) : 0;
    if (!D) { if (F.sub?.id === 'rnc' && F.sub.by === s.i) { r.ik(SI.upperarm_r, o.P[SI.neck_01].clone().add(L(.1, .06, .1)), 1, r.P[SI.upperarm_r].clone().add(L(-.2, -.1, .4))); r.ik(SI.upperarm_l, o.P[SI.head].clone().add(L(-.02, .08, -.1)), 1); }
      if (s.block && !F.sub) for (const q of 'lr') { const sg = q === 'l' ? 1 : -1, hr = this.px.headR; r.ik(SI['upperarm_' + q], s.block === 1 ? V(sg * hr * .75, hr * .3, hr * 1.4).applyQuaternion(r.W[5]).add(r.P[5]) : V(sg * .1, .05, .24).applyQuaternion(r.W[2]).add(r.P[2]), .95); }
      if (A?.k === 'str') this.gstrike(A, op, top, L); }
    r.spin(SI.head, E(this.rs.h.x * .5, this.rs.h.y * .6, 0).premultiply(r.W[5]).multiply(r.W[5].clone().invert())); r.fk(); r.curl.l = r.curl.r = A ? 1 : .55; this.feet = null;
    // contato: tronco sobre a lona, um corpo por cima do outro, braços e pernas por fora
    this.px.floor(r, { lie, skip: top ? '' : '' }); const target = V(); if (top && op.S) { const mv = part(r, this.px, op.rig, op.px, { move: 1, up: 1, both: 0, max: .32, tol: .02, legs: P !== 'guard' && P !== 'half' && P !== 'back' }); this.px.floor(r); } else if (op.S) part(r, this.px, op.rig, op.px, { limbs: A || F.sub ? 0 : 1, tol: .02 });
  }
  gstrike(A, op, top, L) {
    const r = this.rig, o = op.rig, T = A.t * A.sp, S = A.s, q = this.side(A.side), sg = q === 'l' ? 1 : -1, i = SI['upperarm_' + q], c = op.px.up(o), H = c.find(x => x.k === 'H'), cc = S.tgt === 'head' ? V().lerpVectors(H.A, H.B, .4) : c[2].A.clone().add(c[2].B).multiplyScalar(.5), R = S.tgt === 'head' ? H.r : c[2].r, d = cc.clone().sub(r.P[i]).normalize(), f = this.px.fist[q], tp = cc.clone().addScaledVector(d, -R - f.len * .9); const up = r.P[i].clone().add(L(sg * .12, top ? .26 : -.1, top ? -.18 : -.05)), h = S.hit, w = sm(0, .08, T) * (1 - sm(S.end - .2, S.end, T)), u = sm(h * .55, h, T) * (1 - sm(h + .04, S.end, T));
    if (top) { const tn = E(lerp(-.16, .24, u) * w, sg * lerp(.25, -.25, u) * w, 0); r.spin(1, r.W[1].clone().multiply(tn).multiply(r.W[1].clone().invert())); } if (S.limb === 'elbow') r.ik(i, r.P[SI.spine_03].clone().add(V(-sg * .1, .1, .22).applyQuaternion(r.W[3])), w, up.clone().lerp(cc.clone().addScaledVector(d, -R), u)); else r.ik(i, up.lerp(tp, u), w, r.P[i].clone().add(L(sg * .5, .2, -.2))); r.fk();
  }
  sit(ctx) { const y = ctx.stool.yaw, Q = yawQ(y), O = V(ctx.stool.x, 0, ctx.stool.z), b = Math.sin(this.t * 5) * 2.5; this.free(this.state({ hip: [0, .56, 0], pel: [6, 0, 0], sp: [14 + b, 0, 0], nk: [4, Math.sin(this.t * .7) * 8, 0], hl: [.24, .56, .38], hr: [-.24, .56, .38], el: [.5, .8, .05], er: [-.5, .8, .05], fl: [.24, .08, .5], fr: [-.24, .08, .5], kl: [.3, .6, .9], kr: [-.3, .6, .9] }), Q, O); for (const q of 'lr') { const i = SI['foot_' + q]; this.rig.W[i].copy(yawQ(y + (q === 'l' ? .25 : -.25))).multiply(this.rig.fix[i]); } this.px.floor(this.rig); this.rig.curl.l = this.rig.curl.r = .5; this.feet = null; }
}
