// Cérebro dos lutadores: decide pelo plano tático. As ordens do técnico mudam estes números e, com eles, o que o lutador FAZ.
import { clamp, lerp } from '../core/rng.js'; import { STR, POS, PLAN0, ORDERS, STANDP, TOF } from './data.js';
export function planFor(def, orders = []) { const p = { ...PLAN0, ...(def.plan || {}) }; for (const o of orders) if (ORDERS[o]) Object.assign(p, ORDERS[o].m); return p; }
export class AI {
  /** lvl 0..1: qualidade das reações (dificuldade) */
  constructor(F, i, plan, lvl = .75) { this.F = F; this.me = F.f[i]; this.op = F.f[1 - i]; this.p = { ...PLAN0, ...plan }; this.lvl = lvl; this.R = F.R; this.t = 0; this.think = 0; this.q = []; this.def = 0; this.seen = null; this.strafe = this.R.p(.5) ? 1 : -1; this.str = 0; this.cool = this.R.r(.8, 2); this.mind = 'Estudando o rival'; this.cnt = 0; this.ans = 0; this.retreat = 0; this.wm = { f: 0, s: 0 }; this.io = 0; this.ioT = 0; this.att = 0; this.go = 0; this.wait = 0; this.xc = 0; this.xt = 0; }
  orders(l) { Object.assign(this.p, planFor(this.me.def, l)); }
  /** o rival está batendo agora */
  hot() { const a = this.op.act; return !!a && !a.feint && (a.k !== 'str' || !a.done || a.t * a.sp < a.s.hit + .06); }
  tick(dt) {
    const { F, me, op, p, R } = this; this.t += dt; this.think -= dt; this.cool -= dt; this.def -= dt; this.str -= dt; this.cnt -= dt; this.retreat -= dt; this.wait -= dt; this.ioT -= dt; if (me.act || op.act) this.xt = 1.1; else if ((this.xt -= dt) < 0) this.xc = 0;
    if (F.downI >= 0) { me.mv = { f: 0, s: 0 }; this.q.length = 0; if (F.downI !== me.i) { this.mind = 'Indo para cima do rival caído'; if (F.dist() > 1.1) me.mv.f = 1; if (this.dw === undefined) this.dw = R.r(.5, 1.05); if ((this.dw -= dt) < 0) { this.dw = undefined; if (F.o.standAI || (p.td < .04 && p.gnp < .3 && R.p(.6)) || (me.dom && me.raw('gnp') > .7 && !me.can('pass') && !me.can('rnc'))) F.standUp(me); else F.follow(me); } } return; }
    if (F.mode === 'grap') { this.q.length = 0; this.att = 0; return this.grap(dt); } this.defend();
    if (this.def <= 0) { me.wantBlock = 0; const k = Math.exp(-dt * 9); me.wl.x *= k; me.wl.y *= k; me.wl.b *= k; }
    this.fire(dt); if (this.think <= 0) { this.think = lerp(.32, .12, me.A('iq') / 100 * .5 + this.lvl * .5) * R.r(.7, 1.3); this.decide(); }
    /* passos sem tranco: a vontade de andar cresce e some aos poucos */ const k = 1 - Math.exp(-dt * (this.q.length || this.retreat > 0 ? 12 : 5)); me.mv = { f: me.mv.f + (this.wm.f - me.mv.f) * k, s: me.mv.s + (this.wm.s - me.mv.s) * k };
  }
  /** solta a combinação: chega na distância, bate em sequência e depois sai */
  fire(dt) {
    const { F, me, p, R } = this, d = F.dist(); if (!this.q.length) { if (this.att && !me.act && !me.q) { this.att = 0; const ag = this.ag ?? p.aggr; this.cool = Math.max(this.cool, lerp(2.7, .7, clamp(p.pace * .6 + ag * .4)) * R.r(.7, 1.35) * lerp(1, 1.7, me.fat)); /* depois da combinação: sai, gira ou fica na cara dele */ if (R.p(.34 + p.range * .5 - ag * .25 + this.xc * .2)) this.retreat = R.r(.35, .65); else { this.str = R.r(.6, 1.1); this.strafe = R.pick([-1, 1]); if (R.p(.4)) { me.wantBlock = 1; this.def = R.r(.3, .55); } } } return; }
    if (me.stun > 0) { this.q.length = 0; return; } const n = this.q[0], s = STR[n], rg = s.range * (s.limb === 'foot' ? me.kr : me.pr); if (me.act) { if (me.act.k === 'str' && me.act.done && !me.q && d < rg + .30) { F.strike(me, n); if (me.q) this.q.shift(); } return; }
    if (d < rg + .16) { if (F.strike(me, n)) { this.q.shift(); this.att = 1; this.go = 0; } } else { this.go += dt; this.wm.f = lerp(.7, 1, this.ag ?? .5); if (this.go > .8 || (this.att && d > rg + .5)) { this.q.length = 0; this.go = 0; } }
  }
  defend() {
    const { F, me, op, p, R } = this, a = op.act; if (!a) { this.seen = null; return; } if (this.seen === a) return; const T = a.t * a.sp, react = lerp(.27, .085, clamp((me.A('def') * .55 + me.A('iq') * .2) / 75 * .6 + this.lvl * .4)) + me.fat * .06 + (me.rock > 0 ? .12 : 0); if (a.t < react) return; this.seen = a; if (a.done) return; void T;
    if (a.k === 'td') { if (R.p(clamp(.22 + me.A('tdd') * .005 + this.lvl * .15 - me.fat * .3, .1, .85))) { me.spr = true; me.sprT = .5; } return; }
    if (a.k !== 'str') return; const s = a.s; if (F.dist() > s.range * 1.35) return; let sk = clamp(.12 + me.A('def') * .0058 + this.lvl * .16 - me.fat * .35 - (me.act ? .45 : 0) - (p.aggr - .5) * .22 + (p.counter - .35) * .2, .04, .86); if (R.p((.16 + p.counter * .42 + p.aggr * .2) * Math.pow(.5, this.xc))) this.ans = 1.1; /* responde quando o golpe dele acabar; troca longa termina com os dois saindo */ if (me.stun > 0 || !R.p(sk)) return;
    const slip = R.p(clamp(me.A('mov') * .004 + p.counter * .42, .1, .75)) && me.can('slip'); this.def = R.r(.3, .5); if (s.tgt === 'leg') { if (R.p(.55)) me.wantBlock = 2; else { this.retreat = .3; } }
    else if (s.tgt === 'body') me.wantBlock = 2; else if (slip) { if (s.type === 'str') me.wl = { x: R.pick([-1, 1]), y: 0, b: 0 }; else if (s.type === 'hook' || s.type === 'hkick') me.wl = R.p(.6) ? { x: 0, y: 1, b: 0 } : { x: 0, y: 0, b: 1 }; else me.wl = { x: 0, y: 0, b: 1 }; if (R.p(p.counter * 1.05)) { this.cnt = .7; } } else me.wantBlock = 1;
  }
  pickStrike(d) {
    const { me, op, p, R } = this, hurtLeg = 1 - Math.min(op.hp.legL, op.hp.legR) / 100, sPun = me.A('box') / 70, sK = me.A('kick') / 70, lh = me.legHurt(); const w = {};
    const T = R.w({ head: p.head * (op.rock > 0 ? 2.5 : 1), body: p.body * (1 + (1 - op.hp.body / 100) * .5), leg: p.leg * (1 + hurtLeg * .8) * (op.rock > 0 ? .2 : 1) }), k = p.kick * sK * (1 - lh * .7), pu = (1 - p.kick) * sPun, pw = p.power;
    if (me.dom || me.ban) return this.pickKnown(T, d, pu, k, pw); if (T === 'leg') return R.w({ lkR: .65, lkL: .35 }); if (T === 'head') Object.assign(w, { jab: pu * lerp(3.2, .9, pw), cross: pu * 2, hookL: pu * lerp(1.1, 1.9, pw) * (d < 1.15 ? 1 : .3), hookR: pu * lerp(.3, 1.9, pw), upR: pu * (d < 1.05 ? 1 : .1), upL: pu * (d < 1 ? .6 : .05), hkR: k * lerp(.35, .9, pw), hkL: k * .35, elbow: d < .92 ? pu * .8 : 0 });
    else Object.assign(w, { bJab: pu * .7, bCross: pu * 1.1, bHookL: pu * (d < 1.1 ? 1.5 : .2), bHookR: pu * (d < 1.1 ? 1 : .2), bkR: k * 1.5, bkL: k * .8, teep: k * lerp(.3, 1.6, p.range), teepL: k * .5, side: k * .4 });
    return R.w(w);
  }
  /** lutador de carreira: monta as mesmas listas, tira o que ele não sabe e, se o alvo pedido ficou vazio, bate onde sabe. Jab e direto todo mundo tem */
  pickKnown(T, d, pu, k, pw) {
    const { me, p, R } = this, ok = w => { for (const s in w) if (!me.can(TOF[s]) || !(w[s] > 0)) delete w[s]; return Object.keys(w).length ? w : null; };
    const L = { leg: () => ({ lkR: .65, lkL: .35 }), head: () => ({ jab: pu * lerp(3.2, .9, pw), cross: pu * 2, hookL: pu * lerp(1.1, 1.9, pw) * (d < 1.15 ? 1 : .3), hookR: pu * lerp(.3, 1.9, pw), upR: pu * (d < 1.05 ? 1 : .1), upL: pu * (d < 1 ? .6 : .05), hkR: k * lerp(.35, .9, pw), hkL: k * .35, elbow: d < .92 ? pu * .8 : 0 }), body: () => ({ bJab: pu * .7, bCross: pu * 1.1, bHookL: pu * (d < 1.1 ? 1.5 : .2), bHookR: pu * (d < 1.1 ? 1 : .2), bkR: k * 1.5, bkL: k * .8, teep: k * lerp(.3, 1.6, p.range), teepL: k * .5, side: k * .4 }) };
    const w = ok(L[T]()) || ok(L.head()) || ok(L.body()) || ok(L.leg()); return w ? R.w(w) : me.can('jab') ? 'jab' : 'cross';
  }
  decide() {
    const { F, me, op, p, R } = this, d = F.dist(), hot = this.hot(); let want = lerp(1.12, 1.80, p.range) * lerp(1, me.kr, .7); const tired = me.st < lerp(16, 42, 1 - p.pace); let ag = p.aggr;
    if (op.rock > 0) { ag = 1; want = 1.0; this.mind = 'Rival abalado: partindo para acabar!'; } else if (me.rock > 0) { ag = .05; want = 2.4; this.mind = 'Abalado, tentando sobreviver'; this.q.length = 0; if (d < 1.2 && me.can('clinch') && R.p(.35 + p.clinch * .3)) { F.clinch(me); return; } if (this.def <= 0) { me.wantBlock = 1; this.def = .5; } }
    else if (tired) { ag *= .35; want = Math.max(want, 1.75); this.mind = 'Recuperando o fôlego'; } else this.mind = p.td > .6 ? 'Procurando a queda' : p.clinch > .6 ? 'Buscando o clinch' : p.leg > .5 ? 'Mirando a perna' : p.body > .5 ? 'Castigando o corpo' : p.counter > .7 ? 'Esperando para contra-atacar' : p.aggr > .8 ? 'Pressionando' : p.range > .8 ? 'Controlando a distância' : 'Trocando golpes'; this.ag = ag;
    // pernas: fica na beira da distância, entra e sai um pouco, gira sem correr
    if (this.ioT <= 0) { this.ioT = R.r(.7, 1.9); this.io = R.r(-.09, .11); } const e = d - want - this.io; let f = Math.abs(e) < .13 ? 0 : clamp((e - Math.sign(e) * .08) * 2.1, -1, 1); if (f > 0) f *= lerp(.30, 1.15, ag); else f *= lerp(.95, .25, ag); if (hot && f > 0 && !this.q.length) f = 0; if (this.retreat > 0) f = -1; if (this.str <= 0) { this.str = R.r(.8, 2.6); this.strafe = R.p(.62) ? R.pick([-1, 1]) : 0; }
    const rr = Math.hypot(me.x, me.z); let s = this.strafe * lerp(.55, .34, ag); if (rr > 3.3 && f < 0) { s = (this.strafe || 1) * .9; f *= .35; } if (!this.q.length || this.retreat > 0) this.wm = { f, s }; else this.wm.s = s * .3; if (this.def > 0 && me.wantBlock) this.wm.f *= .4;
    if (me.act || me.stun > 0) return; if (this.retreat > .2 && op.act && R.p(.12 + p.range * .12)) F.dashTo(me, 0, -1); else if (f > .9 && d > 2.2 && R.p(ag * .08)) F.dashTo(me, 0, 1);
    // contra-ataque: na esquiva ou assim que o golpe dele acaba
    if (this.q.length || me.rock > 0) return; const late = op.act?.k === 'str' && op.act.done; if (this.cnt > 0 && d < 1.5 && (!hot || late)) { this.cnt = this.ans = 0; this.def = 0; me.wantBlock = 0; this.q = this.combo(d, true); return; } if (this.ans > 0 && !hot) { this.ans = 0; if (d < 1.5 && !tired) { this.xc++; this.def = Math.min(this.def, .05); this.q = this.combo(d, true).slice(0, 3); return; } }
    // agarrar
    const rate = lerp(.5, 1.6, p.pace) * lerp(.6, 1.3, ag) * lerp(1.1, .4, me.fat); if (d < 1.8 && me.st > 22) { if (me.can('double') && R.p(p.td * p.td * .17 * rate * (op.act ? 2.4 : op.block || op.rock > 0 ? 1.3 : .4) * clamp((me.st - 18) / 40) /* entra na hora em que o rival bate ou se fecha, e com fôlego */ * lerp(.5, 1.2, me.A('wre') / 100))) { F.takedown(me, R.p(.3) ? 'single' : 'double'); this.cool = .8; return; } if (d < 1.3 && me.can('clinch') && R.p(p.clinch * p.clinch * .34 * rate)) { F.clinch(me); this.cool = .7; return; } }
    // vez de atacar: nunca por cima do golpe do outro, a não ser quem aceita a trocação
    if (this.cool > 0 || (hot && !R.p(ag > .8 ? .3 : .03)) || d > 2.3) return; if (R.p(clamp(lerp(.12, .55, ag) * rate, .03, .85))) { this.q = this.combo(d); this.go = 0; }
  }
  combo(d, c) { const { me, p, R } = this, first = this.pickStrike(d), q = [first]; let n = 0; while (n < 4 && R.p(p.combo * lerp(.35, .85, me.A('box') / 100) * lerp(1, .4, me.fat) * (c ? 1.1 : 1))) { let k = this.pickStrike(1.0); if (STR[k].side === STR[q[q.length - 1]].side && R.p(.75)) k = this.pickStrike(1.0); q.push(k); n++; } if (!c && !STR[first].tgt.startsWith('leg') && STR[first].limb === 'hand' && first !== 'jab' && R.p(.3)) q.unshift('jab'); if (me.dom) q.length = Math.min(q.length, me.can('combo') ? 5 : me.can('onetwo') ? 2 : 1); return q; }
  grap(dt) {
    const { F, me, op, p, R } = this, stp = STANDP.includes(F.pos), top = F.isTop(me) || F.pos === 'clinch'; me.mv = { f: 0, s: 0 };
    if (F.sub) { const s = F.sub, h = F.hum(op); /* contra uma pessoa: dá um instante para ela entender e a força segue a dificuldade */ F.subWork(me, (h ? lerp(.62, 1.22, this.lvl) * clamp(s.t / .9, .15, 1) * (1 + s.w[me.i] * .08) : (s.by === me.i ? .80 : 1) + s.w[me.i] * .24) * (1 + .22 * Math.sin(s.t * 2.6 + me.i * 2 + s.w[0] * 3)), dt); this.mind = F.sub.by === me.i ? 'Apertando a finalização' : 'Defendendo a finalização'; return; }
    const t = F.tr; if (t) { if (t.by !== me.i && t.ok === undefined && !t.den && t.t > t.seen + lerp(.34, .1, this.lvl) && this.tried !== t) { this.tried = t; const pr = clamp(.26 + this.lvl * .3 - t.edge * .009 - me.fat * .3, .06, .88); if (R.p(pr)) F.deny(me, t.dir); } return; }
    if (this.def <= 0) me.wantBlock = 0; const a = op.act; if (a && a.k === 'str' && this.seen !== a) { this.seen = a; if (R.p(clamp(.18 + me.A('def') * .004 + this.lvl * .15 - me.fat * .2, .1, .7))) { me.wantBlock = a.s.tgt === 'head' ? 1 : 2; this.def = .4; } }
    if (this.think > 0 || me.act || me.stun > 0) return; this.think = lerp(.5, .26, me.A('iq') / 100) * R.r(.7, 1.4) * lerp(1, 1.5, me.fat);
    const W = {}, O = F.opts(me); const adv = { half: 1.2, side: 1.6, mount: 2.4, back: 2.2 }, val = { guard: 0, half: 1, side: 2, mount: 3, back: 3.2 };
    if (stp) { for (const o of O) { if (o[1] === 'trip') W['m' + o[0]] = p.td * 2.2 + .15; else if (o[1] === 'stand') W['m' + o[0]] = (1 - p.clinch) * (p.td > .5 ? .5 : 1.3) * (top ? 1 : 1.5); else if (o[1] === 'thai') W['m' + o[0]] = p.clinch * .9 + .1; else if (o[1] === 'cback') W['m' + o[0]] = p.td * .7; else if (o[1] === 'clinch') W['m' + o[0]] = top ? .03 : .9; }
      const b = .7 + p.clinch * 2.4; if (F.pos === 'thai' && top) { W.cKneeH = b * p.head * 1.6; W.cKnee = b * .8; W.cElbow = b * .6; } else if (F.pos === 'thai') W.cPunch = b * .9; else if (F.pos === 'cback') { if (top) { W.cKnee = b * .5; W.cPunch = b * .4; } else W.cElbow = b * .3; } else { W.cKnee = b * .8; W.cElbow = b * .45; W.cPunch = b * .7; } if (F.subOpts(me).length) W.sub = p.sub * .1 * me.A('sub') / 70; }
    else if (top) { const pv = val[F.pos]; for (const o of O) { if (o[1] === 'stand') W['m' + o[0]] = p.td < .12 ? .6 : .01; else W['m' + o[0]] = val[o[1]] > pv ? (.55 + p.sub * .9) * (1 - o[4] * .02) : .02; } const b = p.gnp * 2.6 * (op.rock > 0 ? 3 : 1); W.gPunch = b; W.gHook = b * .7; W.gElbow = b * .55; W.gBody = b * p.body * 1.2; if (F.subOpts(me).length) W.sub = p.sub * p.sub * lerp(.22, 1, me.A('sub') / 100) * (F.pos === 'back' ? 2.6 : F.pos === 'mount' ? 1.2 : .7) * (F.posT > 1 ? 1 : .2); this.mind = 'Por cima: ' + (p.gnp > p.sub ? 'socando' : 'buscando a finalização'); }
    else { for (const o of O) W['m' + o[0]] = o[1] === 'stand' ? .8 + (1 - p.sub) * .6 : o[2] ? .5 : .8; W.gUp = .25; if (F.subOpts(me).length) W.sub = p.sub * p.sub * lerp(.03, .6, me.A('sub') / 100); W.wait = .9 + me.fat; this.mind = 'Por baixo, tentando sair'; }
    if (me.dom || me.ban) { for (const s in W) if (STR[s] && !me.can(TOF[s])) delete W[s]; if (!Object.keys(W).length) return; } const k = R.w(W); if (k === 'sub') F.submit(me, R.pick(F.subOpts(me))); else if (k[0] === 'm') F.move(me, k.slice(1)); else if (k !== 'wait') F.strike(me, k);
  }
}
