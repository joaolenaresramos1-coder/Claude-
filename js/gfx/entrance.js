// Cerimônia antes da luta. Entrance: a entrada de um lutador em batidas curtas (apagão, aparição, caminhada, parada de preparação, portão, ritual, córner), cada batida com tempo fixo e corte de câmera. Center: apresentação dos dois, fala do árbitro, toque de luvas e recuo.
// Pular a qualquer momento cai num estado certo porque quem arruma o palco é sempre a etapa seguinte (o construtor da outra entrada, o Center ou o begin() do palco), nunca a batida que foi interrompida.
import * as THREE from 'three'; import { AP, LOW, GATE } from './arena.js'; import { SI } from './pose.js'; import { Music } from '../core/music.js'; import { SFX, crowdLevel, crowdMuffle } from '../core/audio.js'; import { Cast } from './cast.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), PI = Math.PI, L0 = LOW + .03, left = y => V(Math.cos(y), 0, -Math.sin(y)) /* lado esquerdo de quem olha no rumo y */, WARM = '#fff1dc', EXPO = 1.05;
const POSEB = { bandeira: 'bandeira', tapas: 'tapas', torcida: 'abre', calmo: 'acena', marcha: 'grita', ginga: 'musculo', corrida: 'grita', danca: 'acena', sombra: 'musculo', oracao: 'acena', bracos: 'musculo', encarada: 'aponta', capuz: 'marra' }, INCAGE = { tapas: 'tapas', torcida: 'bracos', calmo: 'acena', marcha: 'bracos', ginga: 'acena', corrida: 'bracos', danca: 'danca', sombra: 'sombra', oracao: 'oracao', bracos: 'bracos', encarada: 'encarada', capuz: 'cabeca' };
/** ritual dentro da grade e jeito de esperar o rival: saem do temperamento; sem ele, do jeito de andar */
const RITG = { calmo: 'volta', marcha: 'selar', ginga: 'ceu', corrida: 'corre', danca: 'subir', sombra: 'volta', oracao: 'reverencia', bracos: 'subir', encarada: 'fera', capuz: 'agacha', bandeira: 'lona', tapas: 'fera', torcida: 'subir' }, WAIT = { cool: 'parado', hum: 'aquece', loud: 'sombra', wild: 'fera' }, WAITG = { encarada: 'fera', corrida: 'fera', sombra: 'sombra', capuz: 'parado', calmo: 'parado' };
/** gesto na apresentação, por temperamento ou pelo jeito de andar */
const GEST = { cool: 'aceno', hum: 'peito', loud: 'abre', wild: 'ruge' }, GESTG = { danca: 'acena', bracos: 'acena', encarada: 'aponta', marcha: 'grita', sombra: 'luta', oracao: 'peito', capuz: 'marra', calmo: 'aceno', corrida: 'grita', ginga: 'musculo' };
/** JEITO DE ANDAR e RITUAL NA GRADE são campos separados: sh.gait (ou sh.way, que aceita também os jeitos novos) e sh.rit. Quem não tem os campos novos ganha os dois pelo nome (semente) e pelo temperamento, sempre os mesmos para o mesmo lutador. Lutador criado na tela (custom, own) fica com o jeito que escolheu */
export const RITS = { volta: 'Volta lenta', reverencia: 'Reverência', lona: 'Toca a lona', corre: 'Volta correndo', selar: 'Sela a grade', subir: 'Sobe na grade', fera: 'Anda como fera', agacha: 'De cócoras no córner', ceu: 'Aponta para o céu' }, WAYS = { bandeira: 'Com a bandeira', tapas: 'Tapas no peito', torcida: 'Chamando a torcida' };
const RITW = { cool: { volta: 4, agacha: 2, selar: 1.5, ceu: 1 }, hum: { reverencia: 3, lona: 3, ceu: 2, selar: 1 }, loud: { subir: 3.5, corre: 1.5, ceu: 1.5, selar: 1 }, wild: { fera: 3, corre: 3, agacha: 1, subir: 1 } }, WAYW = { hum: { bandeira: 1 }, loud: { torcida: 3, bandeira: 2 }, wild: { tapas: 1 } }, FREE = { calmo: 1, marcha: 1, ginga: 1, corrida: .5, capuz: .5, encarada: .6 } /* jeitos de braço solto, que podem dar lugar a um jeito novo */;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; }, pickW = (W, u) => { let t = 0; for (const k in W) t += W[k]; u *= t; for (const k in W) if ((u -= W[k]) <= 0) return k; };
/** como o estúdio do criador mostra cada ritual: tipo, pose ou jeito de andar e gesto por cima. O que precisa da grade (selar, subir) só aparece inteiro na arena */
export const RITP = { volta: ['walk', 'calmo', 'acena'], reverencia: ['pose', 'curva'], lona: ['pose', 'lona'], corre: ['walk', 'corrida', 'bracos'], selar: ['walk', 'calmo'], subir: ['pose', 'abre'], fera: ['walk', 'encarada'], agacha: ['pose', 'agacha'], ceu: ['pose', 'ceu'] };
export function entryOf(d = {}, sh = {}) { const t = d.temper, key = (d.name || '') + '|' + (d.nick || ''), g = sh.gait || 'calmo'; let way = sh.way; if (!way) { way = g; const W = WAYW[t], f = FREE[g]; if (W && f && !d.custom && !d.own && hash(key + 'w') < .45 * f) way = pickW(W, hash(key + 'x')) || g; } let rit = sh.rit || (RITW[t] ? pickW(RITW[t], hash(key + 'r')) : RITG[way]) || 'volta'; if (way === 'corrida' && rit === 'fera') rit = 'corre'; return { way, rit }; }
/** duas cores do pano da bandeira, pelo país do lutador (sem país conhecido: as cores dele) */
const NATC = { BR: ['#1f9a4a', '#f2c230'], US: ['#b3202a', '#f2f0ea'], MX: ['#1f7a45', '#b3202a'], JP: ['#f2f0ea', '#c0182c'], RU: ['#f2f0ea', '#1d3f8f'], NG: ['#1f8a4a', '#f2f0ea'], IE: ['#1f9a4a', '#e8862a'], GB: ['#1d3f8f', '#b3202a'], KR: ['#f2f0ea', '#1d3f8f'], FR: ['#1d3f8f', '#b3202a'], PL: ['#f2f0ea', '#c0182c'], NZ: ['#17181c', '#f2f0ea'], AR: ['#6fb7e8', '#f2f0ea'], CN: ['#c0182c', '#f2c230'] };
export const flagC = (nat, c1 = '#e9e6dd', c2 = '#c0182c') => { const [a, b] = NATC[nat] || [c1, c2]; return { c1: a, c2: b }; };
/** quanto a cabeça passeia pela torcida no caminho, e o abraço mais longo do humilde */
const GZ = { cool: 0, hum: .07, loud: .42, wild: .2 };
/** segundos de cada batida: 0 apagão e nome, 1 aparição, 2 caminhada de frente, 3 corte (rosto, ou o ombro de quem espera), 4 fim do corredor, 5 abraço, 6 vaselina, 7 dentes e luvas, 8 escada e portão, 9 ritual, 10 córner. big 25 s, mid 20 s, small 14,7 s, res (resumo do rival em luta comum) 10 s */
const DUR = { big: [2, 3, 2.6, 1.3, 2.1, 1.4, 1.7, 1.4, 3, 4, 2.5], mid: [1.8, 2.6, 2.4, 0, 1.8, 1.3, 1.6, 1.3, 2.8, 2.6, 1.8], small: [1.2, 1.9, 2.2, 0, 0, 1.1, 1.4, 1.1, 2.3, 2.0, 1.5], res: [1.2, 2.2, 2.2, 0, 0, 0, 0, 0, 2.4, 0, 1.2] };
export class Entrance {
  /** o: {full: entrada inteira (senão resumo), second: é a segunda da noite, o rival já espera lá dentro} */
  constructor(st, i, sh, o = {}) {
    this.s = st; this.i = i; this.sh = sh; this.full = o.full !== false; this.second = !!o.second; this.t = 0; this.ph = 0; this.pt = 0; this.shot = { p: V(0, 3, 0), t: V(), fov: 45, cut: 1 }; const A = this.A = st.arena, D = A.A, small = D.small; this.v = st.walk[i]; this.f = st.views[i]; this.w = st.views[1 - i]; this.y0 = small ? L0 : A.sy; this.inside = false; const en = entryOf(st.F.f[i].def, sh); this.gait = en.way; this.rit = en.rit; this.c1 = sh.light || D.c1; const d = this.d = st.F.f[i].def, sc = d.look.wear?.shorts || {}; this.c2 = sc.c1 && sc.c1 !== '#17181b' ? sc.c1 : D.c2;
    this.face = Math.atan2(-A.D.x, -A.D.z); this.T = (this.full ? small ? DUR.small : D.stage < 22 ? DUR.mid : DUR.big : DUR.res).slice(); if (this.second && !(this.T[3] > 0)) this.T[3] = 1.2; /* na entrada do segundo sempre há um corte para quem espera */ this.r1 = D.stage + (small ? -.6 : .8); this.stops = small ? 0 : 1; this.gin = { bandeira: 'calmo', torcida: 'calmo' }[this.gait] || this.gait; /* lá dentro a bandeira já ficou com a equipe e não há grade de torcida */ this.sR = Math.sign(-left(this.face).dot(A.S)) || 1; /* de que lado da passarela fica a mão direita */ this.lat = this.gait === 'torcida' ? this.sR * .95 : 0; this.tp = d.temper; this.gz = GZ[d.temper]; if (this.tp === 'hum' && this.T[5] > 0) this.T[5] += .6; /* humilde: abraço mais longo */ if (this.tp === 'cool') this.stops = 0; /* frio: não para para a torcida */ this.foot = null; this.cuts = 2; this.rs = this.rq = null; this.tk = 0; this.bt = 0;
    for (const v of st.views) { v.b.root.visible = false; v.b.hideHead(false); } for (const v of st.walk) if (v) v.b.root.visible = false; for (const k in st.crew) st.crew[k].b.root.visible = false; this.c = st.team(i); /* a equipe de quem entra, na cor do córner */ if (this.second) this.wait();
    const big = !small && D.stage >= 22, champ = !!(d.champ || (st.o.belt && i === st.red)); this.hot = !small && (A.id === 'tokyo' || !!st.o.belt); /* fogo e fogos: só na arena de palco e em luta de cinturão */ this.fxk = small ? 'nada' : this.hot ? sh.fx || 'fumaca' : { fogo: 'fumaca', faisca: 'fumaca' }[sh.fx] || sh.fx || 'fumaca'; /* galpão: sem máquina nenhuma, só a cortina e a luz */ { const on = st.F.f[1 - i].def.nat, hn = D.nat; this.home = d.nat && hn ? (d.nat === hn ? 1 : on === hn ? -1 : 0) : 0; } /* 1: luta em casa (rugido); -1: veio de fora enfrentar o da casa (vaia); 0: torcida dividida */ this.cast = Cast.of(A); this.cast.begin({ crew: !this.full || small ? 0 : big ? 2 : 1, cam: this.full && !small, shirt: i === st.red ? '#a81f2a' : '#16408f', ...flagC(d.nat, this.c1, this.c2), belt: champ, flag: this.gait === 'bandeira' }); /* gente em volta: galpão só o treinador; ginásio e praia mais um com o balde; arena grande mais um com a bandeira (ou o cinturão do campeão) e o cinegrafista */
    A.house = 0; A.beamK = 0; A.cheer = .3; A.gate = 0; A.mood('off'); A.show({ st: 0, l: [], c1: '#000000', c2: '#000000' }); A.spot(null); st.fx.stop(); crowdLevel(.4); Music.stop(.5); this.ex = this.full ? .02 : EXPO; /* apagão de verdade: só os celulares da torcida ficam acesos */ this.tn = this.full ? (small ? .8 : 1) : .25; if (this.full) { st.r.toneMappingExposure = this.ex; A.dim = 0; if (!small && !D.out) A.u.uP.value = 2.4; } /* o corte para o preto é seco, e os celulares já estão acesos */ this.frame(0, 0);
  }
  fp() { return this.s.o.human === this.i && this.s.camMode === 'fp'; }
  end() { const A = this.A, s = this.s, c = this.c, R = s.ref; this.cast.end(); A.gate = 0; A.beamK = .5; A.spot(null); s.fx.stop(); s.fx.smoke.clear(); s.fx.tunnel(0); crowdMuffle(0); this.foot = null; this.v?.b.hideHead(false); s.r.toneMappingExposure = EXPO; c.b.root.visible = false; c.show.on = false; c.mode = ''; if (this.rq) { R.show.on = false; R.mode = ''; R.feet = null; R.snap = null; this.rq = null; } }
  walkTo(v, path, o = {}) { v.show.go(path.map(p => [p.x, p.y, p.z]), o.gait || this.gait, { gz: this.gz, ...o }); if (v === this.v || v === this.f) v.show.slap = () => SFX.tap(.7); }
  /** quem já entrou espera com vida: anda de um lado para o outro, faz sombra, saltita ou fica parado olhando o portão */
  wait() {
    const { s, i, w, A } = this, d = s.F.f[1 - i].def, sh = s.o.shows?.[1 - i] || {}, c = s.corner(1 - i), g = Math.sign(c.z), k = entryOf(d, sh).rit === 'agacha' ? 'agacha' : WAIT[d.temper] || WAITG[sh.gait] || 'aquece', in0 = g > 0 ? PI : 0; w.b.root.visible = true;
    if (k === 'fera' || k === 'sombra') { const sp = k === 'fera' ? 1.15 : .6, z = c.z - g * .4, P = [[-sp, 0, z], [sp, 0, z]]; let n = 0; const go = () => w.show.go([P[n++ % 2]], k === 'fera' ? 'encarada' : 'sombra', { blend: .3, done: go }); w.show.start('pose', 'parado', { x: P[1][0] * .5, y: 0, z, yaw: -PI / 2, cut: 1 }); go(); }
    else w.show.start('pose', k, { x: c.x, y: 0, z: c.z, yaw: k === 'parado' ? Math.atan2(A.D.x * AP - c.x, A.D.z * AP - c.z) : in0, cut: 1 });
  }
  /** a equipe (um treinador) anda atrás do lutador, no passo dele */
  team(p, path) { const c = this.c, A = this.A, q = p.clone().addScaledVector(A.D, 1.5); c.b.root.visible = true; this.walkTo(c, path, { gait: 'calmo', x: q.x, y: q.y, z: q.z, yaw: this.face, cut: 1 }); c.show.mul = cl(this.v.show.speed / c.show.speed, .7, 1.7); }
  step(dt) {
    this.t += dt; this.pt += dt; if (this.pt >= this.T[this.ph]) { let n = this.ph + 1; while (n < this.T.length && !(this.T[n] > 0)) n++; if (n >= this.T.length) { this.over = 1; this.s.advance(); return; } this.ph = n; this.pt = 0; this.cuts = 2; this.open(n); }
    this.frame(this.ph, dt); const c = this.c; for (const b of [this.v, c]) if (b && b.b.root.visible) { if (b.show.on && b.show.kind === 'walk' && !b.show.path) b.show.start('pose', 'parado', { blend: .3 }); /* chegou: para de andar no lugar */ b.update(dt, null, null); b.b.flushMarks?.(); } if (this.cuts > 0) { this.cuts--; this.shot.cut = 1; } this.extras(dt); this.lights(dt);
  }
  /** começo de cada batida: põe cada corpo no lugar (a troca de lugar e de roupa acontece no corte) */
  open(n) {
    const { A, s, sh, i, v, f } = this, D = A.A, small = D.small, y0 = this.y0, face = this.face, c = this.c, at = (r, q = 0, y = L0) => A.at(r, q, y), place = (b, p, yaw, id, o = {}) => { b.b.root.visible = true; b.show.start('pose', id, { x: p.x, y: p.y, z: p.z, yaw, cut: 1, ...o }); };
    if (n === 1) { Music.muffle(small ? .45 : 0, .35); /* aparição: a música abre (no galpão continua com som de caixa) */ const a = at(Math.min(A.zz + .7, this.r1 + 1.5), 0, y0); v.b.root.visible = true; this.walkTo(v, [at(this.r1, 0, y0), at(this.r1 - (this.stops || small ? 3.2 : .9), 0, y0)], { x: a.x, y: a.y, z: a.z, yaw: face, cut: 1 }); }
    else if (n === 2) { const p = small ? at(this.r1 - .2, 0, y0) : at(D.stage + .2, 0, y0), path = small ? [at(AP + 3.4)] : [at(D.stage - 2.6), at(AP + 3.4)], lat = this.lat, mine = !lat ? path : small ? [at(this.r1 - 1.7, lat), at(AP + 4.8, lat), at(AP + 3.4)] : [at(D.stage - 2.6), at(D.stage - 4.3, lat), at(AP + 3.4, lat)]; v.b.root.visible = true; this.walkTo(v, mine, { x: p.x, y: p.y, z: p.z, yaw: face, cut: 1, side: this.sR }); this.team(p, path); }
    else if (n === 3) { if (this.second) A.house = .35; } /* um pouco de luz na grade para se ver quem espera */
    else if (n === 4) { A.house = 0; const lat = this.lat, p = at(AP + 7.6, lat); this.walkTo(v, lat ? [at(AP + 5.6, lat), at(AP + 4.4)] : [at(AP + 4.4)], { x: p.x, y: p.y, z: p.z, yaw: face, cut: 1, side: this.sR }); this.team(at(AP + 7.6), [at(AP + 5.9)]); }
    else if (n === 5) { // parada antes do portão: já de roupa de luta, abraço na equipe. De frente um para o outro, cada um um pouco para a sua direita
      this.swap(); const P = this.P = at(AP + 4.4), yS = Math.atan2(A.S.x, A.S.z), k = (f.k + c.k) / 2, d = .165 * k, e = .085 * k; place(f, P.clone().addScaledVector(A.S, -d).addScaledVector(left(yS), -e), yS, 'abraco', { tgt: { v: c } }); place(c, P.clone().addScaledVector(A.S, d).addScaledVector(left(yS + PI), -e), yS + PI, 'abraco', { tgt: { v: f } });
    } else if (n === 6) { // vaselina só no rosto, passada pelo homem dos cortes (o corpo do árbitro, de quem só se vê o braço e o ombro)
      const P = this.P, yc = face + PI; place(f, P, face, 'olhos'); place(c, P.clone().addScaledVector(A.D, 1.3).addScaledVector(A.S, .55), face, 'parado'); this.rs = { id: 'passa', p: P.clone().addScaledVector(A.D, -.60 * f.k).addScaledVector(left(yc), .13), yaw: yc, tgt: { v: f } };
    } else if (n === 7) { const P = this.P; place(f, P, face, 'dentes'); this.rs = { id: 'confere', p: P.clone().addScaledVector(A.D, -.80), yaw: face + PI }; A.gate = 1; }
    else if (n === 8) { // escada e portão: daqui em diante a luz é branca
      this.rs = null; c.b.root.visible = false; if (!this.inside) this.swap(); this.inside = true; const p = at(AP + 2.2, 0, LOW * .5), path = [at(AP + 1.15, 0, 0), at(AP - .7, 0, 0), this.T[9] > 0 && this.rit === 'selar' ? this.oct(4.2, 4)[0] : at(1.4, 0, 0)]; if (!(this.T[9] > 0)) path.push(s.corner(i)); f.b.root.visible = true; this.walkTo(f, path, { x: p.x, y: p.y, z: p.z, yaw: face, cut: 1, gait: this.gin, over: INCAGE[this.gait] }); A.gate = 1; A.mood('luta'); s.ref.feet = null; s.emit({ type: 'entr', i, k: 'cage' }); this.cheer(1); s.fx.confetti(V(0, 2.4, 0), this.fxk === 'confete' ? 120 : 0, [this.c1, this.c2, '#ffffff']);
    } else if (n === 9) { A.gate = 0; this.ritual(); }
    else if (n === 10) { A.gate = 0; place(f, s.corner(i), i ? PI : 0, this.rit === 'agacha' ? 'agacha' : 'aquece'); }
  }
  /** troca a roupa de entrada pela de luta, sempre num corte */
  swap() { this.v.b.hideHead(false); this.v.b.root.visible = false; this.f.b.root.visible = true; this.s.fx.tunnel(0); }
  /** caminho rente à tela, do portão até o córner de quem entra: acompanha os oito lados da grade a ap metros do centro de cada lado */
  oct(ap, n) { const c = this.s.corner(this.i), a1 = c.z > 0 ? PI / 2 : 3 * PI / 2, da = Math.atan2(Math.sin(a1 - GATE), Math.cos(a1 - GATE)), L = []; for (let j = 1; j <= n; j++) { const a = GATE + da * j / n, an = Math.round((a - PI / 8) / (PI / 4)) * PI / 4 + PI / 8, r = Math.min(ap / Math.cos(a - an), ap * 1.05); L.push(V(Math.cos(a) * r, 0, Math.sin(a) * r)); } return L; }
  /** ritual na grade (this.rit): cada um tem o seu caminho, a sua pose e a sua câmera (frame, batida 9). O que não dá para animar bem (subir na tela, levantar do chão) acontece no corte */
  ritual() {
    const { s, i, f } = this, T9 = this.T[9], c = s.corner(i), a1 = c.z > 0 ? PI / 2 : 3 * PI / 2, da0 = Math.atan2(Math.sin(a1 - GATE), Math.cos(a1 - GATE)), arc = (far, r, n) => { let da = da0; if (far) da -= Math.sign(da) * 2 * PI; const L = []; for (let j = 1; j <= n; j++) L.push(V(Math.cos(GATE + da * j / n) * r, 0, Math.sin(GATE + da * j / n) * r)); return L; }, k = this.rit, go = (path, o) => this.walkTo(f, path, { blend: .3, gait: this.gin, ...o }), over = INCAGE[this.gait];
    if (k === 'corre') go([...arc(1, this.second ? 2.0 : 3.3, 8), c], { gait: 'corrida', over: 'bracos' }); /* com o rival já lá dentro a volta é mais fechada, para não passar por cima dele */ /* volta correndo, rente à grade, de braços abertos */
    else if (k === 'reverencia') f.show.start('pose', 'curva', { blend: .3, tgt: { sp: cl(3.3 / T9, .8, 1.6) } }); /* curva-se onde está, de frente para o centro: a descida e a subida cabem na batida (antes andava até o meio e ficava de cabeça baixa) */
    else if (k === 'fera') go([V(.3, 0, -c.z * .15), V(1.3, 0, -c.z * .3), V(-1.3, 0, -c.z * .3), V(1.3, 0, -c.z * .3)], { gait: 'encarada' }); /* anda de um lado para o outro, virado para o córner do rival */
    else if (k === 'selar') go([...this.oct(4.2, 4).slice(1), c], { gait: 'calmo', over: 'selar', speed: 1.2, gz: 0 }); /* a mão corre por cima da tela até o seu córner */
    else if (k === 'subir') { this.cheer(1.2); const an = a1 - Math.sign(da0) * PI / 8, nx = Math.cos(an), nz = Math.sin(an); this.up = V(nx * AP, 0, nz * AP); f.show.start('pose', 'nagrade', { x: nx * AP, y: 0, z: nz * AP, yaw: Math.atan2(nx, nz), cut: 1 }); } /* corte: já está sentado em cima da tela, ao lado do seu córner */
    else if (k === 'lona') f.show.start('pose', 'lona', { blend: .3, tgt: { sp: cl(2.3 / (T9 - .95), 1, 1.5) } }); /* ajoelha onde está, logo depois do portão */
    else if (k === 'ceu') f.show.start('pose', 'ceu', { blend: .35, tgt: { sp: Math.max(1, 3 / T9) } });
    else go([...arc(0, 2.7, 3), c], { over }); // volta lenta até o córner (também para quem vai esperar de cócoras)
  }
  /** câmera e gatilhos de cada batida */
  frame(n, dt) {
    const { A, s, sh, i, v, f } = this, D = A.A, small = D.small, S = this.shot, t = this.pt, y0 = this.y0, fx = s.fx, b = n < 5 ? v : f, w = b.show, pos = V(w.x, w.y, w.z), est = t < .05, chest = () => est ? pos.clone().setY(pos.y + 1.22 * b.k) : b.rig.P[SI.spine_03], head = () => est ? pos.clone().setY(pos.y + 1.62 * b.k) : b.rig.P[SI.head]; S.k = 7; this.fpn = 0; const port = s.cam.aspect < 1;
    if (n === 0) { // geral alta: escuro, celulares, e então o nome no telão, a música e a luz sobem juntos
      if (small) { S.p.copy(A.at(D.stage - 6.2 + t * .4, 1.2, LOW + 2.3)); S.t.copy(A.at(D.stage + 3, 0, LOW + 2.0)); S.fov = 56; } else { S.p.copy(A.at(-8.2 + t * .5, 2.6, LOW + 6.0)); S.t.copy(A.at(D.stage, 0, LOW + 3.4)); S.fov = 40; } /* do alto, por trás da grade: a torcida no escuro com os celulares e o telão lá no fundo */
      if (t >= this.tn && !this.named) { this.named = 1; this.ex = EXPO; const d = this.d, big = (d.nick || d.name).toUpperCase(); A.beamK = 1; A.cheer = .9; A.mood(i === s.red ? 'r' : 'b'); A.show({ st: { fogo: 3, fumaca: 6, faisca: 2, confete: 4, raio: 1, laser: 0, nada: 2 }[this.fxk] ?? 6, c1: this.c1, c2: this.c2, l: [big, d.nick ? d.name.toUpperCase() : (d.rec || ''), d.nick ? d.rec || '' : ''].filter(Boolean), mw: port ? D.scr?.[0] > 10 ? 390 : 520 : 0 /* celular em pé: o nome inteiro cabe na faixa estreita que a tela mostra */ }); fx.start(this.fxk, this.c1, this.c2); this.cheer(1, .55); Music.play(sh.song || { st: 'rap', seed: 3 }, { from: 'intro' }); Music.muffle(1, .01); /* a música começa abafada, lá de dentro, e abre quando ele aparece */ s.emit({ type: 'entr', i, k: 'name' }); }
    } else if (n === 1) { // aparição na contraluz, de baixo; pose de 1 s no palco
      S.p.copy(A.at(this.r1 - 2.6, small ? -.4 : -.9, y0 + .5)); S.t.copy(head()).add(V(0, -.08, 0)); S.fov = 40; if (port) { /* tela em pé: de frente e mais de longe, para o nome no telão aparecer inteiro em cima dele */ S.p.copy(A.at(this.r1 - 4.2, 0, y0 + .5)); S.t.add(V(0, .35, 0)); S.fov = 48; } if (this.stops && t > 1.15 && !this.posed) { this.posed = 1; v.show.start('pose', POSEB[this.gait] || 'acena', { blend: .3 }); fx.burst(); fx.burst(); if (this.hot) { fx.burst('fogo'); fx.burst('faisca'); } /* pose no alto com fogo e fogos */ this.cheer(1.4); }
    } else if (n === 2) { // travelling de costas: a câmera recua baixa na frente dele, com leve balanço
      S.p.copy(pos).addScaledVector(A.D, -(small ? 2.5 : 3.0)).addScaledVector(A.S, (this.lat ? -Math.sign(this.lat) * .5 : .72) * (port ? .25 : 1)); S.p.y = pos.y + .82 + Math.sin(this.t * 5.4) * .018; S.t.copy(chest()).add(V(0, .12, 0)); S.fov = 46;
    } else if (n === 3) {
      if (this.second) { const o = this.w, h = o.rig.P[SI.head], gt = A.at(AP + 7, 0, L0 + 1.4), g = gt.clone().sub(h).setY(0).normalize(); S.p.copy(h).addScaledVector(g, -1.25).add(V(g.z * .46, .17, -g.x * .46)); S.t.copy(gt); S.fov = 42; S.k = 9; } /* por trás do ombro de quem espera, vendo o rival chegar */
      else { S.p.copy(head()).addScaledVector(A.D, -.98).addScaledVector(A.S, .24); S.t.copy(head()).add(V(0, .015, 0)); S.fov = 25; S.k = 16; } // os olhos de quem entra
    } else if (n === 4) { // fim do corredor: as costas dele e a grade acesa lá na frente. Quem joga em primeira pessoa vê pelos olhos, com visão de túnel
      if (this.fp()) { const h = head(), k = v.px.headR / .11; S.p.copy(h).add(V(-A.D.x * .10 * k, .10 * k, -A.D.z * .10 * k)); S.t.copy(A.at(0, 0, .75)); S.fov = 74; S.k = 22; v.b.hideHead(true); this.fpn = 1; } else { S.p.copy(pos).addScaledVector(A.D, 1.15).addScaledVector(A.S, .58); S.p.y = pos.y + 1.52; S.t.copy(chest()).lerp(V(0, 1.0, 0), .5); S.fov = 46; } /* a equipe vem logo atrás da câmera */
    } else if (n === 5) { const P = this.P, c = this.c, hy = est ? L0 + 1.5 : (head().y + c.rig.P[SI.head].y) / 2; S.p.copy(P).addScaledVector(A.D, -2.3).addScaledVector(A.S, -.25); S.p.y = hy - .06; S.t.copy(P).setY(hy - .16); S.fov = 31; } /* do lado da grade: o lutador fica na frente do treinador, com o palco ao fundo */
    else if (n === 6) { const P = this.P, h = head(), lc = left(this.face + PI); S.p.copy(P).addScaledVector(A.D, -.72).addScaledVector(lc, -1.05); S.p.y = h.y + .07; S.t.copy(h); S.fov = 25; S.k = 12; } /* bem de lado: o ombro de quem passa a vaselina não tapa o rosto de quem é baixo */
    else if (n === 7) { const P = this.P; S.p.copy(P).addScaledVector(A.S, 1.9).addScaledVector(A.D, -.4); S.p.y = L0 + 1.40 * f.k; S.t.copy(P).addScaledVector(A.D, -.4).setY(L0 + 1.24 * f.k); S.fov = 33; }
    else if (n === 8) { S.p.copy(A.at(.9, port ? .3 : 1.15, 1.2)); S.t.copy(chest()); S.fov = 40; } // de dentro da grade, vendo ele subir e passar pelo portão
    else if (n === 9) { const k = this.rit, u = this.up;
      if (k === 'subir' && u) { S.p.set(u.x * .36, 1.2, u.z * .36); S.t.set(u.x * .97, 2.25, u.z * .97); S.fov = 44; } // de dentro da grade, de baixo para cima: ele lá no alto e a torcida atrás
      else if (k === 'lona') { S.p.set(pos.x - A.D.x * 2.5 + A.S.x, 1.25, pos.z - A.D.z * 2.5 + A.S.z); S.t.set(pos.x, .55, pos.z); S.fov = 40; if (t > this.T[9] - .95 && !this.rose) { this.rose = 1; f.show.start('pose', 'parado', { blend: .8 }); } } // de frente e de perto; levanta antes do corte
      else if (k === 'reverencia') { const g = Math.sign(-(A.S.x * 2.6 + A.S.z * .4)) || 1; S.p.set(pos.x - A.D.x * 1.5 + A.S.x * g * 2.5, 1.2, pos.z - A.D.z * 1.5 + A.S.z * g * 2.5); S.t.set(pos.x - A.D.x * .2, .98, pos.z - A.D.z * .2); S.fov = 40; if (t * cl(3.3 / this.T[9], .8, 1.6) > 2.65 && !this.rose) { this.rose = 1; f.show.start('pose', 'parado', { blend: .5 }); } } // de lado e um pouco de frente, na altura do peito: é de perfil que se vê o tronco descer e subir (do lado oposto ao árbitro)
      else if (k === 'ceu') { S.p.set(pos.x - A.D.x * 2.6 + A.S.x * .5, 1.05, pos.z - A.D.z * 2.6 + A.S.z * .5); S.t.copy(head()).add(V(0, .12, 0)); S.fov = 42; } // de baixo: as mãos e a treliça lá em cima
      else { S.p.set(pos.x * .3 + A.D.x * 3.5, 4.5, pos.z * .3 + A.D.z * 3.5); S.t.set(pos.x, .9, pos.z); S.fov = 44; } // do alto
    }
    else { const c = s.corner(i), g = Math.sign(c.z), lo = this.rit === 'agacha'; S.p.set(c.x + .5, (lo ? 1.02 : 1.60) * f.k, c.z + g * (lo ? 1.15 : 1.02)); S.t.set(-.3, lo ? .85 : 1.15, -c.z * .8); S.fov = 46; } // córner, por trás do ombro, com o rival ao fundo
  }
  /** a torcida recebe quem entra: rugido para o da casa, vaia para quem veio de fora enfrentar o da casa, aplauso comum quando não tem lado */
  cheer(v = 1, lv) { const A = this.A, h = this.home; if (h < 0) { SFX.boo(v); A.cheer = .45; } else { SFX.roar(h ? v * 1.25 : v * .85); A.cheer = h ? 1 : .8; } if (lv) crowdLevel(h > 0 ? lv + .12 : h < 0 ? lv - .08 : lv); }
  /** altura do chão no corredor, a r metros do centro (palco, rampa e piso) */
  ground(r) { const D = this.A.A; return D.small ? L0 : r >= D.stage + .2 ? this.y0 : r <= D.stage - 2.6 ? L0 : L0 + (this.y0 - L0) * (r - D.stage + 2.6) / 2.8; }
  /** gente em volta: a equipe em fila atrás (depois do treinador), o cinegrafista andando de costas na frente e o pano da bandeira. Na parada a equipe espera atrás; do portão em diante ninguém aparece */
  extras(dt) {
    const { A, cast, v } = this, n = this.ph, E = cast.ex, w = v.show, at = (r, s) => { const p = A.at(r, s); p.y = this.ground(r); return p; }, r = w.x * A.D.x + w.z * A.D.z, lat = w.x * A.S.x + w.z * A.S.z, walk = n >= 2 && n <= 4, stop = n >= 5 && n <= 7, P0 = AP + 4.4;
    if (E.balde) { if (walk) E.balde.move(at(r + 2.75, .42), this.face, dt); else if (stop) E.balde.move(at(P0 + 2.5, -.75), this.face, dt); else E.balde.hide(); }
    if (E.pano) { if (walk) E.pano.move(at(r + 3.9, -.40), this.face, dt); else if (stop) E.pano.move(at(P0 + 3.4, .35), this.face, dt); else E.pano.hide(); }
    if (E.cam) { if (n >= 3 && n <= 4 && r - 2.1 > AP + 3.3) E.cam.move(at(r - 2.1, lat - (this.lat ? Math.sign(this.lat) : 1) * .7), this.face + PI, dt); else E.cam.hide(); } /* na batida 2 a câmera do jogo é a dele; ele aparece no fim do corredor, andando de costas */
    if (cast.flag) { if (n >= 1 && n < 5 && v.b.root.visible) cast.cape.update(v, this.t, dt); else cast.cape.m.visible = false; }
  }
  /** luz em batidas: preto antes do nome, cor do lutador só até o portão, branco quente lá dentro */
  lights(dt) {
    const { A, s } = this, small = A.A.small, n = this.ph, w = (n < 5 ? this.v : this.f).show, pos = V(w.x, w.y, w.z), fl = s.fx.flash(), r = s.r; r.toneMappingExposure += (this.ex - r.toneMappingExposure) * Math.min(1, dt * (this.ex < .5 ? 12 : 3.2));
    if (this.named && n > 0) { this.foot = n < 8 ? pos : null; if (n < 8) A.spot(pos, { c1: small ? WARM : this.c1, i: 150, f: 560, c2: small ? '#000000' : this.c2, fl: this.fxk === 'raio' ? .55 + fl * 1.3 : 1 }); /* galpão: uma luz só */ else A.spot(pos, { c1: WARM, c2: WARM, i: 110, f: 640 }); } if (this.t % 4 < dt) A.cheer = Math.min(1, A.cheer + .45); if (this.named) A.cheer = Math.max(A.cheer, .42);
    if (this.fpn) this.eyes(pos); A.hall = this.fpn; // quem entra em primeira pessoa precisa ver o corredor
    const tv = this.fpn ? 1 : 0; if (tv !== this.tv0) { this.tv0 = tv; crowdMuffle(tv); this.bt = .2; } this.tk += (tv - this.tk) * Math.min(1, dt * 5); s.fx.tunnel(this.tk * .82); if (tv && (this.bt -= dt) <= 0) { this.bt = 1.75; SFX.inhale(1); } // visão de túnel: bordas escuras, torcida abafada e a própria respiração
  }
  /** luz do corredor quando a câmera são os olhos de quem entra: o canhão vem de trás dele e abre à frente (rosto do cinegrafista, piso, grade de gente), e as duas cores lavam os lados da passarela. Usa as mesmas luzes do spot(), só muda para onde apontam */
  eyes(p) { const A = this.A, D = A.D, X = A.S, f = A.fo; f.position.set(p.x + D.x * 2.2 - X.x * .9, p.y + 4.6, p.z + D.z * 2.2 - X.z * .9); f.target.position.set(p.x - D.x * 2.9, p.y + .6, p.z - D.z * 2.9); f.angle = .42; f.intensity = 300; for (const [l, g] of [[A.k2, 1], [A.k3, -1]]) { l.position.set(p.x - D.x * 1.2 + X.x * g * .4, p.y + 3.6, p.z - D.z * 1.2 + X.z * g * .4); l.target.position.set(p.x - D.x * 4.6 + X.x * g * 2.6, p.y + .4, p.z - D.z * 4.6 + X.z * g * 2.6); l.angle = .75; } }
  /** o árbitro durante a entrada: lá dentro esperando, ou do lado de fora fazendo o homem dos cortes e o fiscal na parada */
  refs(R, dt) {
    const q = this.rs, r = R.s; if (q) { R.b.root.visible = true; if (q !== this.rq) { this.rq = q; R.show.start('pose', q.id, { x: q.p.x, y: q.p.y, z: q.p.z, yaw: q.yaw, cut: 1, tgt: q.tgt }); R.feet = null; } R.update(dt, null, null); return; }
    if (this.rq) { this.rq = null; R.show.on = false; R.mode = ''; R.feet = null; R.snap = null; } R.b.root.visible = this.inside; if (this.inside) { r.x = 2.6; r.z = .4; r.yaw = -PI / 2; R.update(dt, null, null, { relax: 1 }); }
  }
}
/** distância da câmera que põe w metros de cada lado do centro dentro da largura da tela em pé, com o campo fov (o palco ainda abre 1.4 vez na apresentação) */
const fitW = (w, fov, asp) => w / (Math.tan(fov * 1.4 * PI / 360) * asp);
/** distância do pulso até a frente da luva fechada, para corpo de 1,80 m */
const FIST = .118;
/** apresentação (azul primeiro, vermelho por último), fala do árbitro no centro, toque de luvas, recuo de costas e "lutem" */
export class Center {
  constructor(st) {
    const s = this.s = st, A = s.arena, R = s.ref; this.shot = { p: V(0, 2, 4), t: V(0, 1.2, 0), fov: 40, cut: 1 }; this.k = -1; this.ord = [1 - s.red, s.red]; this.T = [3.6, 3.6, 2.6, 1.6, 2.0]; const tp = s.F.f.map(f => f.def.temper), h = s.o.heat; this.cold = h != null ? h >= 60 : tp.includes('wild') && (s.F.o.seed | 0) % 3 === 0; /* rivalidade alta (o.heat de 0 a 100) recusa o toque; sem esse dado, só às vezes e só com um explosivo na luta */
    A.house = .82; A.mood('luta'); A.spot(null); A.gate = 0; A.beamK = .5; s.fx.stop(); s.fx.tunnel(0); crowdMuffle(0); Music.stop(.1); /* a música corta seca para o locutor */ crowdLevel(.42);
    for (let i = 0; i < 2; i++) { const p = s.corner(i), v = s.views[i]; v.b.root.visible = true; v.b.hideHead(false); if (s.walk[i]) s.walk[i].b.root.visible = false; v.show.start('pose', 'aquece', { x: p.x, z: p.z, y: 0, yaw: i ? PI : 0, cut: 1 }); } for (const k in s.crew) s.crew[k].b.root.visible = false; R.b.root.visible = true; R.show.on = false; R.mode = ''; R.feet = null; Object.assign(R.s, { x: 1.9, z: 0, yaw: -PI / 2 });
  }
  end() { }
  /** luvas no toque: cada punho direito para a uma luva de distância do ponto de encontro */
  touch() { const M = this.M, vs = this.s.views; for (let i = 0; i < 2; i++) { const v = vs[i], e = v.rig.P[SI.lowerarm_r], d = M.clone().sub(e); if (d.lengthSq() < 1e-6) continue; this.G[i].p.copy(M).addScaledVector(d.normalize(), -FIST * v.k); const p2 = this.G[i].p2; if (p2) { const y = v.show.yaw, m2 = M.clone().add(V(Math.sin(y) * .05 + Math.cos(y) * .125, -.01, Math.cos(y) * .05 - Math.sin(y) * .125).multiplyScalar(v.k)), d2 = m2.clone().sub(v.rig.P[SI.lowerarm_l]); p2.copy(m2).addScaledVector(d2.normalize(), -FIST * v.k); } /* a mão esquerda do humilde encosta por fora na luva do outro */ } }
  /** último segundo antes do "lutem": silêncio */
  quiet(u) { if (u > this.T[4] - 1.05 && !this.hush) { this.hush = 1; crowdLevel(.04); } }
  /** câmeras do centro na tela em pé. A tabela dos dois tapa a parte de baixo da tela: a mira desce para os corpos ficarem na metade de cima. No recuo os dois não cabem de perfil: a câmera fica por trás do ombro de quem joga (ou do lutador 1) e o rival recua lá na frente */
  tall(k, u) {
    const s = this.s, S = this.shot, asp = s.cam.aspect, big = Math.max(...s.views.map(v => v.k)), D = w => Math.min(4.35, fitW(w * big, S.fov, asp)); S.fov = 36;
    if (k === 2) { const a = (u - 1.3) * .05, d = D(this.half + .40); S.p.set(-Math.cos(a) * d, 1.5, Math.sin(a) * d); S.t.set(0, .92, 0); return; }
    if (k === 3) { this.touch(); const d = D(this.half + .24); S.p.set(-d, this.M.y + .22, 0); S.t.set(0, this.M.y - .28, 0); return; }
    this.quiet(u); const g = s.o.human === 0 ? -1 : 1; S.p.set(-1.25 * g, 1.75, 4.1 * g); S.t.set(-.02 * g, 1.0, .35 * g); S.fov = 40;
  }
  step() {
    const s = this.s, t = s.pt, dt = Math.max(0, t - (this.lt ?? t)); this.lt = t; let k = 0, a = 0; while (k < this.T.length && t >= a + this.T[k]) a += this.T[k++]; if (k >= this.T.length) { this.soft = 1; s.seq = []; s.advance(); return; }
    if (k !== this.k) { this.k = k; s.ist = k; s.first = true; this.open(k); this.c2 = 1; } else if (this.c2) { this.c2 = 0; this.shot.cut = 1; } this.frame(k, t - a, dt);
  }
  open(k) {
    const s = this.s, A = s.arena, R = s.ref, vs = s.views; this.shot.cut = 1; this.g = 0;
    if (k < 2) { const i = this.ord[k], d = s.F.f[i].def, red = i === s.red; A.show({ st: 5, c1: red ? '#c01a30' : '#1a4fc4', c2: '#f2efe8', l: [(d.nick || d.name).toUpperCase(), d.rec || ''].filter(Boolean) }); s.emit({ type: 'intro', k: i, n: k, red }); /* k é o lutador apresentado (a tela usa F.f[k]); n é a ordem */ return; }
    if (k === 2) { // centro: a distância entre os dois é a que deixa as luvas se encontrarem no meio sem esticar o cotovelo, seja qual for o tamanho de cada um
      const m = vs.map(v => { const r = v.rig, a = SI.upperarm_r; return { L: r.off[a + 1].length() + r.off[a + 2].length(), y: .818 * v.b.height, k: v.k }; }), lo = Math.min(m[0].y, m[1].y), hi = Math.max(m[0].y, m[1].y), my = cl((lo + hi) / 2 - .15, hi - .40, lo + .02); let half = 9; for (const q of m) half = Math.min(half, Math.sqrt(Math.max(.04, (.90 * q.L + FIST * q.k) ** 2 - (q.y - my) ** 2 - .19 ** 2))); this.half = half = cl(half, .40, .66); this.M = V(0, my, 0);
      for (let i = 0; i < 2; i++) { const v = vs[i], o = vs[1 - i]; v.show.tall = cl((v.b.height - o.b.height) * .95, -.22, .22); v.show.start('pose', 'encara', { x: 0, z: i ? half : -half, y: 0, yaw: i ? PI : 0, cut: 1 }); } R.show.start('pose', 'instrui', { x: 1.14, z: 0, y: 0, yaw: -PI / 2, cut: 1 }); A.show({ st: 0, l: ['NA GRADE', s.o.title || ''] }); s.emit({ type: 'intro', k: 2 }); return;
    }
    if (k === 3) { // toque de luvas: os dois punhos direitos se encontram no meio. Recusa: um oferece a luva e o outro só encara
      const tp = s.F.f.map(f => f.def.temper), no = this.cold ? (tp[0] === 'wild' ? 0 : tp[1] === 'wild' ? 1 : s.red) : -1; this.G = [0, 1].map(i => ({ p: V(), sp: { wild: 1.25, cool: 1.1, hum: .9, loud: .85 }[tp[i]] || 1, look: tp[i] === 'loud' ? (i ? -.3 : .3) : 0, brow: tp[i] === 'hum' ? .3 : tp[i] === 'loud' ? .4 : .9, p2: tp[i] === 'hum' && !this.cold ? V() : null, hit: i || this.cold ? null : () => { const w = tp.includes('wild') ? 1.5 : 1; SFX.tap(w); s.shake = Math.max(s.shake, .25 * w); } })); if (this.cold) { this.G[1 - no].sp = .8; this.T[3] = 1.7; }
      for (let i = 0; i < 2; i++) if (i !== no) vs[i].show.start('pose', 'toque', { tgt: this.G[i], blend: .2 }); return;
    }
    for (let i = 0; i < 2; i++) vs[i].show.start('pose', 'recua', { tgt: { x: 0, z: i ? 1.6 : -1.6 }, blend: .25 }); R.show.start('pose', 'recua', { tgt: { x: 1.92, z: .3, ref: 1, sp: .5 }, blend: .3 }); A.house = 1; crowdLevel(.25); // um instante de silêncio antes do "lutem"
  }
  frame(k, u, dt) {
    const s = this.s, A = s.arena, S = this.shot, vs = s.views; void dt; S.k = 6; if (k > 1 && s.cam.aspect < 1) return this.tall(k, u);
    if (k < 2) { // de baixo para cima, do lado de dentro da grade
      const i = this.ord[k], v = vs[i], c = s.corner(i), K = v.b.height / 1.8, w = u < .04 ? V(c.x, 1.49 * K, c.z) /* no primeiro quadro o corpo ainda não foi para a pose nova */ : v.rig.P[SI.neck_01], g = Math.sign(c.z), sd = k ? 1 : -1; S.p.set(w.x + sd * (.9 + u * .05), 1.0 * K, w.z - g * (2.25 - u * .08)); S.t.set(w.x + sd * .12, 1.33 * K, w.z); S.fov = 37;
      if (u > 1.1 && !this.g) { this.g = 1; const d = s.F.f[i].def, sh = s.o.shows?.[i] || {}; v.show.start('pose', GEST[d.temper] || GESTG[sh.gait] || 'aceno', { blend: .4 }); SFX.roar(.7); A.cheer = .8; } return;
    }
    if (k === 2) { const a = (u - 1.3) * .07; S.p.set(-Math.cos(a) * 2.75, 1.5, Math.sin(a) * 2.75); S.t.set(0, 1.34, 0); S.fov = 34; return; } // perfil dos dois, com o árbitro no vão
    if (k === 3) { const M = this.M; this.touch(); S.p.set(-2.0, M.y + .2, .0); S.t.set(0, M.y + .09, 0); S.fov = 33; return; }
    this.quiet(u); S.p.set(-3.75, 1.75, 2.0); S.t.set(.3, 1.12, 0); S.fov = 40; // recuo: os dois de costas para os córneres e o braço do árbitro descendo
  }
}
