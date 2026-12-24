// Cérebro dos lutadores: decide pelo plano tático. As ordens do técnico mudam estes números e, com eles, o que o lutador FAZ.
import { clamp, lerp } from '../core/rng.js'; import { STR, POS, PLAN0, ORDERS, STANDP } from './data.js';
export function planFor(def, orders = []) { const p = { ...PLAN0, ...(def.plan || {}) }; for (const o of orders) if (ORDERS[o]) Object.assign(p, ORDERS[o].m); return p; }
export class AI {
  /** lvl 0..1: qualidade das reações (dificuldade) */
  constructor(F, i, plan, lvl = .75) { this.F = F; this.me = F.f[i]; this.op = F.f[1 - i]; this.p = { ...PLAN0, ...plan }; this.lvl = lvl; this.R = F.R; this.t = 0; this.think = 0; this.q = []; this.def = 0; this.seen = null; this.strafe = this.R.p(.5) ? 1 : -1; this.str = 0; this.cool = 1; this.mind = 'Estudando o rival'; this.cnt = 0; this.retreat = 0; }
  orders(l) { Object.assign(this.p, planFor(this.me.def, l)); }
  tick(dt) {
    const { F, me, op, p, R } = this; this.t += dt; this.think -= dt; this.cool -= dt; this.def -= dt; this.str -= dt; this.cnt -= dt; this.retreat -= dt;
    if (F.downI >= 0) { me.mv = { f: 0, s: 0 }; if (F.downI !== me.i) { this.mind = 'Indo para cima do rival caído'; if (F.dist() > 1.1) me.mv.f = 1; if (this.dw === undefined) this.dw = R.r(.35, .9); if ((this.dw -= dt) < 0) { this.dw = undefined; if (F.o.standAI || (p.td < .04 && p.gnp < .3 && R.p(.6))) F.standUp(me); else F.follow(me); } } return; }
    if (F.mode === 'grap') return this.grap(dt); this.defend();
    if (this.def <= 0) { me.wantBlock = 0; me.wl.x *= .8; me.wl.y *= .8; me.wl.b *= .8; }
    if (this.q.length && !me.act && me.stun <= 0) { const n = this.q[0]; if (F.dist() < STR[n].range * (STR[n].limb === 'foot' ? me.kr : me.pr) + .22) { if (F.strike(me, n)) this.q.shift(); } else if (R.p(dt * 6)) this.q.length = 0; }
    if (this.think <= 0) { this.think = lerp(.32, .12, me.A('iq') / 100 * .5 + this.lvl * .5) * R.r(.7, 1.3); this.decide(); }
  }
  defend() {
    const { F, me, op, p, R } = this, a = op.act; if (!a) { this.seen = null; return; } if (this.seen === a) return; const T = a.t * a.sp, react = lerp(.27, .085, clamp((me.A('def') * .55 + me.A('iq') * .2) / 75 * .6 + this.lvl * .4)) + me.fat * .06 + (me.rock > 0 ? .12 : 0); if (a.t < react) return; this.seen = a; if (a.done) return;
    if (a.k === 'td') { if (R.p(clamp(.22 + me.A('tdd') * .005 + this.lvl * .15 - me.fat * .3, .1, .85))) { me.spr = true; me.sprT = .5; } return; }
    if (a.k !== 'str') return; const s = a.s; if (F.dist() > s.range * 1.35) return; let sk = clamp(.12 + me.A('def') * .0058 + this.lvl * .16 - me.fat * .35 - (me.act ? .45 : 0) - (p.aggr - .5) * .22 + (p.counter - .35) * .2, .04, .86); if (me.stun > 0 || !R.p(sk)) return;
    const slip = R.p(clamp(me.A('mov') * .004 + p.counter * .42, .1, .75)); this.def = R.r(.25, .42); if (s.tgt === 'leg') { if (R.p(.45)) me.wantBlock = 2; else me.mv.f = -1; }
    else if (s.tgt === 'body') me.wantBlock = 2; else if (slip) { const side = s.side === 'L' ? 1 : -1; if (s.type === 'str') me.wl = { x: R.pick([-1, 1]), y: 0, b: 0 }; else if (s.type === 'hook' || s.type === 'hkick') me.wl = R.p(.6) ? { x: 0, y: 1, b: 0 } : { x: 0, y: 0, b: 1 }; else me.wl = { x: 0, y: 0, b: 1 }; if (R.p(p.counter * 1.05)) { this.cnt = .55; } } else me.wantBlock = 1;
  }
  pickStrike(d) {
    const { me, op, p, R } = this, hurtLeg = 1 - Math.min(op.hp.legL, op.hp.legR) / 100, sPun = me.A('box') / 70, sK = me.A('kick') / 70, lh = me.legHurt(); const w = {};
    const T = R.w({ head: p.head * (op.rock > 0 ? 2.5 : 1), body: p.body * (1 + (1 - op.hp.body / 100) * .5), leg: p.leg * (1 + hurtLeg * .8) * (op.rock > 0 ? .2 : 1) }), k = p.kick * sK * (1 - lh * .7), pu = (1 - p.kick) * sPun, pw = p.power;
    if (T === 'leg') return R.w({ lkR: .65, lkL: .35 }); if (T === 'head') Object.assign(w, { jab: pu * lerp(3.2, .9, pw), cross: pu * 2, hookL: pu * lerp(1.1, 1.9, pw) * (d < 1.15 ? 1 : .3), hookR: pu * lerp(.3, 1.9, pw), upR: pu * (d < 1.05 ? 1 : .1), upL: pu * (d < 1 ? .6 : .05), hkR: k * lerp(.35, .9, pw), hkL: k * .35, elbow: d < .92 ? pu * .8 : 0 });
    else Object.assign(w, { bJab: pu * .7, bCross: pu * 1.1, bHookL: pu * (d < 1.1 ? 1.5 : .2), bHookR: pu * (d < 1.1 ? 1 : .2), bkR: k * 1.5, bkL: k * .8, teep: k * lerp(.3, 1.6, p.range), teepL: k * .5, side: k * .4 });
    return R.w(w);
  }
  decide() {
    const { F, me, op, p, R } = this, d = F.dist(), wantFar = 1.72 * me.kr, wantNear = 1.04; let want = lerp(wantNear, wantFar, p.range); const tired = me.st < lerp(16, 42, 1 - p.pace); let ag = p.aggr;
    if (op.rock > 0) { ag = 1; want = .95; this.mind = 'Rival abalado: partindo para acabar!'; } else if (me.rock > 0) { ag = .05; want = 2.4; this.mind = 'Abalado, tentando sobreviver'; if (d < 1.2 && R.p(.35 + p.clinch * .3)) { F.clinch(me); return; } if (this.def <= 0) { me.wantBlock = 1; this.def = .5; } }
    else if (tired) { ag *= .35; want = Math.max(want, 1.75); this.mind = 'Recuperando o fôlego'; } else this.mind = p.td > .6 ? 'Procurando a queda' : p.clinch > .6 ? 'Buscando o clinch' : p.leg > .5 ? 'Mirando a perna' : p.body > .5 ? 'Castigando o corpo' : p.counter > .7 ? 'Esperando para contra-atacar' : p.aggr > .8 ? 'Pressionando' : p.range > .8 ? 'Controlando a distância' : 'Trocando golpes';
    // movimento
    const e = d - want; let f = clamp(e * 2.4, -1, 1); if (f > 0) f *= lerp(.45, 1, ag); else f *= lerp(1, .35, ag); if (this.retreat > 0) f = -1; if (Math.abs(e) < .1) f = 0; if (this.str <= 0) { this.str = R.r(.6, 2.2); this.strafe = R.p(.5) ? R.pick([-1, 1]) : 0; }
    const rr = Math.hypot(me.x, me.z); let s = this.strafe * lerp(.75, .4, ag); if (rr > 3.4 && f < 0) { s = (this.strafe || 1); f *= .35; } me.mv = { f, s }; if (this.def > 0 && me.wantBlock) me.mv.f *= .5;
    if (me.act || me.stun > 0) return; if (f < -.8 && op.act && R.p(.12 + p.range * .12)) F.dashTo(me, 0, -1); else if (f > .9 && d > 2.1 && R.p(ag * .08)) F.dashTo(me, 0, 1);
    // contra-ataque
    if (this.cnt > 0 && d < 1.45) { this.cnt = 0; this.q = this.combo(d, true); return; }
    // agarrar
    const rate = lerp(.5, 1.6, p.pace) * lerp(.6, 1.3, ag) * lerp(1.1, .4, me.fat); if (d < 1.7 && me.st > 22) { if (R.p(p.td * p.td * .17 * rate * (op.act ? 1.8 : 1) * lerp(.5, 1.2, me.A('wre') / 100))) { F.takedown(me, R.p(.3) ? 'single' : 'double'); this.cool = .8; return; } if (d < 1.2 && R.p(p.clinch * p.clinch * .3 * rate)) { F.clinch(me); this.cool = .7; return; } }
    if (this.cool > 0 || this.q.length) return; const maxR = 1.52 * Math.max(me.kr, me.pr); if (d > maxR + .15) return;
    if (R.p(clamp(lerp(.07, .42, ag) * rate, .02, .8))) { this.q = this.combo(d); this.cool = lerp(1.5, .28, clamp(p.pace * .6 + ag * .4)) * R.r(.7, 1.4) * lerp(1, 1.8, me.fat) + this.q.length * .32; if (R.p(p.range * .55)) this.retreat = R.r(.3, .6) + this.q.length * .4; }
  }
  combo(d, c) { const { me, p, R } = this, first = this.pickStrike(d), q = [first]; let n = 0; while (n < 4 && R.p(p.combo * lerp(.35, .85, me.A('box') / 100) * lerp(1, .4, me.fat) * (c ? 1.1 : 1))) { let k = this.pickStrike(1.0); if (STR[k].side === STR[q[q.length - 1]].side && R.p(.75)) k = this.pickStrike(1.0); q.push(k); n++; } if (!c && !STR[first].tgt.startsWith('leg') && STR[first].limb === 'hand' && first !== 'jab' && R.p(.3)) q.unshift('jab'); return q; }
  grap(dt) {
    const { F, me, op, p, R } = this, stp = STANDP.includes(F.pos), top = F.isTop(me) || F.pos === 'clinch'; me.mv = { f: 0, s: 0 };
    if (F.sub) { const z = F.subZone(me), sk = clamp(.3 + this.lvl * .35 + me.A(F.sub.by === me.i ? 'sub' : 'subd') * .003 - me.fat * .3, .15, .92); if (F.sub.cd[me.i] <= 0) { const m = Math.abs(F.subMark(me.i)); if (m < z * .8 && R.p(dt * 13 * sk)) F.subPress(me); } this.mind = F.sub.by === me.i ? 'Apertando a finalização' : 'Defendendo a finalização'; return; }
    const t = F.tr; if (t) { if (t.by !== me.i && !t.den && t.t > t.seen + lerp(.34, .1, this.lvl) && this.tried !== t) { this.tried = t; const pr = clamp(.26 + this.lvl * .3 - t.edge * .009 - me.fat * .3, .06, .88); if (R.p(pr)) F.deny(me, t.dir); } return; }
    if (this.def <= 0) me.wantBlock = 0; const a = op.act; if (a && a.k === 'str' && this.seen !== a) { this.seen = a; if (R.p(clamp(.18 + me.A('def') * .004 + this.lvl * .15 - me.fat * .2, .1, .7))) { me.wantBlock = a.s.tgt === 'head' ? 1 : 2; this.def = .4; } }
    if (this.think > 0 || me.act || me.stun > 0) return; this.think = lerp(.5, .26, me.A('iq') / 100) * R.r(.7, 1.4) * lerp(1, 1.5, me.fat);
    const W = {}, O = F.opts(me); const adv = { half: 1.2, side: 1.6, mount: 2.4, back: 2.2 }, val = { guard: 0, half: 1, side: 2, mount: 3, back: 3.2 };
    if (stp) { for (const o of O) { if (o[1] === 'trip') W['m' + o[0]] = p.td * 2.2 + .15; else if (o[1] === 'stand') W['m' + o[0]] = (1 - p.clinch) * (p.td > .5 ? .5 : 1.3) * (top ? 1 : 1.5); else if (o[1] === 'thai') W['m' + o[0]] = p.clinch * .9 + .1; else if (o[1] === 'cback') W['m' + o[0]] = p.td * .7; else if (o[1] === 'clinch') W['m' + o[0]] = top ? .03 : .9; }
      const b = .7 + p.clinch * 2.4; if (F.pos === 'thai' && top) { W.cKneeH = b * p.head * 1.6; W.cKnee = b * .8; W.cElbow = b * .6; } else if (F.pos === 'cback') { if (top) W.cKnee = b * .5; } else { W.cKnee = b * .8; W.cElbow = b * .45; W.cPunch = b * .7; } if (F.subOpts(me).length) W.sub = p.sub * .1 * me.A('sub') / 70; }
    else if (top) { const pv = val[F.pos]; for (const o of O) { if (o[1] === 'stand') W['m' + o[0]] = p.td < .12 ? .6 : .01; else W['m' + o[0]] = val[o[1]] > pv ? (.55 + p.sub * .9) * (1 - o[4] * .02) : .02; } const b = p.gnp * 2.6 * (op.rock > 0 ? 3 : 1); W.gPunch = b; W.gHook = b * .7; W.gElbow = b * .55; W.gBody = b * p.body * 1.2; if (F.subOpts(me).length) W.sub = p.sub * p.sub * lerp(.3, 1.3, me.A('sub') / 100) * (F.pos === 'back' ? 2.6 : F.pos === 'mount' ? 1.2 : .7) * (F.posT > 1 ? 1 : .2); this.mind = 'Por cima: ' + (p.gnp > p.sub ? 'socando' : 'buscando a finalização'); }
    else { for (const o of O) W['m' + o[0]] = o[1] === 'stand' ? .8 + (1 - p.sub) * .6 : o[2] ? .5 : .8; W.gUp = .25; if (F.subOpts(me).length) W.sub = p.sub * p.sub * lerp(.05, .9, me.A('sub') / 100); W.wait = .9 + me.fat; this.mind = 'Por baixo, tentando sair'; }
    const k = R.w(W); if (k === 'sub') F.submit(me, R.pick(F.subOpts(me))); else if (k[0] === 'm') F.move(me, k.slice(1)); else if (k !== 'wait') F.strike(me, k);
  }
}
