// Controle de videogame: acha o aparelho, lê botões e analógicos, sabe o nome e o desenho de cada botão, vibra,
// guarda as trocas feitas pela pessoa e diz qual aparelho está em uso agora: 'key' (teclado), 'pad' (controle) ou 'touch' (dedo).
// Os números dos botões são os do padrão do navegador: 0 baixo, 1 direita, 2 esquerda, 3 cima, 4 e 5 ombros, 6 e 7 gatilhos,
// 8 e 9 centro, 10 e 11 apertar os analógicos, 12 a 15 direcional (cima, baixo, esquerda, direita).
const N = 16, COARSE = matchMedia('(pointer:coarse)').matches, zero = () => new Array(N).fill(0);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, ln = 'fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="square"';
/** famílias: escrita de cada botão, como a voz fala e como a pessoa conhece o aparelho */
export const FAMS = {
  xb: { n: 'Xbox', b: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3'], v: ['A', 'B', 'xis', 'ípsilon', 'L B', 'R B', 'L T', 'R T', 'View', 'Menu', 'L 3', 'R 3'] },
  ps: { n: 'PlayStation', b: ['Xis', 'Círculo', 'Quadrado', 'Triângulo', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3'], v: ['xis', 'bolinha', 'quadrado', 'triângulo', 'L 1', 'R 1', 'L 2', 'R 2', 'Create', 'Options', 'L 3', 'R 3'] },
  nin: { n: 'Switch', b: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3'], v: ['B', 'A', 'ípsilon', 'xis', 'L', 'R', 'Z L', 'Z R', 'menos', 'mais', 'L 3', 'R 3'] }
};
const PSI = [svg(`<path d="M6 6l12 12M18 6 6 18" ${ln}/>`), svg(`<circle cx="12" cy="12" r="7.300" ${ln}/>`), svg(`<path d="M5.600 5.600h12.800v12.800H5.600z" ${ln}/>`), svg(`<path d="M12 4.800 19.500 18H4.500z" ${ln}/>`)];
const VIEW = svg('<path d="M4 4h11v3h-8v7H4zM9 9h11v11H9z" fill="currentColor"/>'), MENU = svg('<path d="M4 5h16v3H4zM4 10.500h16v3H4zM4 16h16v3H4z" fill="currentColor"/>');
const ARM = ['M9 9V2h6v7l-3 3z', 'M9 15v7h6v-7l-3-3z', 'M9 9H2v6h7l3-3z', 'M15 9h7v6h-7l-3-3z'], DIRN = ['cima', 'baixo', 'esquerda', 'direita'];
const dpad = k => svg(ARM.map((d, i) => `<path d="${d}" class="${k < 0 || i === k ? 'l' : 'o'}"/>`).join(''));
/** analógico: s = 'L' ou 'R'; as pontas acesas mostram para onde empurrar */
const TIP = { u: 'M12 0l6.200 6.600H5.800z', d: 'M12 24l6.200-6.600H5.800z', l: 'M0 12 6.600 5.800v12.400z', r: 'M24 12 17.400 5.800v12.400z' }, OFF = { u: [0, 3.2], d: [0, -3.2], l: [3.2, 0], r: [-3.2, 0] };
/** com uma ponta só, o analógico recua e a seta cresce: dá para ler de longe */
const stick = (s, d) => { const [x, y] = d.length === 1 ? OFF[d] : [0, 0], r = d.length === 1 ? 6.8 : d ? 5 : 8.6, f = d.length > 1 ? 7.5 : d ? 9.5 : 11; return svg(`${[...d].map(q => `<path d="${TIP[q]}" class="l"/>`).join('')}<circle cx="${12 + x}" cy="${12 + y}" r="${r}" class="c"/><text x="${12 + x}" y="${12 + y + f * .35}" text-anchor="middle" style="font-size:${f}px">${s}</text>`); };
/** ações da luta e os botões de fábrica. ALT: segundo botão, vale enquanto não foi usado para outra coisa */
export const ACTS = [['p1', 'Soco da frente', 2], ['p2', 'Soco de trás', 3], ['k1', 'Chute da frente', 0], ['k2', 'Chute de trás', 1], ['hook', 'Gancho e chute alto (segurar)', 4], ['upper', 'Upper e chute frontal (segurar)', 5], ['body', 'Golpe no corpo (segurar)', 6], ['block', 'Bloquear (segurar)', 7], ['td', 'Queda', 12], ['clinch', 'Clinch', 14], ['stance', 'Trocar a base', 13], ['cam', 'Trocar a câmera', 8]];
const ALT = { 10: 'clinch', 11: 'td' }, HAT = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
/** controle sem o padrão do navegador (USB genérico): palpite inicial; o ajuste guiado em Opções acerta o resto */
const RAW = [2, 1, 3, 0, 4, 5, 6, 7, 8, 9, 10, 11];
class Pads {
  constructor() {
    this.on = false; this.dev = COARSE ? 'touch' : 'key'; this.hap = COARSE && typeof navigator.vibrate === 'function'; /* celular que vibra */ this.b = zero(); this.v = zero(); this.n = zero(); this.L = { x: 0, y: 0 }; this.R = { x: 0, y: 0 }; this.id = ''; this.ix = -1; this.fam_ = 'xb'; this.std = true; this.blocked = false; this.S = new Map(); this.sub = new Set(); this.src = null; this.own = {}; this.busy = 0;
    if (navigator.gamepadInputEmulation) try { navigator.gamepadInputEmulation = 'gamepad'; } catch { /* só existe no navegador do Xbox */ }
    // quem mexeu por último manda nos botões mostrados
    let mx = null, my = 0; const go = d => this.use(d); addEventListener('keydown', e => { if (e.isTrusted && !this.echo()) go('key'); }, true); addEventListener('pointerdown', e => { if (e.isTrusted) go(e.pointerType === 'touch' ? 'touch' : 'key'); }, true);
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !e.isTrusted) return; const far = mx !== null && Math.hypot(e.clientX - mx, e.clientY - my) > 14; if (far) go('key'); if (far || mx === null || this.dev === 'key') { mx = e.clientX; my = e.clientY; } }, true);
    addEventListener('gamepaddisconnected', () => this.poll());
  }
  /** escolhas da pessoa: ficam nas opções salvas do jogo (fam, vib, dz, map: trocas, cal: ajuste guiado por aparelho) */
  get o() { return this.src?.() || this.own; }
  /** alguns navegadores mandam também uma tecla para cada botão do controle: essa não conta como teclado */
  echo() { return this.dev === 'pad' && performance.now() - (this.last || 0) < 130; }
  /** avisa quem se inscreveu: ('dev'), ('on', nome), ('off', nome) */
  listen(f) { this.sub.add(f); return () => this.sub.delete(f); } tell(...a) { for (const f of this.sub) f(...a); }
  use(d) { if (d === this.dev) return; this.dev = d; const c = document.documentElement.classList; c.toggle('ctl', d === 'pad'); c.toggle('tc', d === 'touch'); this.tell('dev', d); }
  get fam() { return FAMS[this.o.fam] ? this.o.fam : this.fam_; }
  /** nos controles da Nintendo quem confirma é o botão da direita */
  get ok() { return this.fam === 'nin' ? 1 : 0; } get no() { return this.fam === 'nin' ? 0 : 1; }
  /** estado de um aparelho já no formato padrão: botões de 0 a 1 e os dois analógicos */
  read(g) {
    const B = g.buttons, A = g.axes, val = i => { const q = B[i]; return q ? (q.pressed ? Math.max(.6, q.value || 0) : q.value || 0) : 0; }, v = zero(); let ax = [A[0] || 0, A[1] || 0, A[2] || 0, A[3] || 0]; const cal = this.o.cal?.[g.id];
    if (cal) { for (let i = 0; i < N; i++) { const c = cal.b[i]; if (!c) continue; v[i] = c[0] === 'b' ? val(c[1]) : c[0] === 'h' ? (this.hat(A[c[1]], c[2]) ? 1 : 0) : Math.max(0, Math.min(1, ((A[c[1]] ?? c[3]) - c[3]) * c[2] / Math.max(.4, 1 - c[3] * c[2]))); } ax = [0, 1, 2, 3].map(i => { const c = cal.a[i]; return c ? (A[c[0]] || 0) * c[1] : 0; }); return { v, ax }; }
    if (g.mapping === 'standard') { for (let i = 0; i < N; i++) v[i] = val(i); return { v, ax }; }
    for (let i = 0; i < 12; i++) v[i] = val(RAW[i]); const n = A.length; if (n >= 10) { /* só vale como direcional depois de visto solto, fora da faixa */ const H = this.H ||= {}; if (Math.abs(A[9]) > 1.05) H[g.index] = 1; for (let k = 0; k < 4; k++) if (H[g.index] && this.hat(A[9], k)) v[12 + k] = 1; ax[2] = A[2] || 0; ax[3] = A[5] || 0; } else if (n >= 6) { const x = A[n - 2], y = A[n - 1]; if (y < -.8) v[12] = 1; if (y > .8) v[13] = 1; if (x < -.8) v[14] = 1; if (x > .8) v[15] = 1; } else for (let k = 0; k < 4; k++) v[12 + k] = val(12 + k); return { v, ax };
  }
  /** direcional que chega como um eixo só, em oito posições */
  hat(a, k) { if (a === undefined || a < -1.05 || a > 1.05) return false; const p = HAT[Math.round((a + 1) * 3.5) % 8]; return k === 0 ? p[1] < 0 : k === 1 ? p[1] > 0 : k === 2 ? p[0] < 0 : p[0] > 0; }
  list() { try { return [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected !== false); } catch { this.blocked = true; return []; } }
  /** lê tudo. Pode ser chamado várias vezes por quadro: apertos novos só entram na conta uma vez */
  poll() {
    const L = this.list(); let use = null, act = false; for (const g of L) {
      let s = this.S.get(g.index); if (!s || s.id !== g.id) { s = { id: g.id, d: zero(), n: zero(), r: null, q: 0 }; this.S.set(g.index, s); } const r = this.read(g); s.v = r.v; s.ax = r.ax; s.g = g; s.r ||= r.ax.map(v => Math.abs(v) > .5 ? v : 0); let mv = false; // eixo parado longe do zero não conta como mexida
      for (let i = 0; i < N; i++) { const p = s.v[i] > (s.d[i] ? .25 : .42) ? 1 : 0; if (p && !s.d[i]) { s.n[i]++; mv = true; } s.d[i] = p; } for (let i = 0; i < 4; i++) { if (Math.abs(s.ax[i]) < .3) s.r[i] = 0; if (Math.abs(s.ax[i] - s.r[i]) > .55 && Math.abs(s.ax[i]) > .55 && !s.r[i]) mv = true; } s.mv = mv; if (mv && (!act || g.index === this.ix)) { use = s; act = true; }
    }
    for (const k of [...this.S.keys()]) if (!L.some(g => g.index === k)) this.S.delete(k); const cur = this.S.get(this.ix); use ||= cur || (L.length ? this.S.get(L[0].index) : null);
    if (!use) { if (this.on) { const n = this.label(); this.on = false; this.ix = -1; this.b = zero(); this.v = zero(); this.L.x = this.L.y = this.R.x = this.R.y = 0; this.tell('off', n); if (this.dev === 'pad') this.use(COARSE ? 'touch' : 'key'); } return; }
    if (use.g.index !== this.ix || use.id !== this.id) { const neu = !this.on || use.id !== this.id; this.ix = use.g.index; this.id = use.id; this.std = use.g.mapping === 'standard' || !!this.o.cal?.[use.id]; this.fam_ = this.guess(use.id); this.base = this.n.map((v, i) => v - use.n[i] + (use.d[i] && act ? 1 : 0)); this.on = true; if (neu) this.tell('on', this.label()); }
    // conta de apertos: cada parte do jogo compara com o último número que viu
    for (let i = 0; i < N; i++) this.n[i] = Math.max(this.n[i], this.base[i] + use.n[i]); this.b = use.d; this.v = use.v; const [a, b, c, d] = use.ax; this.dz(this.L, a - use.r[0], b - use.r[1]); this.dz(this.R, c - use.r[2], d - use.r[3]); if (act) { this.last = performance.now(); this.use('pad'); }
  }
  /** zona morta redonda: solta em zero, encosta em um, sem degrau no meio */
  dz(o, x, y) { const m = Math.hypot(x, y), z = this.o.dz ?? .22; if (m < z) { o.x = o.y = 0; return; } const k = Math.min(1, (m - z) / (.94 - z)) / m; o.x = x * k; o.y = y * k; }
  guess(id) { const s = id.toLowerCase(); return /054c|playstation|dualshock|dualsense|wireless controller|ps[345]/.test(s) && !/xbox|045e/.test(s) ? 'ps' : /057e|nintendo|switch|joy-?con|pro controller/.test(s) ? 'nin' : 'xb'; }
  label() { const s = this.id.replace(/\(.*?\)/g, '').replace(/vendor:.*$|extended gamepad/ig, '').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').trim(); return !s || /^wireless controller$/i.test(s) ? 'Controle de ' + FAMS[this.fam_].n : /xinput/i.test(this.id) && !/xbox/i.test(s) ? 'Controle compatível com Xbox' : s.slice(0, 40); }
  // ---------- ações da luta ----------
  /** botão de fábrica ou trocado pela pessoa */
  of(a) { return this.o.map?.[a] ?? ACTS.find(q => q[0] === a)?.[2] ?? (a === 'pause' ? 9 : -1); }
  /** o que cada botão faz: monta uma vez e refaz quando algo é trocado */
  acts() { const k = JSON.stringify(this.o.map || {}); if (k !== this.ak) { this.ak = k; this.am = Array.from({ length: N }, () => ''); for (const [a] of ACTS) this.am[this.of(a)] = a; this.am[9] = 'pause'; for (const i in ALT) this.am[i] ||= ALT[i]; } return this.am; }
  /** troca: quem estava no botão novo fica com o antigo */
  swap(a, i) { const m = this.o.map ||= {}, old = this.of(a), who = ACTS.find(q => q[0] !== a && this.of(q[0]) === i); if (who) m[who[0]] = old; m[a] = i; for (const [q, , d] of ACTS) if (m[q] === d) delete m[q]; }
  // ---------- escrita ----------
  /** desenho de um botão. c: número, 'dp' (direcional inteiro) ou analógico: 'L', 'R' seguidos das pontas acesas (u, d, l, r) */
  g(c, fam = this.fam) { let h, k, v; if (c === 'dp') { h = dpad(-1); k = 'dp'; v = 'o direcional'; } else if (typeof c === 'string') { h = stick(c[0], c.slice(1)); k = 'st'; v = `o analógico ${c[0] === 'L' ? 'esquerdo' : 'direito'}${c.length === 2 ? ' para ' + { u: 'cima', d: 'baixo', l: 'a esquerda', r: 'a direita' }[c[1]] : ''}`; } else if (c >= 12) { h = dpad(c - 12); k = 'dp'; v = 'direcional para ' + DIRN[c - 12]; } else { const F = FAMS[fam]; v = F.v[c]; h = fam === 'ps' && c < 4 ? PSI[c] : c === 8 && fam !== 'nin' ? VIEW : c === 9 && fam !== 'nin' ? MENU : F.b[c]; k = c < 4 ? 'f' + c : c < 8 ? 'sh' : c < 10 ? 'ce' : 'cl'; } return `<kbd class="gb ${k} ${fam}" data-v="${v}">${h}</kbd>`; }
  /** nome escrito, para frases sem desenho */
  t(c, fam = this.fam) { return typeof c === 'string' ? (c[0] === 'L' ? 'analógico esquerdo' : 'analógico direito') : c >= 12 ? 'direcional para ' + DIRN[c - 12] : FAMS[fam].b[c]; }
  // ---------- vibração ----------
  /** f: motor pesado, w: motor leve (0 a 1), ms: duração. Uma vibração fraca nunca corta uma forte */
  buzz(f, w, ms) { if (this.o.vib === 0) return; const t = performance.now(), p = f + w * .6; if (this.dev !== 'pad') { /* celular na mão: só dá para escolher a duração, então a força vira tempo; o que daria menos de 9 ms nem toca */ const d = Math.round(ms * (.08 + .22 * Math.min(1, f + w * .4))); if (!this.hap || d < 9 || (t < this.busy && p < this.bp)) return; this.busy = t + d; this.bp = p; try { navigator.vibrate(d); } catch { /* navegador sem vibração */ } return; } if (!this.on || (t < this.busy && p < this.bp)) return; this.busy = t + ms * .7; this.bp = p; const g = this.S.get(this.ix)?.g, m = g?.vibrationActuator; try { if (m?.playEffect) m.playEffect(m.type || 'dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, f), weakMagnitude: Math.min(1, w) })?.catch?.(() => { }); else g?.hapticActuators?.[0]?.pulse?.(Math.min(1, Math.max(f, w)), ms)?.catch?.(() => { }); } catch { /* aparelho sem motor */ } }
  /** o que a mão sente em cada acontecimento da luta; me: quem a pessoa controla */
  feel(e, me) {
    if (e.type === 'hit') { const ok = e.why === 'hit', chk = e.why === 'check', p = Math.min(1, e.dm / 8), g = Math.min(1, e.dm / 3) /* força do golpe que parou na defesa: o dano já chega cortado */; if (e.o === me) ok ? this.buzz(.35 + p * .65, .3 + p * .5, 110 + p * 190) : chk ? this.buzz(.3 + g * .3, .2, 80) : this.buzz(.12 + g * .25, .35, 70); else if (e.f !== me) return; else if (ok) this.buzz(p > .6 ? .3 : 0, .25 + p * .5, 60 + p * 70); else if (chk) this.buzz(.25 + g * .3, .3, 90); /* canela na canela dói em quem chutou */ else this.buzz(0, .12 + g * .16, 45); /* bati na guarda: um toque seco e leve */ } else if (e.type === 'miss') { if (e.why === 'slip' && e.o === me) this.buzz(0, .16, 36); /* esquivei: o golpe passou raspando */ } else if (e.type === 'kd') e.o === me ? this.buzz(1, 1, 620) : this.buzz(.5, .7, 260); else if (e.type === 'rock' && e.o === me) this.buzz(.8, .4, 420); else if (e.type === 'slam' || e.type === 'td') this.buzz(e.f === me ? .5 : .9, .5, 280); else if (e.type === 'stuff') this.buzz(.4, .4, 150); else if (e.type === 'deny') this.buzz(0, .3, 90); /* passagem barrada no chão: um toque seco */ else if (e.type === 'subPress' && e.f === me) this.buzz(.18, .5, 60); else if (e.type === 'roundStart') this.buzz(0, .5, 160); else if (e.type === 'end') this.buzz(1, 1, 800);
  }
}
export const Pad = new Pads(); document.documentElement.classList.toggle('tc', COARSE);
