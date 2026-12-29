// A força de uma finalização: um mecanismo só para todas. Daqui sai quanto a pegada está fechada agora e o que cada corpo faz com isso.
// Quem ataca aperta em ondas (aperta, segura, respira); quem se defende briga em arrancos (ponte, quadril que foge, tronco e cabeça que viram, pé que procura apoio) e troca a mão livre de lugar.
// Quem usa: duo.js (subm e tie) pede step() a cada quadro; bind.js (live) refaz os números das metas de grips.js com p e f; pose() mexe no que não é meta (coluna, pescoço, pés, dedos).
import { FREE } from './grips.js';
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
/** força 0 a 1 no tempo t de um esforço: sobe em u, segura h, desce em d */
const wave = (t, u, h, d) => t < u ? sm(t / u) : t < u + h ? 1 : 1 - sm((t - u - h) / d);
/** como cada finalização reage. b: ponte; s: quadril que foge; t: tronco que vira; k: cabeça; ft: passo do pé de quem se defende (m); cu: dedos de quem ataca [esquerda, direita] */
const KIND = {
  kim_low: { b: .7, s: 1, t: .8, k: 1, ft: .07, cu: [.9, .95] }, kim_half: { b: 1, s: 1, t: 1, k: 1, ft: .08, cu: [.95, .9] }, kim: { b: 1, s: 1, t: 1, k: 1, ft: .1, cu: [.9, .95] },
  arm: { b: 1, s: .8, t: 1, k: .5, ft: .1, cu: [.9, .9] }, arm_guard: { b: .8, s: 1, t: .8, k: .6, ft: .08, cu: [.9, .9] }, tri: { b: 1, s: 1, t: .8, k: .4, ft: .08, cu: [.35, .35] },
  rnc: { b: .8, s: .9, t: .7, k: .5, ft: .09, cu: [.35, .85] }, hand: { b: 1, s: .9, t: .6, k: .4, ft: .09, cu: [.8, .8] }, hand_mount: { b: 1, s: .9, t: .6, k: .4, ft: .09, cu: [.8, .8] }, guil: { b: .5, s: .7, t: .6, k: .4, ft: 0, cu: [.85, .9] },
};
/** estrangulamento em que quem ataca está por cima: em parte das vezes quem se defende apaga em vez de bater */
const CHOKE = { rnc: 1, hand: 1, hand_mount: 1 }; /* triângulo e guilhotina acabam com os dois se levantando: ali ele sempre bate */
export class Struggle {
  constructor() { this.seed = 7; this.f = { z: 0, e: 0, b: 0, s: 0, t: 0, k: 0, br: 0, l: [0, 0, 0], r: [0, 0, 0], h: [1, 0, 0] }; this.reset(); }
  /** sorteio próprio: o desenho não pode gastar o sorteio da luta */
  rnd(a = 0, b = 1) { this.seed = (this.seed * 1103515245 + 12345) % 2147483648; return a + (b - a) * this.seed / 2147483648; }
  reset(id = null) {
    this.id = id; this.t = 0; this.p = 0; this.q = 0; this.v = 0; this.on = 0; this.A = { t: 0, u: .3, h: .4, d: .4, z: .25, a: .7 }; this.D = null; this.wt = this.rnd(.2, .6); this.ph = this.rnd(0, 6); this.st = { l: { t: 9, x: 0, z: 0, X: 0, Z: 0 }, r: { t: 9, x: 0, z: 0, X: 0, Z: 0 } }; this.sw = this.rnd(1, 1.8); this.i = 0;
    this.tt = 0; this.ko = false; this.kk = 0; const f = this.f; f.z = f.e = f.b = f.s = f.t = f.k = f.br = 0; f.l.fill(0); f.r.fill(0); f.h[0] = 1; f.h[1] = f.h[2] = 0;
  }
  /** raw: barra de 0 a 1; on: a pegada já chegou e ninguém bateu nem soltou; fim: acabou, a mão livre vai para onde ela bate */
  step(id, raw, on, dt, fim) {
    if (id !== this.id) this.reset(id); const f = this.f, K = KIND[id] || KIND.kim, ex = r => 1 - Math.exp(-dt * r); this.t += dt; this.on += ((on ? 1 : 0) - this.on) * ex(on ? 3 : 8); const n = this.on;
    // a barra mexe na maior parte do tempo entre 0 e 60: a curva faz esse pedaço aparecer
    const q = 1 - Math.pow(1 - cl(raw), 1.35), v = dt > 0 ? (q - this.q) / dt : 0; this.q = q; this.v += (Math.max(-1, Math.min(1, v * 4)) - this.v) * ex(3);
    { /* quem ataca */ const A = this.A; A.t += dt; if (A.t > A.u + A.h + A.d + A.z) { A.t = 0; A.u = this.rnd(.24, .36); A.h = this.rnd(.45, 1.1); A.d = this.rnd(.35, .5); A.z = this.rnd(.15, .55); A.a = this.rnd(.6, .85) + .2 * q; } f.e += (cl(wave(A.t, A.u, A.h, A.d) * (A.a + Math.max(0, this.v) * .3) + .06 * Math.sin(this.t * 7 + this.ph)) * n - f.e) * ex(14); }
    { /* quem se defende */ let D = this.D; if (!D && (this.wt -= dt) <= 0) { const g = () => this.rnd() < .5 ? -1 : 1, m = this.rnd(), w = this.rnd(.7, 1) * (1 - .25 * q) + Math.max(0, -this.v) * .25; D = this.D = { t: 0, u: this.rnd(.16, .26), h: this.rnd(.12, .4), d: this.rnd(.3, .45), b: m < .45 ? w : w * .3, s: (m > .35 && m < .8 ? w : w * .4) * g(), T: (m > .65 ? w : w * .4) * g(), k: w * g() }; const s = this.rnd() < .5 ? 'l' : 'r', S = this.st[s]; S.t = 0; S.x = S.X; S.z = S.Z; S.X = this.rnd(-1, 1) * K.ft; S.Z = this.rnd(-1, 1) * K.ft; }
      const w = D ? wave(D.t, D.u, D.h, D.d) * n : 0, y = ex(16); f.b += ((D?.b || 0) * w * K.b - f.b) * y; f.s += ((D?.s || 0) * w * K.s - f.s) * y; f.t += ((D?.T || 0) * w * K.t - f.t) * y; f.k += ((D?.k || 0) * w * K.k - f.k) * y; if (D && (D.t += dt) > D.u + D.h + D.d) { this.D = null; this.wt = this.rnd(.15, .55) * (1 - .3 * q); } }
    for (const s of 'lr') { const S = this.st[s], o = f[s], u = S.t < .3 ? sm(S.t / .3) : 1; S.t += dt; o[0] = (S.x + (S.X - S.x) * u) * n; o[2] = (S.z + (S.Z - S.z) * u) * n; o[1] = S.t < .3 && K.ft ? .055 * 4 * u * (1 - u) * n : 0; }
    f.br = Math.sin(this.t * 6.2 + this.ph) * (.6 + .4 * q);
    /* mão livre: troca de lugar de tempos em tempos; com a barra alta larga o apoio e vai brigar com a pegada */ const N = FREE[id]?.T.length || 0, F = FREE[id]; if (N) { if ((this.sw -= dt) <= 0) { this.sw = this.rnd(1.2, 2.5) * (1 - .25 * q); let j = 1 + Math.floor(this.rnd() * (N - 1)); if (j === this.i) j = j % (N - 1) + 1; if (F.hi) this.i = q < .42 ? 0 : j; else if (this.i) { /* de uma briga para a outra passa pelo primeiro lugar (o apoio): é o caminho por onde o braço cabe */ this.i = 0; this.sw = this.rnd(.5, 1.2); } else this.i = this.last = j === this.last && N > 2 ? j % (N - 1) + 1 : j; } if (F.hi && this.i === 0 && q > .5) { this.i = 1; this.sw = 1.5; } for (let j = 0; j < 3; j++) f.h[j] = j === (fim && !(this.ko && this.kk < .3) ? F.tap || 0 : n > .15 ? this.i : 0) ? 1 : 0; }
    { /* desistiu: a mão chega e bate, três a quatro vezes por segundo, até o juiz parar. Ou apagou (ko): a força some, a mão escorrega e fica largada, a cabeça cai e os olhos fecham (duo.js) */ if (fim && !this.tt) this.ko = !!CHOKE[id] && this.rnd() < (this.pk ?? .35); this.tt = fim ? this.tt + dt : 0; this.kk = this.ko ? sm(this.tt / .7) : 0; const u = this.tt - .3; f.z = u > 0 && !this.ko ? .2 * (.5 - .5 * Math.cos(u * 21)) : 0; }
    /* fechado agora: a barra, mais a onda de quem aperta, menos o arranco de quem escapa */ const r = Math.max(f.b, Math.abs(f.s), Math.abs(f.t)); this.p = cl(q + (.09 * f.e - .07 * r) * n * (q < .97 ? 1 : 0)); return this.p;
  }
  /** o que não é meta: coluna, pescoço, pés e dedos. R 0: papel A (quem domina a posição); att: este é quem ataca */
  pose(q, R, att, w) {
    const f = this.f, K = KIND[this.id] || KIND.kim, F = FREE[this.id], low = att, z = { ...q }, e = f.e * w; if (low) { z.sp = [q.sp[0] + 4 * e + f.br * .9 * w, q.sp[1] + f.t * 2 * w, q.sp[2]]; z.nk = [q.nk[0] + 5 * e, q.nk[1], q.nk[2] + 3 * e]; for (const s of 'lr') { const h = q['h' + s]; if (h) z['h' + s] = { ...h, cu: (h.cu ?? .5) + (cl(K.cu[s === 'l' ? 0 : 1] + .08 * f.e) - (h.cu ?? .5)) * w }; } return z; }
    const m = Math.abs(f.t) + Math.abs(f.s); z.sp = [q.sp[0] - 5 * f.b * w + f.br * 1.3 * w, q.sp[1] + 6 * f.t * w, q.sp[2] + 4 * f.s * w]; z.nk = [q.nk[0] - (6 * f.b - 4 * f.e) * w, q.nk[1] + 13 * f.k * w, q.nk[2] + 5 * f.s * w]; const fs = F?.s, i = f.h.indexOf(1), kk = this.kk; if (kk) { z.sp = [z.sp[0] + 6 * kk, z.sp[1], z.sp[2]]; z.nk = [z.nk[0] + 16 * kk, z.nk[1] + 8 * kk, z.nk[2] + 12 * kk]; }
    for (const s of 'lr') { const o = f[s], a = q['f' + s], h = q['h' + s]; if (a?.t === 'x' && (o[0] || o[1] || o[2])) z['f' + s] = { ...a, a: a.a.clone().add({ x: o[0] * w, y: o[1] * w, z: o[2] * w }), kn: a.kn.clone().add({ x: o[0] * w * .5, y: o[1] * w * .6, z: o[2] * w * .5 }) }; if (h) { const c = s === fs ? F.cu?.[i] ?? (F.hi && i === 0 ? .85 : F.s && !F.hi && i === 0 ? .15 : .3) : F ? .72 + .28 * Math.min(1, m + f.e * .6) /* mão presa: fecha o punho para resistir */ : .6; z['h' + s] = { ...h, cu: (h.cu ?? .5) + (c + (.22 - c) * kk - (h.cu ?? .5)) * w }; } } return z;
  }
}
