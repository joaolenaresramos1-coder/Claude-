// Teclado, mouse, controle e toque -> comandos do lutador
import { STANDP } from '../sim/data.js'; import { Pad } from './pad.js';
export const KEYS = { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], p1: ['KeyU', 'Mouse0'], p2: ['KeyI', 'Mouse2'], k1: ['KeyJ'], k2: ['KeyK'], hook: ['KeyQ'], upper: ['KeyE'], body: ['ShiftLeft', 'ShiftRight'], block: ['Space'], hl: ['ArrowLeft'], hr: ['ArrowRight'], hd: ['ArrowDown'], hb: ['ArrowUp'], td: ['KeyF'], clinch: ['KeyG'], sub: ['KeyR'], cam: ['KeyV'], stance: ['KeyC'], pause: ['Escape', 'KeyP'] };
const LABEL = { p1: 'U', p2: 'I', k1: 'J', k2: 'K', hook: 'Q', upper: 'E', body: 'Shift', block: 'Espaço', td: 'F', clinch: 'G', sub: 'R', up: 'W', down: 'S', left: 'A', right: 'D', cam: 'V', stance: 'C', pause: 'Esc', hl: '←', hr: '→', hd: '↓', hb: '↑' }, SAY = { hl: 'seta para a esquerda', hr: 'seta para a direita', hd: 'seta para baixo', hb: 'seta para cima' };
/** no controle, as direções são do analógico; no chão, gancho e upper viram as finalizações */
const STK = { up: 'Lu', down: 'Ld', left: 'Ll', right: 'Lr', hl: 'Rl', hr: 'Rr', hd: 'Rd', hb: 'Ru', move: 'L', slip: 'R' }, GND = { sub: 'upper', sub2: 'hook', tap: 'k1' };
/** como os botões da tela se chamam para quem joga no toque */
const TN = { p1: 'soco da frente', p2: 'soco de trás', k1: 'chute da frente', k2: 'chute de trás', hook: 'Gancho', upper: 'Upper', body: 'Corpo', block: 'escudo', td: 'Queda', clinch: 'Clinch', up: 'direcional', down: 'direcional', left: 'direcional', right: 'direcional' }, TI = { p1: 'punch', p2: 'boxing-glove', k1: 'foot-trip', k2: 'high-kick', block: 'shield' };
const pcode = a => STK[a] ?? Pad.of(GND[a] || a);
/** desenho do botão de uma ação no aparelho em uso. No toque, \u0001nome\u0002 vira ícone em `kico` */
export const kb = a => Pad.dev === 'pad' ? Pad.g(pcode(a)) : Pad.dev === 'touch' ? `<kbd data-v="${TN[a] || ''}">${TI[a] ? '\u0001' + TI[a] + '\u0002' : TN[a] || ''}</kbd>` : `<kbd${SAY[a] ? ` data-v="${SAY[a]}"` : ''}>${LABEL[a] || ''}</kbd>`;
/** nome por escrito do botão de uma ação */
export const kn = a => Pad.dev === 'pad' ? Pad.t(pcode(a)) : Pad.dev === 'touch' ? TN[a] || '' : LABEL[a] || '';
/** escolhe o texto do aparelho em uso: teclado, toque, controle */
export const by = (key, touch, pad = key) => Pad.dev === 'touch' ? touch : Pad.dev === 'pad' ? pad : key;
const DP = ['up', 'down', 'left', 'right'];
export class Input {
  constructor() { this.d = {}; this.hit = {}; this.ph = {}; this.t = {}; this.tp = {}; this.ax = { x: 0, y: 0 }; this.hx = { x: 0, y: 0 }; this.on = false; this.pp = {}; this.tap = {}; this.seen = Pad.n.slice(); this.fl = { k: '', t: 0, n: 1 }; const map = {}; for (const a in KEYS) for (const k of KEYS[a]) map[k] = a; this.mash = this.mh = 0; const press = (k, v, e) => { const a = map[k]; if (!a || !this.on || Pad.echo() || (this.sub && v && k.startsWith('Mouse'))) return; /* na finalização o clique já conta na tela toda */ if (e.target?.closest?.('input,textarea,select')) return; if (!k.startsWith('Mouse')) e.preventDefault(); if (v && !this.d[a]) { this.hit[a] = 1; const n = performance.now(); if (n - (this.tap[a] || 0) < 260) this.hit['dbl_' + a] = 1; this.tap[a] = n; } this.d[a] = v; };
    addEventListener('keydown', e => { if (!e.repeat) press(e.code, 1, e); else if (map[e.code] && this.on) e.preventDefault(); }); addEventListener('keyup', e => press(e.code, 0, e)); addEventListener('mousedown', e => { if (e.target.tagName === 'CANVAS') press('Mouse' + e.button, 1, e); }); addEventListener('mouseup', e => press('Mouse' + e.button, 0, e)); addEventListener('contextmenu', e => { if (this.on) e.preventDefault(); }); addEventListener('blur', () => { this.d = {}; }); }
  get pad() { return Pad.dev === 'pad'; } get touch() { return Pad.dev === 'touch'; }
  poll() {
    Pad.poll(); const A = Pad.acts(); for (const a in this.pp) this.pp[a] = 0; for (let i = 0; i < 16; i++) { const a = A[i]; if (Pad.n[i] > this.seen[i]) { this.seen[i] = Pad.n[i]; if (a) this.hit[a] = this.ph[a] = 1; if (i > 11) this.hit[DP[i - 12]] = 1; } if (a && Pad.b[i]) this.pp[a] = 1; } const gx = Pad.L.x, gy = Pad.L.y, hx = Pad.R.x, hy = Pad.R.y;
    const D = a => this.d[a] || this.pp[a] || this.t[a] ? 1 : 0; this.D = D; /* dois empurrões no direcional = passo rápido */ const sx = gx || this.tp.x || 0, sy = -gy || this.tp.y || 0, l = Math.hypot(sx, sy), F = this.fl; if (l < .35) F.n = 1; else if (l > .8 && F.n) { const k = Math.abs(sx) > Math.abs(sy) ? (sx > 0 ? 'right' : 'left') : sy > 0 ? 'up' : 'down', t = performance.now(); if (F.k === k && t - F.t < 380) { this.hit['dbl_' + k] = 1; F.k = ''; } else { F.k = k; F.t = t; } F.n = 0; } this.ax.x = (D('right') - D('left')) || gx || this.tp.x || 0; this.ax.y = (D('up') - D('down')) || -gy || this.tp.y || 0; this.hx.x = (D('hr') - D('hl')) || hx || this.tp.hx || 0; this.hx.y = (D('hd') - D('hb')) || hy || this.tp.hy || 0; }
  take(a) { const v = this.hit[a]; this.hit[a] = 0; return v; } /** só se veio do controle */ takeP(a) { const v = this.ph[a]; this.ph[a] = 0; return v; }
  /** esquece o que foi apertado antes; botão que ainda está preso não conta de novo */
  clear() { this.mash = this.mh = 0; this.hit = {}; this.ph = {}; this.d = {}; this.seen = Pad.n.slice(); }
}
/** me: quem bate. Quem não sabe o giratório (ou a liga proíbe) solta o golpe que os botões davam antes */
export function pickStrike(limb, q, e, b, me) { const sabe = t => !me || me.can(t); if (limb === 0) return b ? (q ? 'bHookL' : 'bJab') : q && e && sabe('spinF') ? 'spinF' : q ? 'hookL' : e ? 'upL' : 'jab'; if (limb === 1) return b ? (q ? 'bHookR' : 'bCross') : q && e ? 'elbow' : q ? 'hookR' : e ? 'upR' : 'cross'; if (limb === 2) return q ? 'hkL' : b ? 'bkL' : e ? 'teepL' : 'lkL'; return q && b && sabe('spinK') ? 'spinK' : q ? 'hkR' : b && e ? 'side' : b ? 'bkR' : e ? 'teep' : 'lkR'; }
/** na finalização qualquer botão serve */
const MASH = ['block', 'p1', 'p2', 'k1', 'k2', 'sub', 'sub2', 'hook', 'upper', 'body', 'td', 'clinch'];
export class Human {
  constructor(F, i, inp) { this.human = true; this.F = F; this.me = F.f[i]; this.op = F.f[1 - i]; this.in = inp; this.p = {}; this.dl = null; }
  tick(dt) {
    const { F, me, in: n } = this; n.poll(); n.sub = !!F.sub; const D = n.D, ax = n.ax, dir = () => { for (const [k, d] of [['up', 'W'], ['left', 'A'], ['right', 'D'], ['down', 'S']]) if (n.take(k)) return d; const s = Math.abs(ax.x) > Math.abs(ax.y) ? (ax.x > .6 ? 'D' : ax.x < -.6 ? 'A' : null) : (ax.y > .6 ? 'W' : ax.y < -.6 ? 'S' : null); const o = s && s !== this.dl && (n.pad || n.touch) ? s : null; this.dl = s; return o; };
    const any = (...L) => { let g = 0; for (const a of L) if (n.take(a)) g = 1; return g; }, strikes = f => { for (const [a, l] of [['p1', 0], ['p2', 1], ['k1', 2], ['k2', 3]]) if (n.take(a)) f(l); };
    if (F.downI >= 0) { if (F.downI !== me.i) { me.mv = { f: ax.y > 0 ? 1 : 0, s: 0 }; if (any('p1', 'p2', 'k1', 'k2', 'clinch', 'td')) F.follow(me); if (n.take('down') || ax.y < -.5) F.standUp(me); } else n.hit = {}; return; }
    if (F.sub) { me.mv = { f: 0, s: 0 }; let c = n.mash; for (const a of MASH) if (n.take(a)) c++; n.mash = 0; if (c) F.subPress(me, c); else if (n.mh || MASH.some(D)) F.subWork(me, .8, dt); /* segurar também empurra, mais fraco */ n.hit = {}; n.ph = {}; return; } n.mash = 0;
    if (F.mode === 'grap') { me.mv = { f: 0, s: 0 }; me.wl = { x: 0, y: 0, b: 0 }; me.wantBlock = D('block') ? (D('body') ? 2 : 1) : 0; const d = dir(); if (F.tr) { if (d && F.tr.by !== me.i) F.deny(me, d); strikes(() => { }); n.ph = {}; return; } if (d) F.move(me, d); const S = F.subOpts(me); if (n.take('sub') || n.takeP('upper')) F.submit(me, !n.pad && D('hook') && S[1] ? S[1] : S[0]); if ((n.take('sub2') || n.takeP('hook')) && S[1]) F.submit(me, S[1]); const st = STANDP.includes(F.pos), top = F.isTop(me); strikes(l => F.strike(me, st ? F.clst(me)[l] : top ? ['gHook', 'gPunch', 'gBody', 'gElbow'][l] : 'gUp')); any('td', 'clinch', 'stance'); return; }
    me.mv = { f: ax.y, s: -ax.x }; for (const [k, x, z] of [['up', 0, 1], ['down', 0, -1], ['left', 1, 0], ['right', -1, 0]]) if (n.take('dbl_' + k)) F.dashTo(me, x, z); any('up', 'down', 'left', 'right');
    me.wantBlock = D('block') ? (D('body') ? 2 : 1) : 0; me.wl = { x: -n.hx.x, y: Math.max(0, n.hx.y), b: Math.max(0, -n.hx.y) }; if (this.op.act?.k === 'td' && (n.hx.y > .5 || ax.y < -.5 || (D('block') && D('body')))) F.sprawl(me);
    strikes(l => F.strike(me, pickStrike(l, D('hook'), D('upper'), D('body'), me), {})); if (n.take('td')) F.takedown(me, D('hook') ? 'single' : 'double'); if (n.take('clinch')) F.clinch(me); if (n.take('stance') && !me.act) { me.south = !me.south; F.emit('stance', { f: me.i }); } any('sub', 'sub2'); n.ph = {};
  }
}
