// Cabelos do sistema novo: malha explícita, facetas grandes, tom por faixa e degradê de verdade.
// uso: node tools/sculpt/hair.mjs m|f PASTA [nomes,separados,por,vírgula]     depois: node tools/sculpt/troca.mjs PASTA
// Cada corte é uma receita curta aqui embaixo. Como criar um corte novo, do começo ao fim: docs/CABELO.md
import { pl } from '../../js/gfx/hair.js'; import { skull, Mesh, cap, skirt, lock, tube, spike, gem, zip, Out, TONE, COLS, lines, clamp, mix, ss, add, sub, nor, len, lerp, cross, dot, rnd, C0, RIDGE } from './hairkit.mjs';
const [, , sex = 'm', out, pick] = process.argv, fem = sex === 'f' ? 1 : 0; if (!out) { console.log('uso: node tools/sculpt/hair.mjs m|f PASTA [nomes]'); process.exit(1); }
const K = skull(fem), O = new Out(sex), only = pick ? new Set(pick.split(',')) : null, { base, claro, escuro, sombra, ponta, elastico, fica } = TONE, PI = Math.PI, RAD = PI / 180, LIFT = .0018;
/** registra um corte: fn(M) monta a malha e pode devolver dados da peça */
const cut = (name, fn, meta = {}) => { if (only && !only.has(name)) return; const M = new Mesh(), m2 = fn(M) || {}; O.put(name, M, { ...meta, ...m2 }); };
/** grossura por fileira: lista em mm [linha do cabelo, degradê baixo, médio, alto, onde arredonda, anel de baixo, anel de cima, topo] → função de v (as fileiras do meio interpolam) */
const prof = mm => v => { const k = Math.max(0, Math.min(mm.length - 2, Math.floor(v))); return mix(mm[k], mm[k + 1], clamp(v - k)) / 1000; };
/** direção vista do centro da cabeça: t = volta pelo meio (0 = frente, 90 = topo, 180 = nuca), b = abertura para o lado */
const dir = (t, b = 0) => [Math.sin(b * RAD), Math.cos(b * RAD) * Math.sin(t * RAD), Math.cos(b * RAD) * Math.cos(t * RAD)], skin = (t, b = 0) => K.ray(C0, dir(t, b));

/** crista do meio da cabeça (moicano): gomos em dente de serra da testa à nuca, com ombro de cada lado. Só a metade x≥0.
 *  t0..t1 = de onde até onde (graus pelo meio da cabeça) · n = estações (ímpar = ponta do gomo) · h(u) = altura · wd(u) = meia largura em graus · saw = altura do vale em relação à ponta · lean = quanto a ponta deita para trás
 *  sw, sh = onde fica o ombro (fração da largura e da altura): ombro largo e alto dá crista cheia, ombro estreito dá lâmina */
function crest(M, { t0 = 22, t1 = 200, n = 10, h, wd, saw = .6, lean = .3, sw = .72, sh = .6, tone = (i, part) => base }) {
  const A = [], S = [], B = [], C = [], ref = [];
  for (let i = 0; i <= n; i++) { const u = i / n, t = t0 + (t1 - t0) * u, c = skin(t), nn = nor(sub(c, C0)), tg = [0, Math.cos(t * RAD), -Math.sin(t * RAD)], pk = i % 2 ? 1 : saw, hh = h(u) * pk, b = wd(u), bp = skin(t, b), sp = skin(t, b * sw);
    A.push(M.v([0, c[1] + nn[1] * hh + tg[1] * hh * lean * pk, c[2] + nn[2] * hh + tg[2] * hh * lean * pk])); S.push(M.v(add(add(sp, nor(sub(sp, C0)), hh * sh), tg, hh * lean * sh * pk)));
    const bs = add(bp, nor(sub(bp, C0)), LIFT); B.push(M.v(bs, { sk: bs, lv: 4 })); const cs = add(c, nn, LIFT); cs[0] = 0; C.push(M.v(cs, { sk: cs, lv: 4 })); ref.push([0, c[1] + nn[1] * hh * .35, c[2] + nn[2] * hh * .35]); }
  for (let i = 0; i < n; i++) { const r = lerp(ref[i], ref[i + 1], .5); M.q(B[i], B[i + 1], S[i + 1], S[i], tone(i, 0), r); M.q(S[i], S[i + 1], A[i + 1], A[i], tone(i, 1), r); }
  for (const [i, j] of [[0, 1], [n, n - 1]]) { const r = ref[j]; M.f(C[i], B[i], S[i], tone(i, 2), r); M.f(C[i], S[i], A[i], tone(i, 2), r); }
  return { A, S, B };
}
/** pedras de cacho espalhadas pela casca. L = lista [ângulo, fileira, raio, altura, giro] (giro opcional em radianos; FLAT deixa uma aresta para baixo, para a franja não sair em bicos) · C = o que cap() devolveu · T(v) = grossura da casca ali · sink = quanto a pedra afunda na casca */
function curls(M, C, L, T, { n = 5, k = .62, sink = .005, seed = 3, tones = [base, claro, base, escuro] } = {}) {
  const rn = rnd(seed), v0 = M.P.length, f0 = M.tris; L.forEach(([a, v, r, h, rot], j) => { const s = C.at(a, v), up = K.out(s.p), c = add(s.p, up, Math.max(LIFT, T(v) - sink)), tn = tones[j % tones.length], sk = add(s.p, up, LIFT), rr = rn() * 6.28;
    M.held(s.lv, sk, () => gem(M, c, up, r, h, { n, k, rot: rot ?? rr, tone: () => tn })); });
  M.clampX(v0, f0);
}
/** rabo: tubo de seis lados pelo meio das costas da cabeça (só a metade x≥0). S = onde nasce · pts = [[sobe, vai para trás, largura, altura, balanço]...] a partir de S */
/** balanço pela altura do ponto em repouso. Os ossos do rabo são fixos no esqueleto (tail1 em y 1,70, tail2 em 1,62, tail3 em 1,54, todos uns 11 cm atrás do meio da cabeça): o que fica acima de 1,735 é da cabeça,
 *  e cada osso assume aos poucos perto da própria junta. Peso fora disso faz o rabo girar em volta de um ponto longe dele e ele levanta feito tábua */
const twY = y => ss(1.735, 1.68, y) + ss(1.66, 1.58, y) + ss(1.58, 1.50, y);
function tail(M, S, pts, tone) { const path = pts.map(p => [0, S[1] + p[0], S[2] - p[1]]); return tube(M, path, i => [pts[i][2], pts[i][3]], { n: 6, half: 1, tone, tw: i => twY(path[i][1]), cap0: 0, cap1: 1 }); }

/** redemoinho: ponto da pele de onde o cabelo sai, crown graus atrás do topo */
const whorlAt = crown => K.ray(C0, [0, Math.cos(crown * RAD), -Math.sin(crown * RAD)]);
/** para onde o cabelo vai: sai do redemoinho (para a frente no alto, para baixo dos lados e atrás). sweep = [x, y, z] somado no alto (jogado para um lado, para cima, para a frente) · dn = quanto ele cai reto para baixo nas laterais */
const radial = (crown = 30, sweep = [0, 0, 0], dn = 1) => { const W = whorlAt(crown); return (a, v, p) => { const r = nor(sub(p, W)), k = dn * ss(4.4, 2.6, v); return add(lerp(r, [0, -1, 0], k), sweep, 1 - k); }; };
/** cabelo jogado para a frente e para cima no alto (up = quanto sobe, out = quanto abre para os lados); atrás da orelha ele cai para o meio da nuca (afunila na faixa de trás do moicano e do mullet) */
const forward = (up = .4, out = .15, back = 100) => (a, v, p) => { const k = ss(back - 12, back + 12, Math.abs(a)), f = [Math.sign(p[0]) * out, up, 1], n = nor(sub([0, 1.60, -.085], p)); return lerp(f, n, k); };
/** tom de costume das mechas: corpo em base, ponta clara numa de cada três; uma em cada nove inteira clara (mais que isso vira tábua solta); as pontas pegam a segunda cor */
const LTONE = (id, j, k, sd, seg) => k === seg - 1 ? (id % 3 === 0 ? claro | ponta : base | ponta) : id % 9 === 4 ? claro : base;
/** mechas sobre a casca: é o que tira a cara de capacete. C = o que cap() devolveu · T(a, v) = grossura da casca (a mecha nasce nessa altura)
 *  rows = [[fileira v, quantas, ângulo de, até, comprimento mm, largura mm, levanta mm, giro em graus, quilha mm, barriga mm], ...]: cada linha é uma leva de mechas; as de cima cobrem a raiz das de baixo
 *  Nenhuma mecha sai igual à vizinha: o.jl = quanto o comprimento varia · o.jw = a largura · o.jv = a fileira (as levas se misturam, sem fila certinha) · o.mess = a direção (graus) · o.curl = a ponta foge para o lado · o.ko = quilha fora do meio
 *  o.kf = quilha em fração da largura (a mecha tem lado, não é folha) · o.arc = barriga em mm (camada com volume) · o.blunt = ponta rombuda (tufo picado) · o.sag = queda da mecha solta
 *  o.free = 1: mechas soltas no ar, retas na direção de flow (franja que avança, tufo em pé) · o.id0 = número da primeira mecha (para o tom continuar de outra chamada)
 *  o.flow(a, v, p) = para onde o cabelo vai (radial) · o.lk(a, v) = fator do comprimento ali (mais curta na frente, para não passar da testa) · o.seg = pedaços · o.bend = curva · o.tone(id, fileira, pedaço, lado, seg) · o.t1(a, v, t) = altura da ponta · o.tw = balanço
 *  Mecha que nasce abaixo de uma linha do degradê some com ele */
function thatch(M, C, T, rows, { flow = radial(), lk, mess = 12, h = 4, seed = 7, seg = 2, sink = 3, bend = 0, jl = .22, jw = .22, jv = .14, kf = .24, arc = 0, blunt = 0, curl = .22, ko = .6, sag = 0, tone = LTONE, tw, t1, back = 0, free = 0, id0 = 0 } = {}) {
  const rn = rnd(seed); let id = id0;
  rows.forEach(([v0, n, a0, a1, len, w0, lift = 5, yaw = 0, hh = h, ar = arc], j) => { for (let i = 0; i < n; i++, id++) {
    const a = n > 1 ? a0 + (a1 - a0) * i / (n - 1) + (i && i < n - 1 ? (rn() - .5) * (a1 - a0) / (n - 1) * .6 : 0) : (a0 + a1) / 2, v = v0 + (v0 > 3.2 && v0 < 6.9 ? (rn() - .5) * 2 * jv : 0), s = C.at(a, v), nn = K.nrm(s.p), b = (yaw + (rn() - .5) * 2 * mess) * RAD, L = len * (lk ? lk(a, v) : 1) * (1 + (rn() - .5) * 2 * jl) / 1000, w = w0 * (1 + (rn() - .5) * 2 * jw), bd = bend * (rn() - .5) * 2, tt = Math.max(LIFT, T(a, v)), me = id, cu = (rn() - .5) * 2 * curl, kk = (rn() - .5) * 2 * ko;
    let d = flow(a, v, s.p); if (!free) d = nor(add(d, nn, -dot(d, nn))); d = add([d[0] * Math.cos(b), d[1] * Math.cos(b), d[2] * Math.cos(b)], cross(nn, d), Math.sin(b));
    const mk = () => lock(M, K, s.p, d, { len: L, w: w / 1000, t0: tt, t1: t1 ? t1(a, v, tt) : tt * .8, lift: lift / 1000, arc: ar / 1000, h: Math.max(hh, w * kf) / 1000, seg, bend: bd, sink: sink / 1000, blunt, curl: cu, ko: kk, sag, tone: (k, sd) => tone(me, j, k, sd, seg), tw, back, free });
    const lv = s.lv || (s.p[1] < 1.70 && Math.abs(a) > 100 ? 4 : 0); /* na nuca a mecha fica presa à pele (4 = presa, nunca some): o pescoço não cresce junto com a cabeça */ lv ? M.held(lv, add(s.p, K.out(s.p), LIFT), mk) : mk(); } });
}

/** tufos picados (topo texturizado, espetado, high fade): gomos curtos e grossos de ponta rombuda nascendo da casca, muitos e juntos. rows = [[fileira, quantos, ângulo de, até, comprimento mm, largura mm], ...]
 *  o.flow(a, v, p) = para onde apontam · o.mess = bagunça (graus) · o.blunt = largura da ponta (fração da largura; 0 = bico) · o.seg = pedaços */
function tufts(M, C, T, rows, { flow, mess = 14, seed = 5, sink = 3, jl = .25, jw = .2, jv = .2, blunt = .42, seg = 1, kf = .42, sag = 0, tone = (id, k) => (k === 2 ? claro : id % 4 === 1 ? claro : base) | ponta } = {}) { const rn = rnd(seed); let id = 0;
  rows.forEach(([v0, q, a0, a1, len, w0]) => { for (let i = 0; i < q; i++, id++) { const a = q > 1 ? a0 + (a1 - a0) * i / (q - 1) + (i && i < q - 1 ? (rn() - .5) * (a1 - a0) / (q - 1) * .7 : 0) : (a0 + a1) / 2, v = v0 + (v0 > 3.2 && v0 < 6.9 ? (rn() - .5) * 2 * jv : 0), s = C.at(a, v), d = nor(add(nor(flow(a, v, s.p)), [rn() - .5, rn() - .5, rn() - .5], mess / 28)), me = id, w = w0 * (1 + (rn() - .5) * 2 * jw) / 1000;
    const mk = () => lock(M, K, s.p, d, { free: 1, seg, blunt, sag, len: len * (1 + (rn() - .5) * 2 * jl) / 1000, w, t0: Math.max(LIFT, T(a, v) - sink / 1000), t1: Math.max(LIFT, T(a, v) - sink / 1000), lift: 0, h: w * kf, sink: sink / 1000, curl: (rn() - .5) * .3, ko: (rn() - .5) * 1.2, tone: (k, sd) => tone(me, sd) }); s.lv ? M.held(s.lv, add(s.p, K.out(s.p), LIFT), mk) : mk(); } }); }

// Segunda cor (mechas ou pontas, look.hairC2): entra nas faces marcadas com "ponta". Todo corte marca alguma (franja, pontas da crista, parte dos cachos, ponta do rabo), senão a opção do criador não faz nada
// raspado e careca não têm peça: o raspado é só a camada colada na pele (scalpLayer em js/gfx/hair.js) e o careca é a pele
// ---------- curtos ----------
/** alto picotado: colunas alternadas sobem e descem (facetas grandes em leque a partir do redemoinho) */
const chop = (a, mm) => (Math.round(a / 30) % 2 ? mm : -mm) / 1000, slice = a => Math.floor(a / 30) % 2, CW = v => v < 6 ? 1 : v < 7 ? .4 : 0 /* o picote some perto do redemoinho, senão vira estrela */, FLAT = 234 * RAD;
/** fileiras de costume do alto (quatro, em volta do redemoinho) e das laterais (duas, que somem com o degradê): comprimento, largura e quanto levanta (mm); k = mais ou menos mechas */
const TOP = (len, w, lift, k = 1, a0 = 8, a1 = 172) => [[4.0, Math.round(8 * k), a0, a1, len, w, lift * .8], [4.9, Math.round(7 * k), a0 - 2, a1 - 2, len, w, lift], [5.8, Math.round(5 * k), a0 + 2, a1 - 7, len, w, lift], [6.6, Math.round(3 * k), 20, 150, len * .85, w, lift * .8]];
const SIDE = (len, w, lift = 1.5, hh = 2.5) => [[2.75, 6, 58, 172, len, w, lift, 0, hh], [1.7, 5, 72, 172, len * .9, w, lift, 0, hh]];
/** as mesmas fileiras nos dois lados (corte assimétrico, both: 1) */
const BOTH = rows => rows.flatMap(r => [r, [r[0], r[1], -r[3], -r[2], ...r.slice(4)]]);
/** penteado para trás: no alto o cabelo corre para trás (up = quanto sobe); dos lados, para trás e para baixo */
const combed = (up = .15, dn = .45) => (a, v) => v >= 4 ? [0, up, -1] : [0, -dn, -1];
// curto: lateral baixa que engrossa para cima, alto em mechas curtas que saem do redemoinho e uma franja curta na testa
cut('curto', M => { const T0 = prof([0, 3, 4.5, 6.5, 10, 12, 11, 9.5]), T = (a, v) => T0(v) + (v >= 4 ? .003 * ss(70, 20, a) : 0), C = cap(M, K, { crown: 26, T, edge: a => .005 * ss(54, 30, a) * (a > 12 && a < 30 ? .55 : 1), tone: (a, v) => v < 0 || v >= 4 ? escuro : base });
  thatch(M, C, T, [...SIDE(22, 26), [3.5, 3, 6, 40, 22, 24, 5], ...TOP(30, 27, 4)], { flow: radial(26, [0, .15, .2]), mess: 12, seed: 3 }); });
// mid fade (foto do dono): alto curto para médio MUITO texturizado, em tufos picados para a frente e um pouco para cima, franja curta de ponta irregular; o alto escuro faz um degrau por cima do degradê (linha de peso).
// Já vem com o degradê médio na pele, com as linhas da família m (pele até um dedo acima da orelha, passagem em degraus até a têmpora)
cut('midfade', M => { const fr = a => ss(64, 26, a), T0 = prof([0, 3, 5, 12, 27, 40, 44, 41]), T = (a, v) => T0(v) + (v >= 4 ? .004 * fr(a) : 0);
  const C = cap(M, K, { ln: 'q:m', mid: 3, crown: 36, T, D: (a, v) => v >= 4 && v < 7 ? [0, .003 * fr(a), .006 * fr(a) * (v < 6 ? 1 : .5)] : [0, 0, 0] /* a frente avança para fora da testa, grossa */, edge: a => .008 * ss(52, 30, a), tone: (a, v) => v < 0 || (v < 4.5 && a < 56) ? base : v >= 2.4 ? escuro : base });
  const flow = (a, v, p) => { const o = K.out(p), k = ss(112, 160, a); return add(add([o[0] * .4, o[1] * .4, o[2] * .4], [0, .3, .8], 1 - k), [0, -.6, -.15], k); }; // tufos para a frente e um pouco para cima; atrás, deitam para baixo
  tufts(M, C, T, [[3.4, 7, 46, 140, 19, 27], [3.8, 9, 40, 150, 21, 29], [4.3, 11, 6, 168, 23, 30], [4.9, 10, 8, 170, 24, 30], [5.5, 8, 6, 166, 24, 30], [6.1, 6, 12, 160, 24, 29], [6.7, 4, 20, 150, 22, 28]], { flow, mess: 13, seed: 11, blunt: .48 });
  tufts(M, C, T, [[3.12, 5, 5, 48, 17, 27], [3.5, 4, 4, 42, 24, 29], [3.95, 4, 3, 40, 27, 30]], { flow: (a, v, p) => [p[0] * 2.5, v < 3.4 ? -.75 : -.15, 1], mess: 9, seed: 12, sag: .25, blunt: .5 }); // franja: tufos grossos avançando, de ponta irregular
  thatch(M, C, T, [[3.2, 6, 112, 174, 22, 28, 1], [3.5, 5, 120, 176, 30, 30, 2, 0, 4, 3], [3.8, 5, 126, 176, 34, 30, 3, 0, 4, 3], [4.1, 4, 138, 176, 34, 30, 3, 0, 4, 3]], { flow: () => [0, -1, -.2], mess: 14, seed: 13, t1: (a, v, t) => t * .5 }); }, { ln: 'q:m' }); // atrás o cabelo deita para baixo, em mechas curtas
// americano (foto do dono): o "taper". Alto médio para comprido em camadas que se sobrepõem como telhas, jogado para a frente e um pouco para o lado, com volume; a massa desce cheia e redonda até o terço de cima da orelha.
// Pele só na costeleta, numa faixa fina em volta da orelha e no pé da nuca (família t). Corte assimétrico (a franja vai para um lado)
cut('americano', M => { const A = Math.abs, T0 = prof([0, 3, 5, 12, 29, 35, 37, 33]), fr = a => ss(62, 28, A(a)), T = (a, v) => T0(v) + (v > 3 && v < 4 ? .006 : 0) + (v >= 4 ? .004 * fr(a) : 0);
  const C = cap(M, K, { both: 1, ln: 'a:t', mid: 3, crown: 38, T, D: (a, v) => v >= 4 && v < 6 ? [0, .004 * fr(a), .006 * fr(a)] : [0, 0, 0] /* a frente avança sobre a testa */, edge: a => .017 * fr(a), tone: (a, v) => v < 0 || v >= 3.3 ? escuro : base });
  // do redemoinho para a frente e para os lados; na frente o cabelo sobe da testa e cai para um lado, sem descer na testa. Dos lados as mechas são mais curtas (acabam na borda da massa, no alto da orelha); atrás descem compridas até a prateleira
  const R = radial(38, [-.5, 0, .25]), flow = (a, v, p) => lerp(R(a, v, p), [-1, .1, .3], fr(a) * .9), lk = (a, v) => (1 - .3 * fr(a)) * mix(v < 5 ? .6 : .78, 1, ss(104, 150, A(a)));
  const AMT = (id, j, k, sd, seg) => id % 5 === 2 ? (k === seg - 1 ? claro : base) | ponta : k === seg - 1 && id % 3 === 0 ? claro : base; // segunda cor em mechas inteiras (uma em cada cinco): só nas pontas, em cabelo comprido, vira confete
  thatch(M, C, T, [[3.3, 13, -174, 174, 22, 34, 0], [3.7, 15, -168, 172, 40, 32, 1, 0, 4, 3]], { flow: R, lk: (a, v) => mix(.75, 1, ss(104, 150, A(a))), mess: 9, seed: 23, seg: 3, tone: AMT, t1: (a, v, t) => t * .36 }); // borda de baixo: pontas viradas para dentro
  thatch(M, C, T, [[4.3, 13, -166, 170, 92, 29, 2, 0, 4, 4], [5.1, 11, -164, 166, 100, 30, 2, 0, 4, 5], [5.9, 8, -158, 160, 92, 29, 2, 0, 4, 5], [6.6, 5, -140, 144, 66, 27, 2, 0, 4, 3]], { flow, lk, mess: 4, curl: .1, ko: .35, jv: .08, jl: .14, seed: 24, seg: 3, tone: AMT, id0: 30 }); // fios compridos e lisos: pouca bagunça
  thatch(M, C, T, [[3.6, 6, -44, 50, 46, 28, 7, 0, 4, 5], [4.1, 5, -40, 44, 60, 30, 6, 0, 4, 6]], { flow: () => [-1, .15, .25], mess: 10, seed: 25, seg: 3, tone: AMT, id0: 70, t1: () => .017 }); }, { sym: 0, ln: 'a:t' }); // franja: nasce na testa, sobe e vai para o lado com volume
/** para fora na horizontal, no ângulo a em volta da cabeça */
const outH = a => [Math.sin(a * RAD), 0, Math.cos(a * RAD)];
// militar: máquina 3 em cima e 1 dos lados, linha feita na máquina, tampo chato sem franja. Já vem com degradê baixo. Textura de máquina: tufos baixinhos e grossos no alto
cut('militar', M => { const T0 = prof([0, 1.5, 2, 3, 5, 6, 6, 5.5]), T = (a, v) => T0(v), C = cap(M, K, { ln: 'q', crown: 26, T, edge: a => .003 * ss(54, 30, a), tone: (a, v) => v >= 4 ? escuro : base });
  tufts(M, C, T, [[3.6, 4, 6, 44, 8, 19], [4.1, 9, 8, 172, 8, 20], [4.9, 8, 6, 170, 9, 20], [5.7, 6, 10, 165, 9, 20], [6.5, 4, 20, 150, 8, 20]], { flow: (a, v, p) => add(K.out(p), [0, 0, .5]), seed: 61, sink: 2, blunt: .55, mess: 10 }); }, { ln: 'q' });
// cadete: só um tapete curtíssimo no alto, de contorno quadrado; laterais e nuca zeradas (a camada da pele fica quase lisa)
cut('cadete', M => { cap(M, K, { ln: 'q', v0: 3, crown: 26, T: (a, v) => v >= 3 ? .0052 : 0, edge: () => .0045, tone: (a, v) => v < 0 ? escuro : v === 4 && a < 80 ? claro | ponta : base }); }, { ln: 'q', lat: .3 });
// curto com entradas: curto sem franja, com as entradas fundas e o alto mais ralo (veterano)
cut('entradas', M => { const T0 = prof([0, 2.5, 4, 5.5, 7.5, 8, 7.5, 7]), T = (a, v) => T0(v), C = cap(M, K, { ln: 'e', crown: 30, T, tone: (a, v) => v >= 4 ? escuro : base });
  thatch(M, C, T, [...SIDE(20, 24), [4.0, 6, 46, 172, 24, 26, 2], [4.9, 6, 6, 170, 26, 26, 2.5], [5.8, 5, 10, 165, 26, 26, 2.5], [6.6, 3, 20, 150, 22, 26, 2]], { flow: radial(30), mess: 10, seed: 43, h: 3 }); }, { ln: 'e' });
/** topete: a frente sobe em rampa e o cabelo corre para trás em mechas compridas; lateral curta penteada para trás. fb = quanto a frente sobe (mm) · len, lift = mechas da frente */
const quiff = (name, { ln = 'n', P = [0, 3, 4.5, 6.5, 11, 13, 12, 10, 9], fb = 30, len = 46, lift = 13, seg = 2, up = .3, seed = 19 } = {}) => cut(name, M => { const T0 = prof(P), FB = prof([1, 1, 1, 1, 1.05, .95, .6, .25, 0]), q = a => ss(72, 24, a), T = (a, v) => T0(v) + q(a) * FB(v) * fb / 1000;
  const C = cap(M, K, { ln, crown: 30, top: [0, 22, 44, 66, 90, 120, 150, 180], rings: [.36, .68, .88], T, D: (a, v) => v === 0 ? [0, fb * .0011 * q(a), -fb * .0008 * q(a)] : [0, v === 4 ? .006 * q(a) : 0, 0] /* a parede da frente sobe em rampa: reta para a frente vira aba e fica preta por baixo */, edge: a => .004 + fb * .00095 * q(a), tone: (a, v) => v >= 4 ? escuro : base });
  thatch(M, C, T, [[3.5, 4, 4, 46, len, 30, lift], [4.5, 5, 6, 64, len, 32, lift * .6], [5.4, 5, 8, 150, len * .95, 32, 4], [6.3, 4, 15, 160, len * .85, 30, 3], [7.2, 3, 30, 150, len * .8, 30, 3], [4.0, 5, 72, 172, 34, 30, 2], ...SIDE(26, 26)], { flow: combed(up, .5), mess: 7, seed, seg });
  thatch(M, C, T, [[3.5, 3, 5, 44, 18 + fb * .6, 36, 0], [4.2, 3, 4, 40, 20 + fb * .7, 38, 0]], { flow: (a, v, p) => [p[0] * 2, 1, v < 4 ? -.45 : -1.1], free: 1, mess: 8, seed: seed + 3, seg: 2, blunt: .2, kf: .36, id0: 40 }); }, { ln }); // a frente do topete: gomos grossos que sobem da testa e deitam para trás
quiff('topete');
// low fade: topete baixo jogado para trás, linha feita na máquina. Já vem com o degradê baixo na pele
quiff('lowfade', { ln: 'q', P: [0, 3, 5, 8, 12, 14, 13, 12, 11], fb: 19, len: 40, lift: 10, seed: 21 });
// pompadour: topete alto e comprido que enrola para trás; laterais curtas penteadas para trás
quiff('pompadour', { P: [0, 3, 5, 7, 12, 14, 13, 11, 10], fb: 42, len: 60, lift: 16, up: .2, seed: 27 });
// penteado para trás: médio, sem franja, entradas leves; mechas compridas e estreitas da testa à nuca (marca do pente)
cut('tras', M => { const T0 = prof([0, 4, 6, 8, 12, 13.5, 13, 12, 11]), T = (a, v) => T0(v) + (v >= 4 && v < 7 ? .004 * ss(60, 0, a) : 0), C = cap(M, K, { ln: 'e', crown: 44, top: [0, 15, 30, 45, 60, 90, 120, 150, 180], rings: [.3, .58, .82], T, edge: a => .010 * ss(54, 24, a), tone: (a, v) => v >= 4 ? escuro : base });
  thatch(M, C, T, [[3.4, 5, 4, 52, 58, 26, 2], [4.2, 6, 6, 90, 62, 28, 2], [5.1, 6, 8, 160, 62, 28, 2], [6.0, 5, 12, 165, 56, 28, 2], [7.0, 3, 30, 150, 46, 28, 2], [2.8, 6, 60, 172, 40, 26, 1.5, 0, 2.5], [1.7, 5, 72, 172, 34, 26, 1.5, 0, 2.5]], { flow: combed(.1, .4), mess: 4, seed: 5, h: 3 }); }, { ln: 'e' });
/** repartido de lado (corte assimétrico): risca de verdade (vale estreito a 38° do meio); o lado maior sobe em onda e as mechas caem para o outro lado; o menor é rente. big = altura da onda */
const parted = (name, { ln = 'n', mid = 0, big = 1, P = [0, 3.5, 5, 7, 10, 11, 11, 10, 9], seed = 13 } = {}) => cut(name, M => { const T0 = prof(P), w = pl([[-180, 0], [-68, 0], [-52, 0], [-38, -6], [-19, 11 * big], [0, 9 * big], [19, 7 * big], [38, 5 * big], [52, 3 * big], [68, 1], [180, 0]]), W = prof([0, 0, 0, 0, 1, 1, .8, .45, 0]), T = (a, v) => T0(v) + w(a) / 1000 * W(v);
  const C = cap(M, K, { both: 1, ln, mid, crown: 30, top: [0, 19, 38, 52, 68, 90, 120, 150, 180], rings: [.36, .68, .88], T, edge: a => Math.max(.0015, .004 * ss(64, 44, Math.abs(a)) + w(a) / 1000 * .8), tone: (a, v) => v < 0 ? base : v >= 4 ? (a < -38 && a > -52 ? sombra : escuro) : base });
  const R = radial(30), flow = (a, v, p) => Math.abs(a) > 115 || v < 3.6 ? R(a, v, p) : a > -40 ? [1, .1, .3] : [-1, -.35, .1];
  thatch(M, C, T, [[4.0, 9, -30, 150, 34, 30, 2.5], [4.0, 5, -172, -50, 30, 28, 2], [4.9, 8, -28, 150, 38, 32, 3], [4.9, 4, -165, -50, 30, 28, 2], [5.8, 6, -24, 150, 38, 32, 3], [5.8, 3, -160, -55, 30, 28, 2], [6.6, 4, -20, 140, 32, 30, 2.5], [3.5, 3, -26, 40, 30, 28, 5], ...BOTH(SIDE(24, 26))], { flow, mess: 6, seed }); }, { sym: 0, ln });
parted('lado');
// franja: lisa, caindo até a sobrancelha em mechas largas coladas na testa; o resto médio, saindo do redemoinho
cut('franja', M => { const T0 = prof([0, 4, 6, 8, 12, 14, 13.5, 12]), T = (a, v) => T0(v), C = cap(M, K, { ln: 'r', crown: 20, T, edge: a => .012 * ss(60, 36, a), tone: (a, v) => v < 0 || v >= 4 ? escuro : base });
  skirt(M, K, [0, 11, 22, 33, 44], (a, j) => [[1.753, .010], [1.739, .0125], [1.727, .0105], [1.717 + .008 * ss(22, 44, a), .007]], { tone: (j, k) => k === -1 ? sombra : escuro, ends: [0, 1] });
  thatch(M, C, T, [...SIDE(26, 28), ...TOP(34, 28, 3)], { flow: radial(20), mess: 9, seed: 7 }); thatch(M, C, T, [[4.1, 5, 3, 47, 48, 30, 1.5]], { flow: (a, v, p) => [p[0] * 2, -1, .6], mess: 4, seed: 8, jl: .1, seg: 3, id0: 31, t1: () => .0105 }); }, { ln: 'r' });
// crop: franja reta e pesada cortada em linha no meio da testa, alto texturizado para a frente. Já vem com o degradê alto na pele
cut('crop', M => { const T0 = prof([0, 2.5, 5, 9, 15, 18, 18, 16]), T = (a, v) => T0(v) + (v >= 4 ? .003 * ss(90, 20, a) : 0), C = cap(M, K, { ln: 'q', crown: 40, T, edge: a => .012 * ss(56, 40, a), tone: (a, v) => v < 0 || v >= 3 ? escuro : base });
  skirt(M, K, [0, 12, 24, 36, 47], () => [[1.752, .010], [1.738, .0135], [1.7235, .0115]], { tone: (j, k) => k === -1 ? sombra : escuro, ends: [0, 1], hem: .004 });
  thatch(M, C, T, [[3.0, 6, 62, 172, 24, 28, 2], [4.0, 6, 56, 172, 40, 30, 4], ...TOP(42, 30, 5).slice(1)], { flow: radial(40, [0, .05, .5]), mess: 10, seed: 17 }); thatch(M, C, T, [[4.15, 5, 3, 50, 37, 31, 1.5]], { flow: (a, v, p) => [p[0] * 1.5, -1, .7], mess: 3, seed: 18, jl: .05, id0: 31, t1: () => .013 }); }, { ln: 'q' });
// high fade: alto bem curto e arrepiado em tufos, linha feita na máquina com cantos vivos. Já vem com o degradê alto na pele
cut('highfade', M => { const T0 = prof([0, 2, 3.5, 5, 8, 9, 9, 8]), T = (a, v) => T0(v), C = cap(M, K, { ln: 'q', crown: 26, T, edge: a => .004 * ss(54, 30, a), tone: (a, v) => v < 0 || v >= 4 ? escuro : base });
  tufts(M, C, T, [[3.5, 3, 6, 40, 12, 21], [4.0, 9, 8, 172, 12, 22], [4.9, 8, 6, 170, 13, 22], [5.8, 6, 10, 165, 13, 22], [6.6, 4, 20, 150, 12, 22]], { flow: (a, v, p) => add(K.out(p), [0, .1, .4]), seed: 37 }); }, { ln: 'q' });
// espetado: tufos grandes e pontudos em pé, inclinados para a frente, sobre uma casca curta
cut('espetado', M => { const T0 = prof([0, 3, 4.5, 6, 9, 10, 10, 9]), T = (a, v) => T0(v), C = cap(M, K, { crown: 20, T, edge: a => .006 * ss(54, 30, a), tone: (a, v) => v < 0 || v >= 4 ? escuro : base });
  thatch(M, C, T, SIDE(20, 24), { flow: radial(20), seed: 2 }); tufts(M, C, T, [[3.5, 3, 6, 40, 28, 27], [4.0, 8, 8, 172, 28, 29], [4.9, 7, 6, 170, 33, 30], [5.8, 5, 10, 165, 33, 30], [6.6, 3, 20, 150, 30, 28]], { flow: (a, v, p) => add(K.out(p), [0, .2, .5]), seed: 39, blunt: .12, tone: (id, k) => (k % 2 ? base : id % 2 ? claro : base) | ponta }); });
// undercut: tampo comprido jogado para trás em mechas, solto sobre a lateral raspada (a casca começa na linha do degradê alto, com parede: o degrau aparece)
cut('undercut', M => { const q = a => ss(70, 10, a), U0 = prof([0, 0, 0, 9, 14, 17, 17, 15, 14]), U1 = prof([0, 0, 0, 6, 11, 14, 10, 5, 0]), T = (a, v) => v < 3 ? 0 : U0(v) + q(a) * U1(v); // prof já devolve metros
  const C = cap(M, K, { v0: 3, crown: 44, top: [0, 20, 40, 60, 90, 120, 150, 180], rings: [.34, .64, .86], T, edge: a => .008 + .008 * q(a), tone: (a, v) => v < 0 ? (a < 50 ? base : escuro) : escuro });
  thatch(M, C, T, [[3.4, 3, 6, 40, 52, 30, 8], [4.0, 7, 12, 160, 50, 34, 2], [4.8, 6, 8, 100, 60, 34, 4], [5.6, 5, 8, 150, 60, 34, 4], [6.4, 4, 15, 160, 50, 32, 3], [7.2, 2, 40, 140, 44, 32, 3]], { flow: combed(.2, .5), mess: 7, seed: 9, seg: 3 }); }, { lat: .5 });
// calvo (era "só nas laterais"): alto careca; cabelo só em ferradura dos lados e atrás, em mechas curtas para baixo
cut('lateral', M => { const T0 = prof([0, 3, 4.5, 5, 0]), f = a => ss(50, 70, a), T = (a, v) => v >= 3 ? 0 : T0(v) * f(a), C = cap(M, K, { T, tone: (a, v) => v >= 3 || a < 50 ? null : base });
  thatch(M, C, T, [[2.5, 5, 74, 172, 22, 26, 1.5, 0, 2.5], [1.5, 5, 78, 172, 20, 26, 1.5, 0, 2.5]], { flow: () => [0, -1, -.3], mess: 8, seed: 45 }); });
/** moicano baixo: lateral curta que sobe para uma crista no meio, feita de mechas dos dois lados que se cruzam em cima. up = quanto as pontas levantam · len = comprimento das mechas da crista */
const hawk = (name, { ln = 'n', mid = 0, up = 12, len = 40, P = [0, 3, 4.5, 6, 8, 9, 9, 9, 8], seed = 47 } = {}) => cut(name, M => { const T0 = prof(P), cf = a => ss(50, 6, a), cb = a => ss(140, 176, a), CF = prof([0, 0, 0, 0, 17, 21, 14, 18, 11]), CB = prof([0, 0, 0, 0, 4, 9, 14, 12, 11]), T = (a, v) => T0(v) + (cf(a) * CF(v) + cb(a) * CB(v)) / 1000;
  const C = cap(M, K, { ln, mid, crown: 34, top: [0, 16, 36, 60, 90, 120, 150, 164, 180], rings: [.3, .56, .8], T, edge: a => .005 * ss(54, 30, a) + .011 * cf(a), tone: (a, v) => v < 0 ? (a < 14 ? base : escuro) : v >= 4 && (a < 40 || a > 140) ? escuro : base });
  thatch(M, C, T, [[3.6, 16], [4.3, 20], [5.0, 26], [5.8, 36], [6.6, 55], [7.3, 100], [6.6, 140], [5.8, 152], [5.0, 160], [4.3, 165]].map(([v, a]) => [v, 1, a, a, len * (v > 6.2 ? .62 : 1), 30, up]), { flow: (a, v, p) => [-Math.sign(p[0]) * 1.2, 0, a < 90 ? .5 : -.25], mess: 10, seed, h: 5, tone: (id, j, k, sd, seg) => k === seg - 1 ? (id % 2 ? claro : base) | ponta : base });
  thatch(M, C, T, [[4.6, 4, 62, 130, 26, 26, 2], ...(mid ? [[3.5, 5, 132, 172, 24, 28, 2], [3.25, 4, 140, 172, 20, 28, 2]] : SIDE(22, 26))], { flow: radial(34), mess: 10, seed: seed + 1, id0: 10 }); }, { ln }); // na meia-lua as fileiras de baixo ficam todas na linha do cabelo atrás: mecha nascida ali penduraria no pescoço
hawk('faux');
/** tampo reto como mesa (flat top, high top): paredes em pé a partir de onde a cabeça arredonda e um plano em cima. hh = altura do plano acima do topo do crânio · ch = chanfro da quina · tilt = quanto o plano sobe para a frente */
const box = (name, hh, { ch = 0, tilt = 0, flare = 1.03 } = {}, meta = {}) => cut(name, M => { const T = prof([0, 2.5, 4, 6, 8]), Y = K.top[1] + hh, R4 = a => add(K.hor(a, RIDGE), outH(a), .008), yAt = z => Y + tilt * (z + .004), rr = ch ? [flare, flare * .88, .5] : [flare, .55];
  cap(M, K, { ln: 'q', top: [0, 30, 60, 90, 120, 150, 180], rings: ch ? [.3, .6, .85] : [.5, .85], T: (a, v) => v < 4 ? T(v) : .008, P: (a, v, p) => { if (v < 4) return p; const q = R4(a); if (v === 4) return q; if (v >= 5 + rr.length) return [0, yAt(-.004), -.004]; const r = rr[v - 5], x = q[0] * r, z = (q[2] + .004) * r - .004; return [x, yAt(z) - (ch && v === 5 ? ch : 0), z]; },
    tone: (a, v) => v < 4 ? base : v === 4 ? (Math.round(a / 30) % 2 ? base : claro) : base | ponta }); }, { ln: 'q', ...meta });
box('flat', .014);
// high top: bloco alto de crespo com o tampo levemente inclinado para a frente e as quinas chanfradas. Já vem com o degradê alto na pele
box('hightop', .046, { ch: .009, tilt: .12 });
// joãozinho: curto feminino com franja comprida varrida para um lado, nuca rente e costeleta fina. Corte assimétrico
cut('pixie', M => { const T0 = prof([0, 3, 4.5, 6.5, 11, 13, 12, 10, 9]), w = pl([[-180, 0], [-70, 0], [-40, 2], [-20, 5], [0, 7], [20, 8], [38, 3], [52, 0], [180, 0]]), W = prof([0, 0, 0, 0, 1, 1, .7, .4, 0]), T = (a, v) => T0(v) + w(a) / 1000 * W(v);
  const C = cap(M, K, { both: 1, ln: 'r', crown: 30, top: [0, 20, 38, 52, 68, 90, 120, 150, 180], rings: [.36, .68, .88], T, edge: a => .003 + w(a) / 1000, tone: (a, v) => v < 0 || v >= 4 ? escuro : base });
  // franja varrida: nasce do lado da risca e cai na diagonal até a têmpora do outro lado
  skirt(M, K, [40, 26, 12, -2, -16, -30, -44, -56], (a, j) => { const u = j / 7, yb = mix(1.737, 1.706, ss(0, .8, u)) + (j % 2 ? .004 : 0); return [[1.754, .010], [1.741, .0135 + .003 * u, -3], [mix(1.741, yb, .55), .012, -7], [yb, .007, -11]]; }, { tone: (j, k) => k === -1 ? sombra : k === -2 ? escuro : j % 2 ? base : claro | ponta });
  const R = radial(30), flow = (a, v, p) => Math.abs(a) > 110 || v < 3.6 ? R(a, v, p) : [-1, -.1, .45];
  thatch(M, C, T, [[4.0, 14, -172, 172, 32, 28, 2.5], [4.9, 11, -168, 168, 36, 30, 3], [5.8, 8, -160, 160, 36, 30, 3], [6.6, 5, -150, 150, 30, 28, 2.5], ...BOTH(SIDE(22, 24))], { flow, mess: 8, seed: 15 }); }, { sym: 0, ln: 'r' });
// repartido no meio (cortina): risca no meio e duas abas de mechas compridas caindo para os lados até a altura do olho; nuca média
cut('cortina', M => { const T0 = prof([0, 4, 6, 9, 13, 15, 15, 13]), T = (a, v) => T0(v) - (v >= 4 ? .006 * ss(16, 0, a) : 0), C = cap(M, K, { crown: 20, T, edge: a => .009 * ss(62, 34, a), tone: (a, v) => v < 0 ? escuro : v >= 4 ? (a < 12 ? sombra : escuro) : base });
  thatch(M, C, T, [[3.7, 1, 8, 8, 54, 38, 4], [4.2, 1, 6, 6, 74, 38, 5], [4.8, 1, 8, 8, 72, 36, 4], [5.5, 1, 11, 11, 62, 36, 3], [6.2, 1, 16, 16, 54, 34, 3], [6.9, 1, 30, 30, 46, 34, 3]], { flow: (a, v) => v < 4.5 ? [.62, -.5, 1] : [1, -.3, .6], mess: 5, seed: 51, seg: 3, h: 5 });
  thatch(M, C, T, [[4.2, 5, 70, 172, 40, 34, 2], [5.2, 4, 80, 170, 44, 34, 2.5], [6.2, 3, 90, 160, 40, 34, 2.5], ...SIDE(30, 30)], { flow: radial(20), mess: 8, seed: 52, id0: 5 }); });
// surfista: médio bagunçado cobrindo meia orelha e a nuca, com as pontas viradas para fora
cut('surfista', M => { const T0 = prof([6, 10, 13, 15, 17, 18, 18, 16]), T = (a, v) => T0(v), C = cap(M, K, { crown: 24, T, edge: a => .006 + .004 * ss(60, 30, a), tone: (a, v) => v < 0 || v >= 2 ? escuro : base });
  thatch(M, C, T, [[1.4, 5, 74, 174, 46, 38, 8], [2.5, 6, 62, 174, 48, 40, 5], [3.5, 6, 52, 172, 50, 40, 3], [3.6, 3, 6, 42, 42, 32, 5], ...TOP(54, 42, 4, .85)], { flow: radial(24, [0, 0, .3]), mess: 14, seed: 41, h: 5 }); });
// mullet: frente e alto curtos e arrepiados, meia-lua na pele em volta da orelha e a nuca comprida, em mechas, até a base do pescoço
cut('mullet', M => { const TT = prof([0, 0, 0, 0, 15, 19, 19, 17]), P0 = prof([0, 2.5, 4, 6, 15]), sb = a => ss(130, 154, a), tb = y => mix(8, 19, ss(1.62, 1.74, y)) / 1000;
  const T = (a, v, p) => v >= 4 ? TT(v) + .004 * ss(90, 20, a) : mix(P0(v), tb(p ? p[1] : 1.70), sb(a)), C = cap(M, K, { ln: 'n:b', mid: 3, crown: 36, T, edge: a => .009 * ss(50, 30, a) + .008 * ss(150, 170, a), tone: (a, v) => v >= 0 && v < 3.3 && a > 150 ? base | fica : v < 0 || v >= 3 ? escuro : base }), Tt = (a, v) => T(a, v, C.at(a, v).p);
  thatch(M, C, Tt, [[3.55, 4, 5, 42, 40, 28, 12], ...TOP(40, 30, 8, 1, 8, 120)], { flow: radial(36, [0, .35, .4]), mess: 17, seed: 53, jl: .25 });
  thatch(M, C, Tt, [[3.85, 4, 128, 176, 58, 42, 3], [3.6, 4, 134, 176, 62, 44, 3], [3.35, 3, 146, 176, 76, 46, 4], [3.15, 2, 160, 177, 70, 44, 5]], { flow: () => [0, -1, -.15], mess: 9, seed: 54, seg: 3, h: 5, id0: 30, tone: (id, j, k, sd, seg) => LTONE(id, j, k, sd, seg) | (j > 1 ? fica : 0) }); }, { ln: 'n:b' }); // a nuca fica debaixo do boné (fica)
// ---------- moicanos ----------
// moicano (foto do dono): o de hoje. Faixa LARGA de cabelo comprido da testa, pelo alto, até a nuca: cobre o alto inteiro, tem um palmo de largura atrás e chega à linha do pescoço. Mechas grossas, separadas e bagunçadas, subindo e indo para a frente; atrás caem para trás e para baixo.
// Dos lados a cabeça é raspada (camada da pele) com o degradê em meia-lua em volta da orelha (família b); o meio da nuca não é raspado
cut('moicano', M => { const ff = a => ss(62, 40, a), fr = a => ss(70, 20, a), sb = (a, y) => { const ab = 140 - 28 * ss(1.70, 1.756, y); return ss(ab - 8, ab + 12, a); }, tb = y => mix(11, 32, ss(1.625, 1.74, y)) / 1000; // a faixa de trás nasce fina atrás da orelha e engrossa para o meio da nuca (cunha, sem parede); mais fina embaixo
  const TT = prof([0, 0, 0, 0, 25, 41, 47, 44]), T = (a, v, p) => v >= 4 ? TT(v) + .013 * fr(a) * (v < 7 ? 1 : .5) + (v < 5 ? .008 * ss(120, 150, a) : 0) : Math.max(sb(a, p ? p[1] : 1.70), ff(a)) * (a < 90 ? mix(.005, .028, clamp(v / 4)) : tb(p ? p[1] : 1.70));
  const C = cap(M, K, { ln: 'n:b', mid: 3, crown: 30, T, D: (a, v) => v >= 4 && v < 7 ? [0, .006 * fr(a), .005 * fr(a)] : [0, 0, 0] /* a frente sobe e avança */, edge: a => .009 * ss(56, 36, a), tone: (a, v) => v < 0 || (v < 4.5 && a < 56) ? base : v < 3.7 && a > 55 && a < 136 ? null : v < 3.3 && a > 150 ? base | fica : v < 4 && a > 136 ? base : escuro }) /* a faixa da testa em tom de base: escura, vista de frente, vira viseira */, Tt = (a, v) => T(a, v, C.at(a, v).p);
  const up = (a, v, p) => { const k = ss(96, 126, a); return lerp([Math.sign(p[0]) * .1, .5, 1], [0, -.6, -.6], k); }; // no alto as mechas sobem e vão para a frente; do redemoinho para trás, caem para a nuca
  const TIP = (id, j, k, sd, seg) => k === seg - 1 ? (id % 2 ? claro | ponta : base | ponta) : id % 7 === 3 ? claro : base; // pontas mais claras
  thatch(M, C, Tt, [[4.05, 6, 40, 128, 30, 34, 2, 0, 4, 3]], { flow: (a, v, p) => a < 100 ? [0, -.4, 1] : [0, -1, -.4], mess: 14, seed: 30, seg: 2, t1: (a, v, t) => t * .5 }); // borda da massa por cima do raspado: pontas curtas, irregulares
  thatch(M, C, Tt, [[4.6, 5, 46, 98, 62, 40, 7, 0, 6, 6], [5.3, 5, 26, 100, 68, 42, 13, 0, 6, 8], [6.0, 4, 10, 100, 70, 40, 14, 0, 6, 8], [6.7, 3, 20, 100, 60, 38, 12, 0, 6, 6]], { flow: up, lk: a => 1 - .35 * ss(60, 20, a), mess: 20, seed: 31, jl: .28, jw: .3, seg: 3, tone: TIP });
  thatch(M, C, Tt, [[4.5, 3, 124, 170, 54, 42, 3, 0, 6, 5], [5.3, 3, 124, 170, 60, 42, 4, 0, 6, 6], [6.2, 2, 128, 166, 60, 40, 5, 0, 6, 6]], { flow: up, mess: 16, seed: 32, jl: .25, jw: .3, seg: 3, id0: 20, tone: TIP });
  thatch(M, C, Tt, [[3.9, 4, 132, 177, 62, 42, 2, 0, 6, 5], [3.62, 3, 146, 177, 58, 40, 2, 0, 6, 4], [3.36, 3, 152, 177, 40, 36, 2, 0, 6, 3], [3.14, 2, 160, 177, 22, 30, 2]], { flow: (a, v, p) => [-Math.sign(p[0]) * .25 * ss(175, 140, a), -1, -.25], mess: 13, seed: 33, seg: 3, id0: 30, tone: (id, j, k, sd, seg) => TIP(id, j, k, sd, seg) | (j > 1 ? fica : 0), t1: (a, v, t) => t * .7 }); // faixa de trás: cai colada na cabeça até a linha do pescoço, afunilando
  thatch(M, C, Tt, [[5.0, 3, 5, 36, 46, 44, 6], [4.4, 3, 8, 42, 44, 44, 6], [3.8, 3, 6, 46, 34, 40, 3], [3.3, 3, 8, 44, 24, 34, 0]], { flow: (a, v, p) => [p[0] * 4, v > 4.7 ? 1 : v < 3.5 ? .1 : .7, 1], free: 1, mess: 14, seed: 35, seg: 2, id0: 40, sag: .15, blunt: .22, kf: .34, tone: TIP }); }, { ln: 'n:b', lat: .82 }); // frente: gomos grossos que sobem e avançam, soltos da testa, em duas alturas
// moicano clássico: crista cheia de gomos da testa à nuca; o resto da cabeça fica raspado (camada da pele a 55%)
cut('crista', M => { crest(M, { n: 16, t1: 206, h: u => .001 * (u < .25 ? mix(26, 48, u / .25) : u < .56 ? mix(48, 40, (u - .25) / .31) : mix(40, 5, (u - .56) / .44)), wd: u => mix(17, 19, ss(0, .32, u)) - 9 * ss(.55, 1, u), saw: .66, lean: .3, tone: (i, part) => part === 2 ? escuro : part ? (i % 2 ? base : claro) | ponta : (i % 2 ? escuro : base) }); }, { lat: .55 });
// moicano degradê: crista baixa de mechas que se cruzam no meio, linha feita na máquina e a meia-lua em volta da orelha. Já vem com o degradê na pele
hawk('burst', { ln: 'q:b', mid: 3, up: 19, len: 46, P: [0, 2.5, 4, 5.5, 9, 11, 11, 10, 9], seed: 57 });
// moicano punk: espetos altos e separados em fila da testa à nuca, sobre uma crista baixa; laterais zeradas
cut('punk', M => { crest(M, { n: 14, t0: 24, t1: 200, h: u => .015 - .007 * ss(.7, 1, u), wd: () => 13, saw: .8, lean: 0, tone: (i, part) => part === 2 ? escuro : part ? base : escuro }); const v0 = M.P.length, f0 = M.tris;
  [[32, 60], [57, 76], [82, 86], [107, 86], [132, 80], [157, 68], [182, 50]].forEach(([t, h]) => { const c = add(skin(t), dir(t), .008), tip = add(c, dir(t - 9), h / 1000); spike(M, c, tip, .021, 4, k => (k % 2 ? base : claro) | ponta, 0); }); M.clampX(v0, f0); }, { lat: .45 });
// ---------- cacheados ----------
// cacheado: casca escura com volume e pedras de cacho por cima, cada uma de um tom só
cut('cacheado', M => { const T = prof([0, 5, 8, 11, 14, 15, 15, 14]), C = cap(M, K, { ln: 'r', T: (a, v) => T(v), edge: a => .003 + .005 * ss(80, 40, a), tone: (a, v) => v < 0 || v >= 3 ? escuro : base }), G = (L, o) => curls(M, C, L, T, o);
  // alto: três anéis de pedras grandes, desencontrados (a de cada anel cai no vão do anel de baixo). As da franja têm uma aresta para baixo
  G([[15, 3.25, .029, .014, FLAT], [46, 3.3, .028, .014, FLAT], [78, 3.2, .028, .013], [110, 3.2, .029, .013], [142, 3.2, .029, .013], [172, 3.2, .029, .013], [0, 4.6, .032, .015], [32, 4.7, .032, .015], [64, 4.6, .032, .015], [96, 4.6, .032, .015], [128, 4.6, .032, .015], [160, 4.6, .032, .015], [20, 5.9, .032, .014], [70, 5.9, .033, .014], [122, 5.9, .033, .014], [172, 5.9, .032, .014], [0, 7, .030, .013]], { n: 5, seed: 5 + fem, tones: [base, claro | ponta, base, escuro, claro | ponta, base] });
  // laterais e nuca: pedras menores, que somem com o degradê
  G([[62, 1.9, .021, .010], [90, 2.2, .024, .011], [118, 2.1, .026, .012], [146, 2.1, .027, .012], [174, 2.1, .027, .012], [104, 1.05, .021, .010], [132, 1.0, .024, .011], [160, 1.0, .025, .011]], { n: 5, seed: 9 + fem, tones: [claro, base, escuro, base] }); }, { ln: 'r' });
// ---------- presos ----------
// rabo de cavalo: cabelo puxado rente, elástico no alto de trás e o rabo em gomos, que balança na luta
cut('rabo', M => { const T = prof([0, 2.4, 3, 3.4, 3.8, 4, 4, 4]), tie = skin(180 - (fem ? 24 : 20)), n = nor(sub(tie, C0)), pull = p => .006 * Math.exp(-((len(sub(p, tie)) / .045) ** 2));
  // casca rente com o redemoinho bem atrás: as facetas do alto correm da testa para o elástico (cabelo puxado). Mechas claras só no alto; nada de painel escuro
  cap(M, K, { crown: 46, T: (a, v, p) => T(v) + pull(p), edge: a => .0025 * ss(60, 30, a), tone: (a, v) => v < 0 ? escuro : v >= 4 && v < 6 && slice(a) ? claro : base });
  const S = add(tie, n, .004), E = add(tie, n, .017); tube(M, [[0, S[1], S[2]], [0, E[1], E[2]]], () => [.042, .042], { n: 6, half: 1, tone: () => elastico | fica, cap0: 0, cap1: 0 });
  // o rabo sai do elástico para trás, abre em gota e desce acompanhando os ossos do rabo (uns 13 cm atrás do meio da cabeça), com a ponta cortada (não em agulha): [desce, vai para trás, largura, fundura]
  const L = fem ? [[0, 0, .032, .030], [-.006, .024, .052, .046], [-.034, .042, .060, .052], [-.080, .050, .058, .050], [-.130, .050, .050, .042], [-.178, .046, .038, .032], [-.214, .042, .020, .017]] : [[0, 0, .030, .028], [-.006, .022, .048, .042], [-.032, .038, .052, .046], [-.070, .044, .046, .040], [-.108, .042, .034, .030], [-.138, .038, .018, .015]];
  // tom do rabo: a face de fora alterna claro e base por gomo, a do lado é base e a de dentro (virada para a nuca) é escura
  tail(M, E, L, (i, k) => (i >= L.length - 3 ? ponta : 0) | (k < 0 ? escuro : k === 0 ? (i % 2 ? base : claro) : k === 1 ? base : escuro) | fica); }, { tail: 1 });
O.save(out);
