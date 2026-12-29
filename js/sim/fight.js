// Motor da luta: determinístico, sem gráfico. O placar nasce do que acontece na grade, nada é sorteado no fim.
import { RNG, clamp, lerp } from '../core/rng.js';
import { CLST, STR, POS, STANDP, SUBS, PLAN0, TOF, OPTT } from './data.js';
export const CAGE = 4.35;
/** queda: duração e em que ponto dela o corpo bate na lona */
const DROPS = { double: [1.15, .66], single: [1.2, .66], trip: [1.05, .64], suplex: [1.3, .66], mat: [1.05, .60] };
const newStats = () => ({ thr: 0, land: 0, sigT: 0, sig: 0, head: 0, body: 0, leg: 0, headT: 0, bodyT: 0, legT: 0, kick: 0, kickT: 0, power: 0, tdA: 0, td: 0, kd: 0, subA: 0, ctrl: 0, dmg: 0, pass: 0, blocked: 0, evaded: 0, counter: 0, clinch: 0, dist: 0, distN: 0, fwd: 0 });
export class Fighter {
  constructor(def, i) {
    this.def = def; this.i = i; this.a = { ...def.attr }; this.south = !!def.south; this.name = def.name;
    this.kr = (def.height || 178) / 178; this.pr = ((def.reach || def.height || 178) / 180);
    this.rad = .142 * Math.sqrt((def.kg || 77) / 80 * 180 / (def.height || 178)); // raio do peito, pelo peso e pela altura (confere com o corpo desenhado: 0,125 nos 52 kg, 0,142 nos 80, 0,164 nos 118)
    const fit = def.fit ?? 1; // condição física de camp
    this.stM = 100 * lerp(.8, 1, fit); this.st = this.stM; this.hp = { head: 100, body: 100, legL: 100, legR: 100 }; this.mx = { head: 100, body: 100, legL: 100, legR: 100 };
    for (const k in def.injury || {}) if (this.mx[k]) { this.mx[k] -= def.injury[k]; this.hp[k] = this.mx[k]; }
    this.x = 0; this.z = 0; this.vx = 0; this.vz = 0; this.yaw = 0; this.act = null; this.q = null; this.block = 0; this.wantBlock = 0; this.blockT = 0;
    this.lean = { x: 0, y: 0, b: 0 }; this.wl = { x: 0, y: 0, b: 0 }; this.mv = { f: 0, s: 0 }; this.stun = 0; this.rock = 0; this.hitT = 9; this.kdN = 0; this.cuts = []; this.swell = { l: 0, r: 0 }; this.blind = 0;
    this.stat = newStats(); this.rstat = []; this.rnd = newStats(); this.dash = 0; this.dashT = 0; this.combo = 0; this.lastStr = 9; this.unans = 0; this.push = null; this.stance = 0; this.switchT = 0;
    this.dom = def.dom || null; this.use = {}; // golpes aprendidos (carreira); sem a ficha, sabe tudo
    this.ban = null; // técnicas proibidas pelas regras da luta (liga amadora): ninguém solta, a IA não escolhe e o botão some
  }
  /** pode usar a técnica t: as regras da luta deixam e ele sabe (domínio de 40 para cima)? Sem a ficha de golpes, sabe tudo */
  can(t) { return !t || (!(this.ban && this.ban.includes(t)) && (!this.dom || (this.dom[t] ?? 0) >= 40)); }
  /** quanto a técnica ainda está crua: 0 = afiada (70 ou mais), 1 = acabou de aprender (40) */
  raw(t) { if (!t || !this.dom) return 0; const m = this.dom[t] ?? 0; return m >= 70 ? 0 : clamp((70 - m) / 30); }
  /** conta o que deu certo na luta: é o que ensina depois */
  used(t, n = 1) { if (t && this.dom) this.use[t] = (this.use[t] || 0) + n; }
  /** que parte da sequência o próximo golpe em pé seria: o segundo pede o um-dois, do terceiro em diante pede a sequência longa */
  chain() { return !this.dom || this.lastStr >= .5 ? null : this.combo >= 2 ? 'combo' : 'onetwo'; }
  get fat() { return clamp(1 - this.st / 100); } // cansaço 0..1
  A(k) { return this.a[k] ?? 60; }
  legHurt() { return clamp((62 - Math.min(this.hp.legL, this.hp.legR)) / 62); }
  add(k, v = 1) { this.stat[k] += v; this.rnd[k] += v; }
}
export class Fight {
  /** opts: rounds, roundSec (cronômetro), ban (técnicas proibidas), clock (segundos de cronômetro por segundo real), seed, dmg, stam, tell (de cada um: 1 = armação do golpe no tempo real; menos que 1 = mais lenta, dá para ver chegando) */
  constructor(da, db, o = {}) {
    this.o = { rounds: 3, roundSec: 300, clock: 2.5, dmg: 1, stam: 1, doctor: true, tell: [1, 1], ...o }; this.R = new RNG(o.seed); this.f = [new Fighter(da, 0), new Fighter(db, 1)]; if (o.ban?.length) for (const f of this.f) f.ban = o.ban; /* ban: técnicas que as regras desta luta proíbem para os dois */
    this.round = 1; this.t = 0; this.time = 0; this.mode = 'stand'; this.pos = null; this.top = 0; this.tr = null; this.sub = null; this.ev = []; this.score = [[0, 0], [0, 0], [0, 0]]; this.cards = []; this.res = null; this.ctl = [null, null]; this.idle = 0; this.cage = 0; this.posT = 0; this.downI = -1; this.downT = 0;
    const real = this.o.roundSec / this.o.clock; this.ds = this.o.dmg * 1.17 * Math.pow(120 / real, .45);
    /* o mais perto que dois ficam em pé: 0,74 m até os médios; dali para cima cresce com a soma dos dois peitos (pesados 0,85), senão os grandes ficam peito com peito */
    this.gap = clamp(.74 + 2.6 * (this.f[0].rad + this.f[1].rad - .29), .74, .92); this.reset();
  }
  emit(type, d = {}) { this.ev.push({ type, t: this.t, ...d }); }
  reset() { const [a, b] = this.f; a.x = 0; a.z = -1.6; b.x = 0; b.z = 1.6; for (const f of this.f) { f.vx = f.vz = 0; f.act = f.q = null; f.stun = 0; f.lean = { x: 0, y: 0, b: 0 }; f.wl = { x: 0, y: 0, b: 0 }; f.wantBlock = f.block = 0; f.mv = { f: 0, s: 0 }; f.push = null; f.yaw = f.i ? Math.PI : 0; } this.mode = 'stand'; this.pos = null; this.tr = this.sub = this.drop = this.G = null; this.downI = -1; this.rising = false; }
  dist() { const [a, b] = this.f; return Math.hypot(a.x - b.x, a.z - b.z); }
  opp(f) { return this.f[1 - f.i]; }
  isTop(f) { return this.top === f.i; }
  // ---------- comandos ----------
  canAct(f) { return !this.res && !this.brk && !f.act && f.stun <= 0 && !this.tr && !this.sub && !this.drop && this.downI < 0 && f.dashT < .06 && !this.moving(); }
  /** acabou de trocar de posição: os corpos ainda estão se ajeitando */
  moving() { return this.mode === 'grap' && this.posT < .5; }
  /** golpes que dá para dar agarrado em pé, na posição de agora */
  clst(f) { const L = CLST[this.pos] || []; return (this.isTop(f) ? L[0] : L[1] || L[0]) || []; }
  /** golpe que nasce de outro botão: o chute no corpo com o rival colado não cabe e sai como joelhada (quem não sabe a joelhada chuta abafado, como sempre) */
  alt(f, id) {
    if (this.mode !== 'stand') return id; const d = this.dist();
    if ((id === 'bkL' || id === 'bkR') && d < this.gap + .16 && f.can(TOF.kneeB)) return 'kneeB';
    if (this.hum(f) && f.dash > .05 /* vale o passo inteiro (meio segundo): com 0,35 s o botão chegava tarde no celular */ && f.dv?.f > .5) { /* no passo rápido para a frente: o direto vira soco voador e o chute alto, de perto, vira joelhada voadora (o rival escolhe por conta própria, em ai.js) */ if (id === 'cross' && f.can(TOF.super)) return 'super'; if ((id === 'hkR' || id === 'hkL') && d < 2 && f.can(TOF.flyK)) return 'flyK'; }
    return id;
  }
  strike(f, id, o = {}) {
    const id0 = id; id = this.alt(f, id); const s = STR[id]; if (!s || this.res || !f.can(TOF[id])) return false; const gr = this.mode === 'grap';
    if (gr !== (s.type === 'cl' || s.type === 'gr')) return false; if (gr && STANDP.includes(this.pos) !== (s.type === 'cl')) return false;
    if (gr && s.type === 'gr' && (id === 'gUp') === this.isTop(f)) return false;
    if (gr && s.type === 'cl') { if (!this.clst(f).includes(id)) return false; const x = this.opp(f).act; if (x?.k === 'str' && !x.done && !x.feint && !f.act) { f.q = { id: id0, o, t: .6 }; return false; } } /* agarrados, um bate de cada vez: a resposta sai logo depois */
    if (!this.canAct(f)) { if (f.act && f.act.k === 'str' && f.act.t > f.act.s.hit * .7 / f.act.sp && !f.q) f.q = { id: id0, o, t: .55 }; else if (!f.act && !f.q && f.dashT >= .06 && f.stun <= 0 && this.mode === 'stand' && this.hum(f)) f.q = { id: id0, o, t: .3 }; /* apertou no começo do passo rápido: o golpe sai assim que o passo deixa (é daí que nasce o voador) */ return false; }
    const kick = s.limb === 'foot', sk = f.A(kick || s.type === 'knee' || s.limb === 'knee' && s.fly ? 'kick' : 'box'), ct = gr ? null : f.chain(), cok = f.can(ct), chain = f.lastStr < .3 && cok ? 1.12 : 1, rw = cok ? Math.max(f.raw(TOF[id]), f.raw(ct)) : 1; /* rw: golpe cru (ou emendado sem saber emendar) sai mais lento, gasta mais e piora sem gás */
    const sp = lerp(.76, 1.10, (f.A('spd') * .6 + sk * .4) / 100) * lerp(1, .74, f.fat) * chain * (f.rock > 0 ? .85 : 1) * (kick ? 1 - f.legHurt() * .25 : 1) * (rw ? (1 - lerp(.10, .25, rw)) * lerp(1, .86, f.fat) : 1);
    const rise = s.type === 'gr' && this.isTop(f) && /guard|half|side/.test(this.pos) && !(this.t - f.gpT < 1.5); /* o primeiro golpe da sequência demora mais: ele ergue o tronco antes */ if (s.type === 'gr') f.gpT = this.t;
    f.act = { k: 'str', s, id, t: 0, sp: rise ? sp / (1 + .4 * sp / s.hit) : sp, sp0: sp, done: false, feint: !!o.feint, side: s.side, rw, ct: cok ? ct : null }; const cost = s.st * (o.feint ? .3 : 1) * lerp(1.12, .62, f.A('car') / 100) * this.o.stam * (rw ? lerp(1.15, 1.45, rw) : 1); this.drain(f, cost);
    if (!o.feint) { f.add('thr'); f.add(s.tgt + 'T'); if (s.type !== 'gr' || id !== 'gUp') f.add('sigT'); if (kick) f.add('kickT'); f.combo = f.lastStr < .5 ? f.combo + 1 : 1; }
    this.emit(o.feint ? 'feint' : 'throw', { f: f.i, s: id }); this.idle = 0; return true;
  }
  drain(f, c) { f.st = Math.max(4, f.st - c * (1 + (100 - f.hp.body) * .006)); f.stM = Math.max(35, f.stM - c * .085); }
  dashTo(f, x, z) { if (f.dash > 0 || f.act || this.mode !== 'stand' || f.stun > 0 || this.downI >= 0) return; f.dash = .55; f.dashT = .2; f.dv = { f: z, s: x }; this.drain(f, 1.6); this.emit('dash', { f: f.i }); }
  takedown(f, kind = 'double') {
    if (kind === 'single' && !f.can('single')) kind = 'double'; if (this.mode !== 'stand' || !f.can(kind) || !this.canAct(f)) return false; const rw = f.raw(kind); f.act = { k: 'td', kind, t: 0, sp: lerp(.85, 1.15, f.A('wre') / 100) * lerp(1, .8, f.fat) * (rw ? 1 - lerp(.10, .25, rw) : 1), done: false, hit: kind === 'single' ? .36 : .42, end: .95, rw }; this.drain(f, 6 * this.o.stam * (rw ? lerp(1.15, 1.45, rw) : 1)); f.add('tdA'); this.emit('shoot', { f: f.i }); this.idle = 0; return true;
  }
  sprawl(f) { const o = this.opp(f); if (o.act?.k === 'td' && !o.act.done) { if (f.sprT > 0) return; f.spr = true; } }
  clinch(f) { if (this.mode !== 'stand' || !f.can('clinch') || !this.canAct(f)) return false; f.act = { k: 'cl', t: 0, sp: 1, done: false, hit: .28, end: .7 }; this.drain(f, 2.5); this.idle = 0; return true; }
  opts(f) { if (this.mode !== 'grap') return []; const P = POS[this.pos], neutral = this.pos === 'clinch', L = (neutral || this.isTop(f) ? P.top : P.bot) || []; return f.dom ? L.filter(o => f.can(this.otec(f, o))) : L; }
  subOpts(f) { if (this.mode !== 'grap') return []; const P = POS[this.pos], L = (this.pos === 'clinch' || this.isTop(f) ? P.subs : P.bsubs) || []; return f.dom ? L.filter(k => f.can(k)) : L; }
  /** técnica que a troca de posição o pede (nada = todo mundo sabe) */
  otec(f, o) { return OPTT[this.pos]?.[this.pos === 'clinch' || this.isTop(f) ? 0 : 1]?.[o[0]] || null; }
  /** técnica que trava a troca que o rival está tentando: queda se defende com a defesa de queda; em pé, com o clinch; no chão, travando a passagem */
  dtec() { const t = this.tr; return !t ? null : t.o[1] === 'trip' ? 'sprawl' : STANDP.includes(this.pos) ? 'clinch' : 'deny'; }
  /** tenta transição na direção dir */
  move(f, dir) {
    if (this.mode !== 'grap' || this.drop || this.tr || this.sub || f.act || f.stun > 0 || this.res || this.moving()) return false; const o = this.opts(f).find(x => x[0] === dir); if (!o) return false;
    const op = this.opp(f), edge = this.edge(f, o), t = this.tr = { by: f.i, dir, o, tec: this.otec(f, o), t: 0, dur: clamp(1.15 - edge * .006, .75, 1.6), edge, den: 0, seen: clamp(.16 + edge * .004, .08, .42), bad: 0 };
    if (this.hum(f)) { /* a chance mostrada na tela é a chance de verdade */ t.ok = this.R.p(this.chance(f, o)); t.stop = this.R.r(.5, .8); } else if (this.hum(op)) { /* quem joga sempre tem tempo de ler e responder */ t.seen = .12; t.dur = .12 + clamp(1.15 - edge * .006, .85, 1.5) * lerp(1.4, .78, this.ctl[f.i]?.lvl ?? .58) * lerp(1, .8, op.fat); } this.drain(f, 3.2 * this.o.stam); this.emit('try', { f: f.i, n: o[3] }); this.idle = 0; return true;
  }
  /** quem é controlado por uma pessoa */
  hum(f) { return !!this.ctl[f.i]?.human; }
  /** vantagem de quem tenta trocar de posição: técnica, força, fôlego e se alguém está zonzo */
  edge(f, o) { const op = this.opp(f), [a, d] = this.gsk(f, op, o); return a - d - o[4] + (f.st - op.st) * .25 + (op.rock > 0 ? 18 : 0) - (f.rock > 0 ? 18 : 0) - f.raw(this.otec(f, o)) * 10; }
  /** chance real de a pessoa completar a troca; cada tentativa travada cansa a defesa e ajuda a próxima */
  chance(f, o) { return clamp(.80 + this.edge(f, o) * .011 + (f.tries || 0) * .1 - ((this.ctl[1 - f.i]?.lvl ?? .58) - .58) * .35, .2, .97); }
  gsk(f, op, o) { const st = STANDP.includes(this.pos), top = this.isTop(f) || this.pos === 'clinch', S = f.A('str') * .25, T = op.A('str') * .25;
    if (o[1] === 'trip') return [f.A('wre') * .55 + f.A('cli') * .2 + S, op.A('tdd') * .75 + T]; if (st) return [f.A('cli') * .75 + S, op.A('cli') * .75 + T];
    return top ? [f.A('gtop') * .75 + S, op.A('gbot') * .75 + T] : [f.A('gbot') * .75 + S, op.A('gtop') * .75 + T]; }
  deny(f, dir) { const t = this.tr; if (!t || t.by === f.i || t.den || t.bad > 0 || !f.can(this.dtec())) return; if (t.t < t.seen) return; const rw = f.raw(this.dtec()); if (dir !== t.dir) { t.bad = .45; if (this.hum(f)) { t.t += t.dur * .2; t.bad = .3; } this.emit('badDeny', { f: f.i }); return; } if (this.hum(f)) { if (rw && !this.R.p(lerp(1, .55, rw))) { t.den = -1; return; } /* defesa crua: mesmo no tempo certo, às vezes não segura */ t.den = 1; this.drain(f, 2); f.used(this.dtec()); return; } /* apertou certo a tempo: travou, sem sorteio */
    const p = clamp(.8 - t.edge * .008 - (t.t / t.dur - .4) * .35 - f.fat * .25, .22, .95) * (rw ? lerp(1, .6, rw) : 1); if (this.R.p(p)) { t.den = 1; this.drain(f, 1.5); f.used(this.dtec()); } else { t.den = -1; } }
  submit(f, id) {
    if (this.mode !== 'grap' || this.drop || this.tr || this.sub || f.act || f.stun > 0 || this.moving()) return false; const L = this.subOpts(f); id = id || L[0]; if (!L.includes(id)) return false; const op = this.opp(f);
    const e = f.A('sub') - op.A('subd') + (f.st - op.st) * .3 + (op.rock > 0 ? 22 : 0) - f.raw(id) * 12; f.used(id); this.sub = { by: f.i, id, p: clamp(47 + e * .2 + (SUBS[id].p - 1) * 20, 34, 64), t: 0, e, tk: [1.5, 1.5], w: [this.R.n(), this.R.n()], hv: 0 }; f.add('subA'); this.drain(f, 5); this.emit('sub', { f: f.i, id }); this.idle = 0; return true;
  }
  /** força de cada um na finalização: técnica, fôlego e se está zonzo */
  subF(f) { const o = this.opp(f), at = this.sub.by === f.i; return clamp(1 + (at ? f.A('sub') - o.A('subd') : f.A('subd') - o.A('sub')) * .006, .7, 1.4) * lerp(1, .62, f.fat) * (f.rock > 0 ? .6 : 1) * (at ? lerp(1, SUBS[this.sub.id].p, .5) : 1) * (f.dom ? lerp(1, at ? .85 : .75, f.raw(at ? this.sub.id : 'subEsc')) : 1); }
  /** cada aperto de quem joga empurra a barra na hora. Vale inteiro até uns quatro e meio por segundo; o que passa disso rende um quarto, e a técnica e o fôlego dos dois pesam mais que na conta do computador: dedo rápido ajuda, mas quem é melhor e está inteiro leva vantagem */
  subPress(f, n = 1) { const s = this.sub; if (!s || this.res) return; let k = 0; for (; n > 0; n--) { const w = Math.min(1, s.tk[f.i]); s.tk[f.i] -= w; k += w + (1 - w) * .25; } s.p += (s.by === f.i ? 1 : -1.2) * 4 * k * this.subF(f) ** 1.3 * this.subG(); s.hv = Math.min(1, s.hv + .5 * k); this.drain(f, .35 * k); this.emit('subPress', { f: f.i }); }
  /** força contínua: o computador, ou o botão preso. k = 1 é o ritmo normal */
  subWork(f, k, dt) { const s = this.sub; if (s) s.p += (s.by === f.i ? 1 : -1) * 15 * k * this.subF(f) * this.subG() * dt; }
  /** a disputa esquenta: quanto mais dura, mais cada aperto decide */
  subG() { return 1.2 * (1 + clamp((this.sub.t - 4) * .08, 0, .6)); }
  standUp(f) { const d = this.downI; if (d >= 0 && !this.rising && f.i !== d && !this.res) this.downT = Math.min(this.downT, 2.1); }
  follow(f) { if (this.downI < 0 || this.rising || f.i === this.downI || this.res || this.dist() > 2.6) return; const d = this.f[this.downI]; this.downI = -1; this.toGround(f, this.R.w({ guard: 3, half: 4, side: 3, mount: 1 }), 'follow'); d.unans = 0; this.emit('follow', { f: f.i }); }
  riseDown() { const d = this.f[this.downI]; this.downI = -1; this.rising = false; d.stun = .5; this.mode = 'stand'; this.sep(Math.max(1.35, Math.min(1.9, this.dist()))); }
  sep(dd) { const [a, b] = this.f; let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < .01) { dx = 0; dz = 1; d = 1; } const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2; a.x = cx - dx / d * dd / 2; a.z = cz - dz / d * dd / 2; b.x = cx + dx / d * dd / 2; b.z = cz + dz / d * dd / 2; }
  toGround(f, pos, kind) { const D = DROPS[kind]; for (const g of this.f) g.tries = 0; this.mode = 'grap'; this.pos = pos; this.top = f.i; this.G = null; this.drop = kind ? { kind, by: f.i, t: 0, dur: D ? D[0] : .75 + Math.max(0, this.dist() - .9) * .4, land: D ? D[1] : 9 } : null; this.tr = this.sub = null; this.posT = 0; this.idle = 0; for (const g of this.f) { g.act = g.q = null; g.gpT = -9; g.mv = { f: 0, s: 0 }; } this.sep(.5); { const [a, b] = this.f, x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, l = Math.hypot(x, z); if (l > 3.3) { const k = 3.3 / l - 1; for (const g of this.f) { g.x += x * k; g.z += z * k; } } } this.emit('pos', { pos, top: f.i }); }
  /** separa os dois: do clinch um empurra o outro; do chão os dois se levantam */
  toStand() { const up = STANDP.includes(this.pos), bk = this.pos === 'cback'; this.mode = 'stand'; this.pos = null; this.tr = this.sub = this.drop = null; for (const g of this.f) { g.act = g.q = null; g.stun = Math.max(g.stun, bk ? .62 : up ? .3 : 1.0); if (up) g.push = { v: 2.4, t: .5 }; } this.sep(up ? .8 : 1.55); this.emit('stand', { up }); }
  // ---------- simulação ----------
  step(dt) {
    if (this.res) return; this.t += dt; const [a, b] = this.f;
    this.time += dt * this.o.clock; const c0 = this.R.p(.5) ? 1 : 0; this.ctl[c0]?.tick(dt); this.ctl[1 - c0]?.tick(dt);
    const fl = this.R.p(.5) ? 1 : 0; this.upd(this.f[fl], dt); this.upd(this.f[1 - fl], dt);
    if (this.mode === 'stand') this.space(dt); else this.grapple(dt);
    if (this.downI >= 0) { this.downT -= dt; if (!this.rising && this.downT <= 2.1) { this.rising = true; this.emit('refStand'); this.emit('rise', { o: this.downI, dur: this.downT }); } if (this.downT <= 0) this.riseDown(); }
    if (!this.res && this.time >= this.o.roundSec) this.endRound();
  }
  upd(f, dt) {
    const o = this.opp(f); f.lastStr += dt; f.hitT += dt; f.stun = Math.max(0, f.stun - dt); if (f.offB > 0) f.offB -= dt; f.dash = Math.max(0, f.dash - dt); f.switchT = Math.max(0, f.switchT - dt);
    if (f.rock > 0) { f.rock -= dt * lerp(.75, 1.35, (f.A('rec') + f.A('hrt')) / 200); if (f.rock <= 0) { f.rock = 0; f.unans = 0; f.hp.head = Math.max(f.hp.head, Math.min(f.mx.head, 38)); this.emit('recov', { f: f.i }); } }
    // fôlego
    const busy = f.act || (this.sub && 1), rg = (busy ? 1.2 : f.block ? 3.4 : 5.4) * lerp(.65, 1.3, f.A('car') / 100) * lerp(.55, 1, f.hp.body / 100) * (Math.hypot(f.mv.f, f.mv.s) > .3 ? .72 : 1) * (this.mode === 'grap' && !this.isTop(f) ? .7 : 1); f.st = Math.min(f.stM, f.st + rg * dt);
    if (f.hitT > 1.6) { const r = lerp(.7, 1.9, f.A('rec') / 100) * dt; f.hp.head = Math.min(f.mx.head, f.hp.head + r); f.hp.body = Math.min(f.mx.body, f.hp.body + r * .8); for (const l of ['legL', 'legR']) f.hp[l] = Math.min(f.mx[l], f.hp[l] + r * .25); }
    // bloqueio e cabeça
    const canB = this.downI !== f.i && f.stun <= 0 && !(f.act && f.act.t < f.act.end / f.act.sp * .85); f.block = canB ? f.wantBlock : 0; f.blockT = f.block ? f.blockT + dt : 0;
    const slp = !f.dom ? 1 : f.can('slip') ? lerp(1, .55, f.raw('slip')) : 0, k = 1 - Math.exp(-dt * lerp(13, 21, f.A('def') / 100) * lerp(1, .7, f.fat) * (slp || 1)); for (const c of ['x', 'y', 'b']) f.lean[c] += ((this.mode === 'stand' && f.stun <= 0 && slp ? f.wl[c] : 0) - f.lean[c]) * k; if (Math.abs(f.wl.x) + f.wl.y + f.wl.b > .4) f.st = Math.max(4, f.st - dt * 1.6);
    if (f.q && !f.act) { const q = f.q; f.q = null; this.strike(f, q.id, q.o); } else if (f.q && (f.q.t -= dt) < 0) f.q = null;
    const A = f.act; if (A) {
      A.t += dt * (A.done || A.k === 'cl' ? 1 : this.o.tell[f.i]); const T = A.t * A.sp;
      if (A.k === 'str') {
        if (A.off === undefined && !A.feint && this.mode === 'stand' && T >= A.s.hit * .35) A.off = this.R.p(this.acc(f, o, A.s)) ? 0 : 1; /* já sai torto ou certo: o corpo mostra */
        if (!A.done && T >= A.s.hit) { A.done = true; if (A.sp !== A.sp0) { A.sp = A.sp0; A.t = T / A.sp; } /* só a subida é lenta */ if (A.feint) f.act = null; else this.resolve(f, o, A); }
        if (f.act === A && (T >= A.s.end || (A.done && f.q && this.mode === 'stand' && f.dom && !f.can(f.combo >= 2 ? 'combo' : 'onetwo') ? false : A.done && f.q && !A.s.open /* giratório e voador não emendam: terminam a volta ou a queda do pulo */ && T >= A.s.hit + (A.s.end - A.s.hit) * this.flow(A.s, STR[f.q.id])))) { f.act = null; f.lastStr = 0; f.gpT = this.t; if ((A.miss || A.blk) && A.s.open) f.stun = Math.max(f.stun, A.s.open * (A.miss ? 1 : .5)); /* giratório ou voador que errou: fica um instante sem defesa (de costas, ou caindo do pulo); parou na guarda: metade disso */ }
      }
      else if (A.k === 'td') { if (!A.done && T >= A.hit) { A.done = true; this.resolveTD(f, o, A); } if (f.act === A && T >= A.end) f.act = null; }
      else if (A.k === 'cl') { if (!A.done && T >= A.hit) { A.done = true; if (this.dist() < 1.15 && !(o.act?.k === 'str' && o.act.s.type === 'push')) { const p = clamp(.62 + (f.A('cli') - o.A('cli')) * .006 + (o.act ? .15 : 0) - (o.lean.b > .5 ? .5 : 0) - (o.mv.f < -.4 ? .22 : 0) - f.raw('clinch') * .18, .1, .95); if (this.R.p(p)) { this.mode = 'grap'; this.pos = 'clinch'; this.top = f.i; this.posT = 0; f.add('clinch'); f.used('clinch'); for (const g of this.f) g.act = g.q = null; this.sep(.62); this.emit('pos', { pos: 'clinch', top: f.i }); } } } if (f.act === A && T >= A.end) f.act = null; }
    }
  }
  space(dt) {
    const [a, b] = this.f, d = this.dist() || .01; a.stat.dist += d * dt; a.stat.distN += dt; b.stat.dist += d * dt; b.stat.distN += dt;
    for (const f of this.f) {
      const o = this.opp(f), dx = (o.x - f.x) / d, dz = (o.z - f.z) / d; if (this.downI !== f.i) { let ty = Math.atan2(dx, dz), dy = ty - f.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.yaw += dy * (1 - Math.exp(-dt * (f.stun > 0 ? 2.5 : 9))); }
      let sp = lerp(1.05, 1.65, f.A('mov') / 100) * lerp(1, .72, f.fat) * (1 - f.legHurt() * .5) * (f.rock > 0 ? .5 : 1) * (f.block ? .7 : 1), mf = f.mv.f, ms = f.mv.s; if (this.rising && f.i !== this.downI) { mf = d < 1.75 ? -1 : 0; ms = 0; } /* o juiz mandou levantar: abre espaço */ const ml = Math.hypot(mf, ms); if (ml > 1) { mf /= ml; ms /= ml; }
      if (f.act) { sp *= .3; } if (f.stun > 0 || this.downI === f.i) sp = 0; if (mf < 0) sp *= .82;
      let vf = mf * sp, vs = ms * sp * .85; if (f.dashT > 0) { f.dashT -= dt; vf = f.dv.f * 3.3; vs = f.dv.s * 3; }
      const A = f.act; if (A && !A.done) { const T = A.t * A.sp; if (A.k === 'str' && !A.feint) { const want = A.s.cl ? this.gap + A.s.cl : A.s.range * (A.s.limb === 'foot' ? f.kr : f.pr) * .86, lack = d - want; if (lack > 0) vf = Math.min(A.s.fly ? 3.1 : 1.75, lack / Math.max(.05, (A.s.hit - T) / A.sp / this.o.tell[f.i])); else if (A.s.limb === 'foot' && lack < -.35) vf = -.5; } else if (A.k === 'td' && d > .7) vf = 3.6; else if (A.k === 'cl' && d > .7) vf = 2.7; }
      f.add('fwd', vf * dt); if (f.push) { f.push.t -= dt; vf -= f.push.v; f.push.v *= Math.exp(-dt * 7); if (f.push.t <= 0) f.push = null; }
      const sx = dz, sz = -dx, r = 1 - Math.exp(-dt * 12); f.vx += (dx * vf + sx * vs - f.vx) * r; f.vz += (dz * vf + sz * vs - f.vz) * r; f.x += f.vx * dt; f.z += f.vz * dt; f.st = Math.max(4, f.st - Math.hypot(f.vx, f.vz) * dt * .5);
      f.wall = 0; for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + Math.PI / 8, nx = Math.cos(an), nz = Math.sin(an), q = f.x * nx + f.z * nz - CAGE; if (q > -.25) f.wall = 1; if (q > 0) { f.x -= nx * q; f.z -= nz * q; } }
    }
    const nd = this.dist(), min = this.downI >= 0 ? 1.0 : this.gap; if (nd < min) { const dx = (b.x - a.x) / (nd || 1), dz = (b.z - a.z) / (nd || 1), p = (min - nd) / 2; a.x -= dx * p; a.z -= dz * p; b.x += dx * p; b.z += dz * p; }
  }
  resolve(f, o, A) {
    const s = A.s, R = this.R, kick = s.limb === 'foot', gr = this.mode === 'grap', P = gr ? POS[this.pos] : null, d = this.dist();
    let m = 1, why = 'hit', tgt = s.tgt, part; const rng = s.range * (kick ? f.kr : f.pr);
    if (!gr) {
      if (this.downI >= 0) return; const L = o.lean, side = s.side === 'L' ? 1 : -1;
      if (d > rng + .04) return this.miss(f, o, s, 'range'); if (kick && d < .78 && s.type !== 'push') { m *= .5; part = 'near'; } if (s.type === 'str' && d < .85) { m *= .75; part = 'near'; } else if (d > rng * .93) { m *= .85; part = 'far'; } /* part: não pegou em cheio (abafado de perto ou na ponta do alcance): o desenho mostra como raspão */
      if (tgt === 'head') { let ev = false; if (s.type === 'str') ev = Math.abs(L.x) > .45 || L.b > .55 || L.y > .55; else if (s.type === 'hook') { ev = L.y > .5 || L.b > .55; if (!ev && L.x * side < -.4) m *= 1.3; } else if (s.type === 'up') { ev = L.b > .45 || Math.abs(L.x) > .6; if (L.y > .4) m *= 1.55; } else if (s.type === 'hkick') { ev = L.y > .55 || L.b > .6; if (L.x * side < -.4) m *= 1.3; } if (ev) return this.miss(f, o, s, 'slip'); }
      if (A.off) return this.miss(f, o, s, 'off');
    } else { const top = this.isTop(f); m *= this.pos === 'clinch' ? .9 : top ? P.tm : P.bm; }
    // bloqueio
    const hi = tgt === 'head', bl = o.block, leg = tgt === 'leg';
    if (bl && ((hi && bl === 1) || (tgt === 'body' && bl === 2) || (leg && bl === 2 && o.can('check')))) {
      const q = clamp(.34 - (o.A('def') - 50) * .003 + o.fat * .22 + (s.type === 'hkick' ? .12 : 0) + (gr ? .1 : 0), .1, .62), rb = o.raw(leg ? 'check' : 'guard'); m *= leg ? (rb ? lerp(.3, .6, rb) : .3) : rb ? Math.min(.8, q * lerp(1, 1.4, rb)) : q; why = leg ? 'check' : 'block'; if (f.act?.s === s) f.act.blk = 1; o.add('blocked'); o.used(leg ? 'check' : 'guard'); if (leg) this.hurtLeg(f, s.side, s.dmg * .45 * (1 - rb * .7));
    } else if (bl === 1 && tgt === 'body') m *= 1.12;
    const cnt = !gr && o.act && o.act.k === 'str' && !o.act.feint && !(why === 'block'); if (cnt) { m *= !f.dom ? 1.32 : f.can('counter') ? 1.32 - f.raw('counter') * .16 : 1; f.add('counter'); } if (o.act?.k === 'td' && hi) m *= 1.5;
    const closing = !gr && (o.vx * (f.x - o.x) + o.vz * (f.z - o.z)) / (d || 1); if (closing > .8) m *= 1.12;
    const pw = f.A(kick || s.limb === 'knee' ? 'kpow' : 'pow'), wt = this.f[0].def.kg ? clamp((f.def.kg || 77) / 77, .7, 1.45) : 1;
    let dm = s.dmg * lerp(.62, 1.42, pw / 100) * m * lerp(1, .55, f.fat) * R.r(.82, 1.2) * this.ds * lerp(1, 1.12, wt - .7) * (f.rock > 0 ? .75 : 1) * (kick ? 1 - f.legHurt() * .35 : 1);
    o.hitT = 0; f.add('land'); if (why !== 'block' && why !== 'check') { if (f.dom) { f.used(TOF[s.id]); f.used(A.ct); if (cnt && f.can('counter')) f.used('counter'); } f.add(tgt); f.add('sig'); if (kick) f.add('kick'); if (dm > 4) f.add('power'); }
    f.stat.dmg += dm; f.rnd.dmg += dm * (hi ? 1.25 : tgt === 'body' ? 1 : .8);
    let fx = {}; if (hi) fx = this.hurtHead(f, o, s, dm, why); else if (tgt === 'body') { const v = dm * lerp(.92, .55, o.A('bdy') / 100); o.hp.body -= v; o.mx.body = Math.max(25, o.mx.body - v * .3); this.drain(o, v * .75); if (v > 3 && why === 'hit' && o.act && !o.act.done && R.p(.5)) o.act = null; if (o.hp.body <= 6 && why === 'hit') { fx.kd = this.knock(f, o, s, true); } else if (why === 'hit' && o.hp.body < 38 && v > 4 && R.p(.3)) { o.stun = .55; fx.gasp = 1; } o.hp.body = Math.max(3, o.hp.body); }
    else fx.kd = this.hurtLeg(o, s.side === 'L' ? 'R' : 'L', dm * lerp(.72, .44, o.A('leg') / 100), f, s);
    if (!gr && why === 'hit') { if (o.act?.k === 'str' && !o.act.done && R.p(clamp((dm - 2.2) * .14, 0, .85))) { o.act = o.q = null; fx.stop = 1; } /* golpe limpo corta o golpe do outro */ o.push = { v: (s.push || 0) * 1.9 + dm * .085, t: .4 }; if (dm > 3.2 && hi) o.stun = Math.max(o.stun, .2); }
    this.emit('hit', { f: f.i, o: o.i, s: s.id, dm, why, tgt, cnt, side: s.side, part, ...fx }); this.idle = 0;
  }
  /** chance de o golpe sair no lugar certo */
  acc(f, o, s) { const kick = s.limb === 'foot' || s.type === 'knee' || s.limb === 'knee' && s.fly; return clamp(.86 + (f.A(kick ? 'kick' : 'box') - o.A('def')) * .0035 - f.fat * .14 + (o.stun > 0 || o.rock > 0 ? .15 : 0) - (s.type === 'hkick' ? .1 : 0) + (s.ac || 0) - f.blind * .18 - clamp(Math.hypot(o.vx, o.vz) - .7, 0, 1) * .10 - (f.act?.rw || 0) * (.04 + f.fat * .12), .42, .97); }
  /** em que ponto da volta o próximo golpe da combinação já pode sair */
  flow(a, b) { const k = q => q.limb === 'foot' || q.limb === 'knee'; return k(a) ? .78 : a.side === b.side ? .72 : k(b) ? .5 : .36; }
  miss(f, o, s, why) { if (f.act?.s === s) f.act.miss = 1; if (s.fly) f.offB = 1.1; if (why === 'slip') { o.add('evaded'); o.used('slip'); this.drain(f, s.st * .5); } this.emit('miss', { f: f.i, o: o.i, s: s.id, why }); }
  hurtLeg(o, side, v, f, s) { const k = 'leg' + side; o.hp[k] -= v; o.mx[k] = Math.max(15, o.mx[k] - v * .62); if (o.hp[k] <= 5) { o.hp[k] = 12; if (f) { return this.knock(f, o, s, false, true); } } return false; }
  hurtHead(f, o, s, dm, why) {
    const R = this.R, v = dm * lerp(1.2, .72, o.A('chin') / 100), fx = {}; o.hp.head -= v; o.mx.head = Math.max(20, o.mx.head - v * .34);
    if (why === 'hit') { // cortes e inchaço
      const pc = (s.cut || (s.type === 'hook' ? 1.1 : .7)) * dm * .0042; if (R.p(pc)) { const loc = R.pick(['supercílio esq.', 'supercílio dir.', 'nariz', 'bochecha esq.', 'bochecha dir.', 'boca']), c = o.cuts.find(x => x.loc === loc); if (c) c.sev = Math.min(3.4, c.sev + R.r(.3, .9)); else o.cuts.push({ loc, sev: R.r(.5, 1.4) }); fx.cut = loc; this.emit('cut', { o: o.i, loc }); } else for (const c of o.cuts) if (R.p(.12)) c.sev = Math.min(3.4, c.sev + .12);
      const e = s.side === 'L' ? 'r' : 'l'; if (s.limb !== 'foot' || dm > 6) o.swell[e] = Math.min(1, o.swell[e] + dm * .0062 * R.r(.4, 1.6)); o.blind = clamp(Math.max(o.swell.l, o.swell.r) - .45, 0, .5) * 1.6 + (o.cuts.some(c => /super/.test(c.loc) && c.sev > 2) ? .3 : 0);
    }
    const gr = this.mode === 'grap' && !STANDP.includes(this.pos); if (o.rock > 0 || gr) o.unans += v * (o.block ? .4 : 1);
    if (why === 'hit') { const ch = o.A('chin'), burst = v * (1.3 - o.hp.head / 200) * (o.rock > 0 ? 1.45 : 1);
      if (!gr) { if (burst > lerp(7.4, 15.5, ch / 100) * R.r(.85, 1.5) || (o.hp.head <= 0 && v > 1.5)) { const ko = o.hp.head < 12 ? clamp(.35 + v * .035 - o.A('hrt') * .003 + (o.kdN) * .12, .1, .92) : clamp((burst - lerp(9, 18.5, ch / 100)) * .08, 0, .75); if (R.p(ko)) { this.finish(f, o, 'KO', s); fx.ko = 1; } else fx.kd = this.knock(f, o, s); }
        else if (o.rock <= 0 && o.hp.head < 52 && v > lerp(3.2, 6.2, ch / 100)) { o.rock = lerp(5.2, 3, o.A('rec') / 100); o.unans = 0; o.stun = .35; fx.rock = 1; this.emit('rock', { o: o.i }); } }
      else { if (o.hp.head < 30 && o.rock <= 0 && v > 2.4) { o.rock = lerp(6, 3.6, o.A('rec') / 100); o.unans = 0; fx.rock = 1; this.emit('rock', { o: o.i }); } if (burst > lerp(11, 22, ch / 100) * R.r(.9, 1.4)) { this.finish(f, o, 'KO', s); fx.ko = 1; } } }
    o.hp.head = Math.max(1, o.hp.head); if (!this.res && o.unans > lerp(13, 27, (o.A('hrt') + o.A('chin')) / 200) && o.rock > 0) { this.finish(f, o, 'TKO', s); fx.ko = 1; } return fx;
  }
  knock(f, o, s, body, leg) {
    if (this.res) return false; o.kdN++; f.add('kd'); f.rnd.dmg += 12; if (this.mode === 'grap') { if (body) { o.hp.body = 14; o.unans += 8; } return false; }
    if (o.kdN >= 4 || (body && this.R.p(.55 - o.A('hrt') * .003)) || (leg && this.R.p(.45))) { this.finish(f, o, 'TKO', s, body ? 'golpe no corpo' : leg ? 'chutes na perna' : 'nocautes sucessivos'); return true; }
    this.downI = o.i; this.downT = 3.9; this.rising = false; o.act = o.q = null; if (!body && !leg) { o.rock = lerp(7, 4, o.A('rec') / 100); o.hp.head = Math.max(o.hp.head, 16); } o.hp.body = Math.max(o.hp.body, 14); o.unans = 0; o.block = o.wantBlock = 0; this.emit('kd', { f: f.i, o: o.i, s: s.id, body: !!body, leg: !!leg }); return true;
  }
  resolveTD(f, o, A) {
    const d = this.dist(); if (d > 1.05) { this.emit('tdMiss', { f: f.i }); f.stun = .3; return; } let e = f.A('wre') * .8 + f.A('str') * .2 - o.A('tdd') * .8 - o.A('str') * .2 + (f.st - o.st) * .22 + (o.act?.k === 'str' ? 16 : 0) + (o.act?.s?.limb === 'foot' ? 14 : 0) + (o.rock > 0 ? 22 : 0) + (o.offB > 0 ? 26 : 0) /* caiu do voador que errou: sem base */ + (o.block === 1 ? 6 : 0) + (o.wall ? 4 : 0) - (A.kind === 'single' ? 3 : 0) - (A.rw || 0) * 10;
    if (o.spr) { e -= o.dom ? 34 * lerp(1, .5, o.raw('sprawl')) : 34; o.used('sprawl'); } o.spr = false; o.sprT = 0; const p = clamp(.42 + e * .0125, .05, .94);
    if (this.R.p(p)) { f.add('td'); f.used(A.kind === 'single' ? 'single' : 'double'); f.rnd.dmg += 3; this.emit('td', { f: f.i }); this.toGround(f, this.R.w({ guard: 4, half: 3, side: e > 12 ? 3 : 1 }), A.kind === 'single' ? 'single' : 'double'); } else { this.emit('stuff', { f: f.i, o: o.i }); if (this.R.p(.4)) { this.mode = 'grap'; this.pos = 'clinch'; this.top = o.i; this.posT = 0; for (const g of this.f) g.act = g.q = null; this.sep(.62); this.emit('pos', { pos: 'clinch', top: o.i }); } else { f.stun = .5; f.act = null; f.push = { v: 1.6, t: .4 }; } }
  }
  grapple(dt) {
    const T = this.f[this.top], B = this.f[1 - this.top], stp = STANDP.includes(this.pos); this.posT += dt; if (this.pos !== 'clinch') T.add('ctrl', dt * this.o.clock); this.idle += dt; if (!stp) T.rnd.dmg += dt * .12;
    if (this.drop) { const D = this.drop, u0 = D.t / D.dur; D.t += dt; if (u0 < D.land && D.t / D.dur >= D.land) { this.emit('slam', { f: D.by, kind: D.kind }); const o = this.f[1 - D.by]; if (D.kind === 'suplex') { o.hp.body -= 4; o.st = Math.max(4, o.st - 5); } } if (D.t >= D.dur) this.drop = null; this.idle = 0; return; }
    const s = this.sub; if (s) { s.t += dt; const a = this.f[s.by], d = this.opp(a); for (const i of [0, 1]) s.tk[i] = Math.min(2, s.tk[i] + dt * 4.4); s.hv *= Math.exp(-dt * 7); /* disputa parelha não se arrasta: quem está na frente leva */ s.p += dt * Math.sign(s.p - 50 + .001) * clamp((s.t - 5.5) * 2.6, 0, 26); this.drain(a, dt * 1.5); this.drain(d, dt * 1.8); d.rnd.dmg -= 0; a.rnd.dmg += dt * .5;
      if (s.p >= 100) return this.finish(a, d, 'SUB', null, SUBS[s.id].n); if (s.p <= 0) { d.used('subEsc'); this.emit('subEsc', { f: d.i }); this.sub = null; a.stun = .5; const tp = this.top === a.i; if (tp && this.R.p(.35) && !stp) { this.pos = 'guard'; this.top = d.i; this.emit('pos', { pos: 'guard', top: d.i }); } } return; }
    if (stp) this.walk(dt); const t = this.tr; if (t) { t.t += dt; t.bad = Math.max(0, t.bad - dt); if (t.ok === false && t.t > t.dur * t.stop) t.den = 1; if (t.t >= t.dur || t.den === 1) { const f = this.f[t.by], o = this.opp(f); this.tr = null; const base = clamp(.72 + t.edge * .011, .12, .97), ok = t.den === 1 ? false : t.ok || this.hum(o) ? true : t.den === -1 ? this.R.p(clamp(base, .3, .9)) : this.R.p(clamp(base + .15, .3, .99)); f.tries = ok ? 0 : (f.tries || 0) + 1; if (ok) f.used(t.tec); if (ok) this.trDone(f, o, t.o); else { this.emit('deny', { f: o.i, n: t.o[3] }); f.stun = .35; } } return; }
    if (!stp && this.idle > 11 / Math.sqrt(this.o.clock / 2.5)) { this.emit('refStand'); this.toStand(); } if (stp && this.idle > 9) { this.emit('refBreak'); this.toStand(); }
  }
  /** no clinch a dupla não fica parada: quem manda empurra o outro para a grade e os dois giram devagar */
  walk(dt) {
    const [a, b] = this.f, T = this.f[this.top], o = this.opp(T), dx = o.x - T.x, dz = o.z - T.z, d = Math.hypot(dx, dz) || 1, cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, bs = !!(a.act || b.act || this.tr || this.sub), v = (bs ? .06 : .26) * clamp(.7 + (T.st - o.st) * .006, .3, 1.2) * (.6 + .4 * Math.sin(this.posT * 1.1)), w = (bs ? .08 : .34) * Math.sin(this.posT * .7 + .6) * dt; let mx = dx / d * v * dt, mz = dz / d * v * dt;
    if (Math.hypot(cx + mx, cz + mz) > CAGE - .62) mx = mz = 0; const c = Math.cos(w), s = Math.sin(w); for (const g of this.f) { const x = g.x - cx, z = g.z - cz; g.x = cx + mx + x * c + z * s; g.z = cz + mz - x * s + z * c; g.wall = Math.hypot(g.x, g.z) > CAGE - .45 ? 1 : 0; } a.yaw = Math.atan2(b.x - a.x, b.z - a.z); b.yaw = a.yaw + Math.PI;
  }
  trDone(f, o, T) { const to = T[1]; this.emit('trans', { f: f.i, n: T[3], to }); if (to === 'stand') { this.toStand(); return; } if (to === 'trip') { const bk = this.pos === 'cback'; f.add('td'); f.rnd.dmg += bk ? 4 : 3; this.emit('td', { f: f.i }); const to = this.R.w(bk ? { side: 3, back: 2 } : { guard: 2, half: 3, side: 3 }); this.toGround(f, to, !bk ? 'trip' : to === 'back' ? 'mat' : 'suplex'); return; }
    if (this.isTop(f) && !STANDP.includes(to)) { f.add('pass'); f.rnd.dmg += 1.2; } if (T[2]) this.top = f.i; if (to === 'thai' || to === 'cback') this.top = f.i; this.pos = to; this.posT = 0; for (const g of this.f) g.gpT = -9; if (STANDP.includes(to)) this.sep(.62); this.emit('pos', { pos: to, top: this.top }); }
  finish(f, o, m, s, detail) { if (this.res) return; this.res = { w: f.i, method: m, detail: detail || (s && s.n) || '', round: this.round, time: Math.min(this.time, this.o.roundSec), last: s && s.id }; this.closeRound(false); this.emit('end', { ...this.res }); }
  closeRound(judge = true) {
    const [a, b] = this.f; if (judge) { const v = f => f.rnd.dmg + f.rnd.sig * .55 + f.rnd.ctrl * .045 + f.rnd.td * 2.2 + f.rnd.subA * 1.4 + f.rnd.kd * 6 + Math.max(0, f.rnd.fwd) * .15, A = v(a), B = v(b), tot = A + B + 8; const c = []; for (let j = 0; j < 3; j++) { const df = (A - B) / tot + this.R.n() * .055, w = df > 0 ? 0 : 1, l = Math.abs(df) > .5 && Math.max(A, B) > 22 ? 8 : 9; const r = [l, l]; r[w] = 10; c.push(r); this.score[j][0] += r[0]; this.score[j][1] += r[1]; } this.cards.push(c); }
    for (const f of this.f) { f.rstat.push(f.rnd); f.rnd = newStats(); }
  }
  endRound() {
    this.closeRound(); if (this.round >= this.o.rounds) { let w = [0, 0], dr = 0; for (const s of this.score) if (s[0] > s[1]) w[0]++; else if (s[1] > s[0]) w[1]++; else dr++; const W = w[0] >= 2 ? 0 : w[1] >= 2 ? 1 : -1; this.res = { w: W, method: 'DEC', detail: W < 0 ? 'Empate' : w[W] === 3 ? 'unânime' : dr ? 'majoritária' : 'dividida', round: this.round, time: this.o.roundSec }; this.emit('end', { ...this.res }); return; }
    for (const f of this.f) if (this.o.doctor && f.cuts.some(c => c.sev > 3.1) && this.R.p(.5)) { this.res = { w: 1 - f.i, method: 'TKO', detail: 'interrupção médica', round: this.round, time: this.o.roundSec }; this.emit('end', { ...this.res }); return; }
    this.emit('roundEnd', { round: this.round }); this.brk = true;
  }
  /** intervalo: cuidado escolhido no córner = 'cut' | 'swell' | 'rest' | 'legs' */
  nextRound(care = ['rest', 'rest']) { if (!this.brk) return; this.brk = false; this.round++; this.time = 0; this.reset(); for (const f of this.f) { const r = lerp(.5, 1, f.A('rec') / 100), c = care[f.i]; f.rock = 0; f.unans = 0; f.stM = Math.min(100, f.stM + 3 + (c === 'rest' ? 5 : 0)); f.st = Math.min(f.stM, f.st + 45 + (c === 'rest' ? 20 : 0)); f.mx.head = Math.min(100, f.mx.head + 7 * r); f.hp.head = Math.min(f.mx.head, f.hp.head + 30 * r); f.mx.body = Math.min(100, f.mx.body + 6 * r); f.hp.body = Math.min(f.mx.body, f.hp.body + 26 * r); for (const l of ['legL', 'legR']) { f.mx[l] = Math.min(100, f.mx[l] + (c === 'legs' ? 12 : 3)); f.hp[l] = Math.min(f.mx[l], f.hp[l] + (c === 'legs' ? 22 : 9)); }
      for (const q of f.cuts) q.sev = Math.max(.2, q.sev - (c === 'cut' ? 1.3 : .25)); for (const e of ['l', 'r']) f.swell[e] = Math.max(0, f.swell[e] - (c === 'swell' ? .3 : .05)); f.blind = clamp(Math.max(f.swell.l, f.swell.r) - .45, 0, .5) * 1.6; } this.emit('roundStart', { round: this.round }); }
}
