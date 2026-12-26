// Cabelos do sistema novo: malha explícita, facetas grandes, tom por faixa e degradê de verdade.
// uso: node tools/sculpt/hair.mjs m|f PASTA [nomes,separados,por,vírgula]     depois: node tools/sculpt/troca.mjs PASTA
// Cada corte é uma receita curta aqui embaixo. Como criar um corte novo, do começo ao fim: docs/CABELO.md
import { pl } from '../../js/gfx/hair.js'; import { skull, Mesh, cap, skinAt, skirt, lock, tube, spike, gem, zip, Out, TONE, COLS, lines, clamp, mix, ss, add, sub, nor, len, lerp, cross, dot, rnd, C0, RIDGE } from './hairkit.mjs';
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
function curls(M, C, L, T, { n = 5, k = .62, sink = .005, seed = 3, tones = [base, claro, base, escuro], out = K.out } = {}) {
  const rn = rnd(seed), v0 = M.P.length, f0 = M.tris; L.forEach(([a, v, r, h, rot], j) => { const s = C.at(a, v), up = out(s.p), c = add(s.p, up, Math.max(LIFT, T(v, a) - sink)), tn = tones[j % tones.length], sk = add(s.p, up, LIFT), rr = rn() * 6.28;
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
// ---------- ferramentas da turma B: crespos, tranças, dreads, presos e compridos ----------
/** número repetível por lugar (0 a 1): relevo de crespo sem sorteio */
const hsh = (a, v, s = 0) => { const x = Math.sin(a * 12.9898 + v * 78.233 + s * 37.719) * 43758.5453; return x - Math.floor(x); };
/** ângulo de um ponto em volta da cabeça (0 = testa, 90 = orelha, 180 = nuca) */
const angOf = p => Math.atan2(Math.abs(p[0]), p[2] + .004) / RAD;
/** linhas por ângulo: HLY(ln)[k](a) = altura da linha k (0 = linha do cabelo, 1 a 3 = degradês) */
const HLY = ln => { const L = lines(fem, ln); return [0, 1, 2, 3].map(k => pl(L.a.map((a, i) => [a, L.y[k][i]]))); };
/** nível do degradê num ponto da pele: 1 a 3 = some com esse degradê · 4 = preso à pele da nuca (o pescoço não cresce com a cabeça) · 0 = solto, segue a cabeça */
const lvOf = (Y, p) => { const a = angOf(p); for (let j = 1; j <= 3; j++) if (p[1] < Y[j](a) - 1e-4) return j; return p[1] < 1.70 && a > 100 ? 4 : 0; };
/** afasta um ponto do corpo, na horizontal, até a folga m: cabelo que cai não entra no pescoço, no trapézio nem nas costas */
const clear = (p, m = .009) => { let q = p.slice(); for (let k = 0; k < 8; k++) { const e = [q[0], Math.max(1.425, q[1]), Math.max(-.172, q[2])], d = K.HS(e[0], e[1], e[2]); if (d >= m) break; const n = K.nrm(e), h = Math.hypot(n[0], n[2]) || 1; q = add(q, [n[0] / h, 0, n[2] / h], m - d + 5e-4); } return q; };
/** n + 1 pontos igualmente espaçados ao longo de um caminho */
const along = (pts, n) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + len(sub(pts[i], pts[i - 1]))); const out = []; for (let k = 0, i = 0; k <= n; k++) { const d = L[L.length - 1] * k / n; while (i < pts.length - 2 && L[i + 1] < d) i++; out.push(lerp(pts[i], pts[i + 1], clamp((d - L[i]) / (L[i + 1] - L[i] || 1)))); } return out; };
/** caminho de uma mecha que cai: sai de p0 na direção d0 e o peso puxa para baixo (g); nunca entra no corpo. Para no comprimento L ou na altura yEnd */
const fall = (p0, d0, L, { n = 6, g = .9, m = .010, yEnd = 0 } = {}) => { const pts = [p0]; let p = p0, d = nor(d0); for (let i = 0; i < n; i++) { d = nor(add(d, [0, -1, 0], g)); p = clear(add(p, d, L / n), m); if (p[1] < yEnd) { pts.push([p[0], yEnd, p[2]]); break; } pts.push(p); } return pts; };
/** corda (trança, dread, twist, rabo fora do meio): tubo de n lados por estações. st = [{ p, w, h (padrão w), up (lado de fora; padrão para trás), sk e lv (ponto preso à pele), tw (balanço) }]; w = 0 na última = acaba em ponta
 *  o.flat = 1: só a metade de cima, aberta por baixo (trança rente à cabeça) · o.tone(pedaço, lado; lado -1 = tampa) · o.cap0, o.cap1 = tampas · o.rot = giro · o.spin = giro a mais por estação (torcido) */
function rope(M, st, { n = 4, flat = 0, tone = () => base, cap0 = 0, cap1 = 1, rot = 0, spin = 0 } = {}) {
  const N = st.length, R = [], m = flat ? n + 1 : n, T = [], V = (q, S) => M.v(q, S.lv ? { sk: S.sk || q, lv: S.lv } : { lv: 0, tw: S.tw || 0 });
  for (let i = 0; i < N; i++) { const S = st[i], p = S.p, t = nor(sub(st[Math.min(N - 1, i + 1)].p, st[Math.max(0, i - 1)].p)), u0 = S.up || [0, 0, -1]; let s = cross(t, u0); if (len(s) < 1e-4) s = cross(t, [1, 0, 0]); s = nor(s); const u = nor(cross(s, t)), h = S.h ?? S.w, r = []; T.push(t);
    if (S.w < 1e-6) r.push(V(p, S)); else for (let k = 0; k < m; k++) { const a = flat ? PI * k / n : rot + spin * i + 2 * PI * k / n; r.push(V(add(add(p, s, Math.cos(a) * S.w / 2), u, Math.sin(a) * (flat ? h : h / 2)), S)); } R.push(r); }
  for (let i = 0; i < N - 1; i++) { const A = R[i], B = R[i + 1], c = lerp(st[i].p, st[i + 1].p, .5), ref = flat ? add(c, st[i].up || [0, 0, -1], -.004) : c; for (let k = 0; k < (flat ? n : n); k++) { const k2 = flat ? k + 1 : (k + 1) % n; if (A.length === 1) continue; if (B.length === 1) M.f(A[k], A[k2], B[0], tone(i, k), ref); else M.q(A[k], A[k2], B[k2], B[k], tone(i, k), ref); } }
  const lid = (i, sg, tn) => { const r = R[i]; if (r.length < 3) return; const ci = V(st[i].p, st[i]), ref = add(st[i].p, T[i], -sg * .01); for (let k = 0; k < (flat ? n : n); k++) M.f(r[k], r[flat ? k + 1 : (k + 1) % n], ci, tn, ref); };
  if (cap0) lid(0, -1, tone(0, -1)); if (cap1) lid(N - 1, 1, tone(N - 2, -1)); return R; }
/** estações de trança ao longo de um caminho: gomos (largo no meio, apertado na emenda), que é o que se lê de longe. links = quantos gomos · f(p, u, i) = o resto da estação (up, sk, lv, tw) · taper = quanto afina até o fim */
const beads = (pts, links, w, h, f = () => ({}), { pinch = .6, taper = 1 } = {}) => along(pts, links * 2).map((p, i) => { const u = i / (links * 2), k = (i % 2 ? 1 : pinch) * mix(1, taper, u); return { p, w: w * k, h: h * k, ...f(p, u, i) }; });
/** tom de trança: um gomo claro, um de base (o último gomo pega a segunda cor) */
const BTONE = (links, x = 0, tip = 4) => (i, k) => (Math.floor(i / 2) % 2 ? base : claro) | (i >= links * 2 - tip ? ponta : 0) | x;
/** cortina de cabelo comprido: colunas em volta da cabeça que descem da casca. cols = ângulos · col(a, j) = pontos de cima para baixo (o mesmo número em todas) · o.tone(coluna, faixa) · o.tw(p, a) = balanço
 *  o.inner = tom da face de dentro abaixo de o.yIn: o jogo só desenha a face de fora e, sem ela, de frente se vê através do cabelo ao lado do pescoço */
function veil(M, cols, col, { tone = () => base, tw = () => 0, inner = sombra, yIn = 1.64 } = {}) { const G = cols.map((a, j) => col(a, j).map(p => { if (Math.abs(a) < 1e-9 || Math.abs(Math.abs(a) - 180) < 1e-9) p[0] = 0; return M.v(p, { lv: 0, tw: tw(p, a) }); }));
  for (let j = 0; j < G.length - 1; j++) for (let k = 0; k < G[j].length - 1; k++) { const c = lerp(M.P[G[j][k]], M.P[G[j + 1][k + 1]], .5), ax = [0, c[1], -.004]; M.q(G[j][k], G[j + 1][k], G[j + 1][k + 1], G[j][k + 1], tone(j, k), ax); if (inner != null && c[1] < yIn) M.q(G[j][k], G[j + 1][k], G[j + 1][k + 1], G[j][k + 1], inner | (tone(j, k) & fica), add(c, sub(c, ax), 2)); } return G; }
/** solta do degradê os pontos a mais de 6 cm da pele (o formato da peça não guarda distância maior): ficam no lugar, seguindo a cabeça */
const loosen = (M, lim = .06) => { for (let i = 0; i < M.P.length; i++) if (Math.max(...M.P[i].map((v, k) => Math.abs(v - M.S[i][k]))) > lim) { M.L[i] = 0; M.S[i] = M.P[i]; } };
/** nó de cabelo (coque, pompom): bola facetada de três anéis pousada em c, crescendo para up. r = raio · h = altura · o.tone(anel, lado) · o.spin = anéis desencontrados (cabelo enrolado) */
function knot(M, c, up, r, h, { n = 6, tone = () => base, tw = 0, spin = .5, sq = 1, bump = 0 } = {}) { const t = nor(up), a0 = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0], s = nor(cross(t, a0)), u = cross(s, t), ring = (r0, hh, ph) => Array.from({ length: n }, (_, j) => { const a = (j + ph) / n * 2 * PI, jm = ((n / 2 - j - 2 * ph) % n + n) % n, rr = r0 * (1 + bump * (hsh(Math.min(j, jm), hh * 1000, 7) - .5)); /* relevo igual nos dois lados */ return M.v(add(add(add(c, t, hh + (hh ? bump * r0 * .4 * (hsh(Math.min(j, jm), hh * 1000, 9) - .5) : 0)), s, Math.cos(a) * rr), u, Math.sin(a) * rr * sq), { lv: 0, tw }); });
  const A = ring(r * .72, 0, 0), B = ring(r, h * .42, spin), D = ring(r * .62, h * .86, spin * 2), ci = M.v(add(c, t, h), { lv: 0, tw }), ref = add(c, t, h * .4); for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; M.q(A[j], A[j2], B[j2], B[j], tone(0, j), ref); M.q(B[j], B[j2], D[j2], D[j], tone(1, j), ref); M.f(D[j], D[j2], ci, tone(2, j), ref); } return { A, B, D }; }

// black power: bola grande e facetada (5 cm além da cabeça) que nasce na pele sem vão, linha redonda na testa; relevo de crespo em facetas e pedras baixas e largas
/** crespo em volume: casca grossa de relevo irregular com pedras baixas por cima. P = grossuras (mm) · e = parede na linha do cabelo (mm) · G = pedras [ângulo, fileira, raio, altura] */
const CB = [0, 1.70, -.012], fro = (name, { ln = 'r', P, e = 20, G = [], amp = .2, meta = {}, top = [0, 22, 45, 68, 90, 112, 135, 158, 180], rings = [.3, .58, .82], n = 4, k = .58, sink = .004, mid = 0, ball = 0, front = 0 }) => cut(name, M => { const T0 = prof(P), T = (v, a = 0) => T0(v) * (v > 0 && a > 1 && a < 179 ? 1 - amp / 2 + amp * hsh(Math.round(a), Math.round(v * 2)) : 1) * (1 - front * ss(70, 20, a) * ss(5.2, 3.8, v)) /* front: mais fino sobre a testa, senão a bola avança feito aba de boné */, rad = p => nor(add(nor(sub(p, CB)), [0, .75 * ss(115, 60, angOf(p)) * ss(1.77, 1.70, p[1]), 0]));
  // ball: o cabelo cresce em raio a partir do meio da cabeça (para cima na testa, para baixo na nuca), e a massa fecha em bola; sem ela cresce de lado e vira aba na linha do cabelo
  const C = cap(M, K, { ln, mid, top, rings, crown: 20, T: (a, v) => T(v, a), edge: a => typeof e === 'function' ? e(a) : e / 1000, P: ball ? (a, v, p, sp, t) => { const q = add(sp, lerp(K.out(sp), rad(sp), ball), Math.max(LIFT, t)); if (a === 0 || a === 180) q[0] = 0; return q; } : null, tone: (a, v) => v < 0 ? base : hsh(Math.round(a / 9), v, 3) < .2 ? claro : base }); // parede em tom de base: escura, no loiro, vira faixa preta em volta do rosto
  curls(M, C, G, T, { n, k, sink, seed: 31 + fem, out: ball ? p => nor(lerp(K.out(p), rad(p), ball)) : K.out, tones: [base | ponta, claro | ponta, base | ponta, base | ponta, claro | ponta, escuro | ponta] }); loosen(M); }, { ln, ...meta });
fro('afro', { ball: .85, front: .42, P: [22, 34, 42, 48, 58, 66, 69, 69], e: a => .009 + .013 * ss(95, 125, a), amp: .12, n: 6, k: .78, sink: .007, G: [[16, 3.3, .038, .007], [50, 3.4, .038, .007], [84, 3.2, .038, .007], [118, 3.3, .039, .007], [152, 3.2, .039, .007], [0, 4.7, .040, .007], [36, 4.8, .040, .007], [72, 4.7, .040, .007], [108, 4.7, .040, .007], [144, 4.7, .040, .007], [178, 4.6, .039, .007], [22, 6, .039, .007], [78, 6, .040, .007], [130, 6, .040, .007], [0, 7, .036, .007], [70, 1.9, .032, .007], [104, 2.0, .033, .007], [138, 1.9, .033, .007], [172, 2.0, .033, .007], [120, .8, .030, .007], [158, .8, .031, .007]] });
// black degradê: black power curto e redondo só no alto, linha feita na máquina e a lateral no degradê alto na pele
fro('afroFade', { ln: 'q', ball: .5, P: [0, 3, 6, 13, 28, 36, 38, 37], e: a => .003 + .009 * ss(62, 30, a), amp: .16, G: [[14, 3.5, .026, .009], [44, 3.6, .024, .009], [0, 4.6, .030, .010], [38, 4.7, .030, .010], [76, 4.5, .029, .010], [114, 4.5, .029, .010], [150, 4.5, .029, .010], [178, 4.4, .028, .009], [20, 5.9, .030, .010], [76, 5.9, .030, .010], [130, 5.9, .030, .010], [0, 7, .027, .009]] });
// cacheado cheio: o cacheado com mais volume; pedras maiores que caem na testa e cobrem meia orelha
cut('cacheadoG', M => { const T = prof([0, 13, 19, 23, 27, 30, 30, 28]), C = cap(M, K, { ln: 'r', T: (a, v) => T(v), edge: a => .010 + .008 * ss(80, 36, a), tone: (a, v) => v < 0 || v >= 3 ? escuro : base }), G = (L, o) => curls(M, C, L, T, o);
  G([[14, 3.05, .036, .018, FLAT], [47, 3.15, .035, .018, FLAT], [80, 3.1, .034, .016], [112, 3.2, .035, .016], [144, 3.2, .035, .016], [174, 3.2, .035, .016], [0, 4.5, .039, .019], [32, 4.6, .039, .019], [64, 4.6, .038, .018], [96, 4.6, .038, .018], [128, 4.6, .038, .018], [160, 4.6, .038, .018], [20, 5.9, .038, .017], [70, 5.9, .039, .017], [122, 5.9, .039, .017], [172, 5.9, .038, .017], [0, 7, .035, .016]], { n: 5, seed: 15 + fem, tones: [base, claro | ponta, base, escuro, claro | ponta, base] });
  G([[60, 1.9, .028, .014], [88, 2.1, .031, .015], [116, 2.1, .032, .015], [146, 2.1, .033, .015], [174, 2.1, .033, .015], [74, .9, .027, .013], [102, 1.0, .029, .014], [132, 1.0, .031, .014], [162, 1.0, .031, .014]], { n: 5, seed: 19 + fem, tones: [claro, base, escuro, base] }); }, { ln: 'r' });
// esponjado: crespo curto com gominhos (o twist de esponja) no alto e o degradê médio na pele
cut('esponja', M => { const T = prof([0, 2.5, 4, 6, 9, 10.5, 10.5, 10]), C = cap(M, K, { ln: 'q:m', mid: 3, crown: 26, T: (a, v) => T(v), edge: a => .004 * ss(54, 30, a), tone: (a, v) => v >= 3 ? escuro : base }), L = [], rn = rnd(71 + fem);
  for (const [v, q, a0, a1] of [[3.5, 3, 8, 44], [3.75, 5, 52, 170], [4.3, 7, 6, 172], [5.1, 6, 10, 168], [5.9, 5, 14, 160], [6.6, 3, 25, 150], [7, 1, 0, 0]]) for (let i = 0; i < q; i++) L.push([q > 1 ? a0 + (a1 - a0) * (i + (rn() - .5) * .5) / (q - 1) : 0, v + (rn() - .5) * .25, .0115 + rn() * .003, .0085]);
  curls(M, C, L.map(g => [clamp(g[0], 0, 180), ...g.slice(1)]), T, { n: 4, k: .5, sink: .003, seed: 73, tones: [base | ponta, claro | ponta, base | ponta] }); }, { ln: 'q:m' });
/** gomos em pé no alto (twists, dreads curtos) sobre uma base escura rente; a lateral é da máquina (a camada da pele, com degradê). rows = [[fileira, quantos, ângulo de, até, comprimento mm, largura mm], ...]
 *  us, ws = estações e larguras ao longo do gomo · droop = quanto ele cai · spin = torcido · n = lados */
const nubs = (name, rows, { n = 4, spin = .5, us = [0, .5, 1], ws = [.9, 1, .7], droop = .6, out = .35, seed = 81, meta = {} } = {}) => cut(name, M => { const T = (a, v) => v < 3 ? 0 : .005, C = cap(M, K, { ln: 'q:m', v0: 3, crown: 28, T, edge: () => .005, tone: () => escuro }), rn = rnd(seed + fem);
  for (const [v, q, a0, a1, ln, w] of rows) for (let i = 0; i < q; i++) { const a = clamp(a0 + (a1 - a0) * (i + (rn() - .5) * .4) / Math.max(1, q - 1), 3, 177), s = C.at(a, v + (rn() - .5) * .2), o = K.out(s.p), d = nor(add(add(o, [0, -.2 - .5 * ss(4.6, 3, v), 0]), [rn() - .5, 0, rn() - .5], out)), L = ln * (.85 + rn() * .3) / 1000, W = w / 1000, e = us.length - 2;
    rope(M, us.map((u, k) => ({ p: add(add(s.p, o, .002), nor(add(d, [0, -1, 0], droop * u * u)), L * u), w: W * ws[k], up: o })), { n, rot: rn() * 6, spin, tone: (k, sd) => (k === e ? ponta : 0) | (sd < 0 ? claro : (k + i) % 2 ? base : claro) }); } M.clampX(); }, { ln: 'q:m', lat: .8, ...meta });
// twists: gomos curtos e torcidos no alto
nubs('twists', [[6.9, 3, 20, 150, 36, 24], [6.1, 4, 10, 168, 38, 24], [5.3, 6, 6, 172, 38, 24], [4.5, 7, 5, 175, 36, 23], [3.8, 6, 6, 175, 34, 23], [3.25, 4, 30, 174, 30, 22]]);
// dreads curtos: dreads de um palmo no alto, em pé e caindo para os lados
nubs('dreadCurto', [[6.9, 2, 30, 140, 70, 19], [6.1, 4, 12, 166, 76, 19], [5.3, 5, 8, 172, 76, 19], [4.5, 6, 6, 175, 70, 18], [3.7, 5, 8, 175, 60, 18]], { us: [0, .3, .65, 1], ws: [.9, 1, .95, .8], droop: 1.5, out: .5, spin: .2, seed: 85 });
// moicano cacheado: faixa larga de cachos da testa à nuca; os lados na pele, com a meia-lua em volta da orelha
cut('frohawk', M => { const sb = (a, y) => { const ab = 140 - 28 * ss(1.70, 1.756, y); return ss(ab - 8, ab + 12, a); }, TT = prof([0, 0, 0, 0, 22, 31, 34, 33]), tb = y => mix(9, 26, ss(1.625, 1.74, y)) / 1000, T0 = (a, v, p) => v >= 4 ? TT(v) : a < 90 ? ss(62, 40, a) * mix(.006, .024, clamp(v / 4)) : sb(a, p ? p[1] : 1.70) * tb(p ? p[1] : 1.70);
  const C = cap(M, K, { ln: 'n:b', mid: 3, crown: 30, T: T0, edge: a => .008 * ss(56, 36, a), tone: (a, v) => v < 0 ? base : v < 3.7 && a > 55 && a < 136 ? null : v < 3.3 && a > 150 ? base | fica : v >= 3.6 ? escuro : base }), T = (v, a) => T0(a, v, C.at(a, v).p);
  curls(M, C, [[12, 3.45, .029, .014, FLAT], [40, 3.55, .027, .013, FLAT], [0, 4.5, .034, .016], [38, 4.6, .033, .016], [76, 4.5, .031, .015], [112, 4.5, .031, .015], [146, 4.4, .032, .015], [178, 4.3, .032, .015], [20, 5.8, .034, .016], [74, 5.8, .034, .015], [128, 5.8, .034, .015], [0, 7, .032, .015], [158, 3.75, .028, .013], [178, 3.7, .029, .013], [166, 3.4, .025, .012]], T, { n: 5, seed: 91 + fem, tones: [base, claro | ponta, base, escuro, claro | ponta, base] }); }, { ln: 'n:b', lat: .82 });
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
/** casca de cabelo puxado rente (rabo, coque, trança): as facetas correm da testa para o elástico (tie), com marcas de pente. part = 1: risca no meio */
const pulled = (M, tie, { crown = 46, part = 0, ln = 'n', comb = 1, seed = 61 } = {}) => { const T0 = prof([0, 2.4, 3, 3.4, 3.8, 4, 4, 4]), T = (a, v, p) => T0(v) + (tie && p ? .006 * Math.exp(-((len(sub(p, tie)) / .045) ** 2)) : 0);
  const C = cap(M, K, { ln, crown, top: part ? [0, 7, 30, 60, 90, 120, 150, 173, 180] : undefined, T, edge: a => .0025 * ss(60, 30, a), tone: (a, v) => v < 0 ? escuro : part && v >= 4 && (a < 7 || a > 173) ? sombra : base });
  if (comb) thatch(M, C, (a, v) => T(a, v), [[3.5, 3, part ? 14 : 6, 46, 50, 24, 1], [4.3, 5, part ? 14 : 8, 110, 54, 25, 1], [5.2, 4, 16, 150, 46, 25, 1], [2.6, 4, 70, 165, 40, 24, 1, 0, 2.5]], { flow: tie ? (a, v, p) => sub(tie, p) : combed(.1, .4), mess: 5, seed, h: 3, jv: .1, tone: (id, j, k, sd, seg) => k === seg - 1 && id % 3 === 0 ? claro : base }); return C; };
/** elástico em volta de um ponto do meio da cabeça (só a metade; o espelho completa) */
const band = (M, S, E, r = .042, fk = fica) => tube(M, [[0, S[1], S[2]], [0, E[1], E[2]]], () => [r, r], { n: 6, half: 1, tone: () => elastico | fk, cap0: 0, cap1: 0 });
/** trança grossa pelo meio das costas (só a metade): gomos largos e apertados alternados, um claro e um de base; balança. pts = caminho (x = 0) */
const midBraid = (M, pts, links, w, h, x = fica) => { const P = along(pts.map(p => [0, p[1], p[2]]), links * 2), N = links * 2; return tube(M, P, i => { const k = i === N ? .3 : (i % 2 ? 1 : .6) * mix(1, .72, i / N); return [w * k, h * k]; }, { n: 6, half: 1, tw: i => twY(P[i][1]), cap0: 0, cap1: 1, tone: (i, k) => (i >= N - 3 ? ponta : 0) | (k < 0 ? base : k === 2 ? escuro : Math.floor(i / 2) % 2 ? base : claro) | x }); };
/** tranças rentes à cabeça (nagô): gomos baixos da testa à nuca, afunilando atrás. bs = quanto cada uma abre para o lado no alto (graus) · devolve o ponto onde cada uma acaba, na nuca */
const cornrows = (M, ln, bs, { w = .019, h = .0085, n = 2, conv = .45, t0 = 6, t1 = 216, per = .017, x = 0, tip = 2 } = {}) => { const Y = HLY(ln), f0 = M.tris, v0 = M.P.length, ends = bs.map(b => { const pts = []; for (let t = t0; t <= t1; t += 3) { const p = skin(t, b * mix(1, conv, ss(95, 185, t))); if (p[1] > Y[0](angOf(p)) + .002) pts.push(p); }
    const links = Math.max(3, Math.round(along(pts, 1).length && pts.reduce((L, p, i) => i ? L + len(sub(p, pts[i - 1])) : 0, 0) / per)), st = beads(pts, links, w, h, p => { const nn = K.nrm(p), lv = lvOf(Y, p); return { p: add(p, nn, .0025), up: nn, sk: add(p, nn, LIFT), lv }; }, { pinch: .62 }); rope(M, st, { n, flat: 1, cap0: 1, cap1: 1, tone: BTONE(links, x, tip) }); return pts[pts.length - 1]; }); M.clampX(v0, f0); return ends; };
// trança nagô: sete tranças rentes da testa à nuca, com o couro raspado aparecendo entre elas (não tem casca: é a camada da pele e as tranças)
cut('nago', M => { cornrows(M, 'n', [0, 20, 40, 61]); }, { ln: 'n', lat: .5 });
// nagô com coque: as tranças rentes se juntam num coque na nuca
cut('nagoCoque', M => { cornrows(M, 'n', [0, 20, 40, 61], { t1: 196, conv: .3, tip: 0 }); const c = add(skin(197), dir(197), .004), v0 = M.P.length, f0 = M.tris; knot(M, c, dir(192), .036, .044, { n: 6, tone: (r, j) => (r === 2 ? ponta : 0) | ((j + r) % 2 ? base : claro) | fica }); M.clampX(v0, f0); }, { ln: 'n', lat: .5 });
// tranças boxeadoras: risca no meio e duas tranças grossas embutidas, da testa pelos lados do alto até a nuca, que descem soltas pelas costas e balançam
cut('box', M => { pulled(M, null, { part: 1, comb: 0 }); const [e] = cornrows(M, 'n', [34], { w: .031, h: .015, n: 3, conv: .42, t1: 204, per: .024, tip: 0 }), pts = fall(add(e, K.nrm(e), .012), [.1, -1, -.5], .20, { n: 8, g: 1.6, m: .014, yEnd: 1.452 }), st = beads(pts, 7, .028, .024, p => ({ tw: twY(p[1]), up: [p[0], 0, p[2] + .004] }), { taper: .7 });
  rope(M, st, { n: 4, rot: PI / 4, cap0: 1, cap1: 1, tone: BTONE(7, fica) }); }, { ln: 'n', tail: 1 });
// trança longa: cabelo puxado rente, elástico na nuca e uma trança grossa até o meio das costas, que balança
cut('tranca', M => { const tie = skin(198), n = dir(190); pulled(M, tie); const S = add(tie, n, .004), E = add(tie, n, .016); band(M, S, E, .040);
  midBraid(M, fall(E, [0, -.5, -1], fem ? .30 : .24, { n: 10, g: 1.1, m: .016 }), fem ? 9 : 7, .046, .036); }, { tail: 1 });
/** cordas que nascem no alto, deitam sobre a cabeça e caem com o peso (dreads, tranças soltas), sem entrar no pescoço, no trapézio nem nas costas. rows = [[fileira, quantas, ângulo de, até], ...]
 *  w = grossura · segs = pedaços · yS = onde acabam as dos lados (acima do ombro: seguem só a cabeça) · yB = onde acabam as de trás (balançam) · stripe = 1 alterna o tom a cada pedaço (elo de trança) */
function strands(M, C, rows, { w = .017, n = 4, segs = 7, seed = 5, off = .008, yS = 1.535, yB = 1.455, stripe = 0, taper = .8, jy = .02 } = {}) { const rn = rnd(seed + fem); let id = 0;
  for (const [v, q, a0, a1] of rows) for (let i = 0; i < q; i++, id++) { const a = q > 1 ? a0 + (a1 - a0) * (i + (rn() - .5) * .3) / (q - 1) : (a0 + a1) / 2, s = C.at(a, v), lift = off + Math.max(0, v - 4) * .0035, pts = [add(s.p, K.out(s.p), .003)]; let q0 = s.p, k = 0;
    // deita sobre a cabeça: para o lado e para baixo; na frente vai primeiro para trás, para não cair no rosto
    while (q0[1] > 1.665 && k++ < 14) { const nn = K.nrm(q0), af = angOf(q0), g = [1.1 * ss(120, 60, af), -1, -1.3 * ss(64, 44, af) - .25 * ss(100, 140, af)], tg = nor(add(g, nn, -dot(g, nn))); q0 = K.near(add(q0, tg, .022)); pts.push(add(q0, K.nrm(q0), lift)); }
    const ae = angOf(q0), back = ss(104, 132, ae), yE = mix(yS, yB, back) + (rn() - .5) * 2 * jy, last = pts[pts.length - 1], dn = fall(last, [last[0] * .4, -1, (last[2] + .004) * .4], Math.max(.02, last[1] - yE) * 1.08, { n: 5, g: 2.2, m: .013, yEnd: yE }); pts.push(...dn.slice(1));
    const P = along(pts, segs), me = id, st = P.map((p, j) => ({ p, w: w * mix(1, taper, j / segs) * (stripe && j % 2 ? .82 : 1), up: [p[0], 0, p[2] + .004], tw: twY(p[1]) * back })); rope(M, st, { n, rot: PI / n, tone: (j, sd) => (j >= segs - 2 ? ponta : 0) | (P[j + 1][1] < 1.69 ? fica : 0) | (sd === 2 && n > 3 ? escuro : stripe ? ((j + me) % 2 ? base : claro) : sd === 0 || sd < 0 ? (me % 3 ? base : claro) : base) }); } M.clampX(); }
// dreads: dreads grossos que nascem em fileiras no alto e caem com peso até o ombro; os de trás são mais compridos e balançam. Não tem casca: a raiz é a camada da pele (cabelo rente)
cut('dreads', M => { strands(M, { at: skinAt(K, lines(fem, 'n'), 30) }, [[6.5, 2, 40, 140], [5.6, 3, 20, 160], [4.7, 4, 14, 168], [3.9, 4, 30, 172]], { w: .020, segs: 6, seed: 93 }); }, { ln: 'n', lat: 1 });
// box braids: tranças finas e soltas, das raízes no alto até o meio das costas; as de trás balançam, as dos lados acabam acima do ombro
cut('trancasSoltas', M => { strands(M, { at: skinAt(K, lines(fem, 'n'), 30) }, [[6.5, 2, 40, 140], [5.6, 3, 20, 160], [4.7, 5, 12, 170], [3.9, 5, 24, 174]], { w: .013, n: 3, segs: 7, seed: 97, stripe: 1, yB: 1.43, yS: 1.53, taper: .9 }); }, { ln: 'n', lat: 1 });
/** nó no meio da cabeça (só a metade; o espelho completa) */
const midKnot = (M, c, up, r, h, o) => { const v0 = M.P.length, f0 = M.tris; knot(M, [0, c[1], c[2]], [0, up[1], up[2]], r, h, o); M.clampX(v0, f0); }, KT = (fk = fica) => (r, j) => (r === 2 ? ponta : 0) | ((j + r) % 2 ? base : claro) | fk; // fk = 0: nó no alto da cabeça, que some debaixo de boné e gorro (senão atravessa o chapéu)
// coque: cabelo puxado rente e um coque alto atrás do topo, com elástico
cut('coque', M => { const tie = skin(128), n = dir(124); pulled(M, tie, { crown: 40 }); band(M, add(tie, n, .003), add(tie, n, .012), .044, 0); midKnot(M, add(tie, n, .010), n, .041, .050, { tone: KT(0) }); });
// coque baixo: o mesmo, com o coque na nuca
cut('coqueB', M => { const tie = skin(193), n = dir(186); pulled(M, tie); band(M, add(tie, n, .003), add(tie, n, .012), .044); midKnot(M, add(tie, n, .010), n, .040, .048, { tone: KT() }); });
// coque samurai: laterais e nuca na máquina (degradê alto) e o cabelo do alto puxado para um coque pequeno atrás do topo
cut('coqueSamurai', M => { const tie = skin(122), n = dir(118), T = (a, v, p) => v < 3 ? 0 : .0045 + (p ? .006 * Math.exp(-((len(sub(p, tie)) / .04) ** 2)) : 0), C = cap(M, K, { ln: 'q', v0: 3, crown: 34, T, edge: () => .0045, tone: (a, v) => v < 0 ? escuro : base });
  thatch(M, C, (a, v) => T(a, v), [[3.4, 3, 6, 46, 50, 24, 1], [3.9, 6, 10, 170, 44, 25, 1], [4.8, 5, 12, 165, 40, 25, 1]], { flow: (a, v, p) => sub(tie, p), mess: 5, seed: 63, h: 3, jv: .1 }); band(M, add(tie, n, .003), add(tie, n, .010), .030, 0); midKnot(M, add(tie, n, .008), n, .027, .034, { tone: KT(0) }); }, { ln: 'q', lat: .8 });
// coques duplos: risca no meio e dois coques no alto, um de cada lado
cut('coqueDuplo', M => { pulled(M, null, { part: 1, comb: 0 }); const c = skin(112, 36), n = dir(108, 40); rope(M, [{ p: add(c, n, .001), w: .034 }, { p: add(c, n, .010), w: .034 }], { n: 6, cap1: 0, tone: () => elastico }); knot(M, add(c, n, .008), n, .033, .042, { tone: KT(0) }); });
// afro puff: crespo puxado rente e um pompom grande e facetado atrás do topo
cut('puff', M => { const tie = skin(126), n = dir(122); pulled(M, tie, { crown: 40, ln: 'r' }); band(M, add(tie, n, .003), add(tie, n, .012), .050, 0); midKnot(M, add(tie, n, -.002), n, .066, .080, { n: 8, bump: .2, tone: (r, j) => (hsh(j, r, 5) < .3 ? claro | ponta : hsh(j, r, 5) > .82 ? escuro : base) }); }, { ln: 'r' });
// rabo alto: preso no alto da cabeça (aparece de frente), cheio, caindo até a nuca; balança
cut('raboAlto', M => { const tie = skin(116), n = dir(112); pulled(M, tie, { crown: 44 }); const S = add(tie, n, .004), E = add(tie, n, .018); band(M, S, E, .044, 0);
  const L = [[0, 0, .036, .034], [.012, .022, .058, .050], [.000, .048, .076, .058], [-.040, .064, .084, .062], [-.094, .068, .076, .056], [-.146, .064, .058, .044], [-.186, .060, .030, .024]]; tail(M, E, L, (i, k) => (i >= L.length - 3 ? ponta : 0) | (k < 0 ? escuro : k === 0 ? (i % 2 ? base : claro) : k === 1 ? base : escuro) | (i >= 3 ? fica : 0)); }, { tail: 1 }); // debaixo do boné só aparece a parte que cai
// rabo trançado: preso atrás do topo e trançado até o meio das costas; balança
cut('raboTranca', M => { const tie = skin(138), n = dir(140); pulled(M, tie, { crown: 44 }); const S = add(tie, n, .004), E = add(tie, n, .016); band(M, S, E, .042); midBraid(M, fall(E, [0, .15, -1], fem ? .34 : .28, { n: 12, g: .55, m: .016 }), fem ? 10 : 8, .044, .036); }, { tail: 1 });
// maria-chiquinha: risca no meio e dois rabos atrás das orelhas; os dois balançam juntos
cut('maria', M => { pulled(M, null, { part: 1, comb: 0 }); const c = skin(168, 58), n = nor(add(dir(168, 62), [0, -.15, -.2])), pts = fall(add(c, n, .012), add(n, [0, -.9, 0]), .17, { n: 7, g: 1.6, m: .016, yEnd: 1.50 }), ws = [.6, .95, 1, .95, .85, .7, .5, .3];
  rope(M, [{ p: add(c, n, .001), w: .036 }, { p: add(c, n, .013), w: .036 }], { n: 6, cap1: 0, tone: () => elastico | fica }); const P = along(pts, 7);
  rope(M, P.map((p, i) => ({ p, w: .052 * ws[i], h: .050 * ws[i], up: [p[0], 0, p[2] + .004], tw: twY(p[1]) })), { n: 5, tone: (i, k) => (i >= 5 ? ponta : 0) | (k === 0 || k === 1 ? (i % 2 ? base : claro) : k === 3 ? escuro : base) | fica }); }, { tail: 1 });
/** cabelo comprido solto: casca com risca no meio e uma cortina que desce em mechas (colunas altas e baixas alternadas). cols = ângulos da cortina · yE(a) = onde acaba · off = distância da pele por fileira (mm) · wave(j, k) = onda (mm) · sway = 1 balança atrás
 *  Acima de 1,62 m a cortina segue a cabeça; dali para baixo cai reta e é afastada do corpo (clear) */
const long = (name, { cols, yE, off = [11, 17, 20, 20, 19, 17, 11], us = [0, .14, .3, .48, .66, .84, 1], wave = () => 0, sway = 0, P = [0, 6, 9, 11, 13, 14, 14, 13], fringe = 0, top = 60, meta = {}, yIn = 1.70, rib = 4.5, tones } = {}) => cut(name, M => { const T0 = prof(P), T = (a, v) => T0(v) - (v >= 4 ? .003 * ss(10, 0, a) : 0);
  const C = cap(M, K, { ln: fringe ? 'r' : 'n', crown: 22, top: [0, 7, 30, 60, 90, 120, 150, 180], T, edge: a => .008 * ss(64, 36, a), tone: (a, v) => v < 0 ? escuro : v >= 4 && a < 7 ? sombra : v >= 3 ? escuro : base });
  thatch(M, C, T, [[4.2, 5, 12, 170, top, 32, 2], [5.1, 5, 14, 166, top, 32, 2.5], [6.0, 4, 18, 160, top * .9, 32, 2.5], [6.7, 2, 40, 140, top * .7, 30, 2]], { flow: (a, v, p) => [Math.sign(p[0]) || 1, -.55, -.25 * ss(60, 150, a) + .1], mess: 7, seed: 65, seg: 3, h: 4 });
  veil(M, cols, (a, j) => { const e = yE(a) + (j % 2 ? .010 : 0), col = []; let low = null; us.forEach((u, k) => { const y = mix(1.752, e, u), o = (off[k] + (j % 2 ? rib : 0) * (k && k < us.length - 1 ? 1 : .3) + wave(j, k)) / 1000; if (y >= 1.62 || !low) { low = add(K.hor(a, Math.max(y, 1.62)), outH(a), o); low[1] = y; col.push(low.slice()); } else { const q = add(K.hor(a, 1.62), outH(a), o); col.push(clear([q[0], y, q[2] - (1.62 - y) * .12 * ss(90, 150, Math.abs(a))], .012)); } }); return col; },
    { yIn, tw: (p, a) => sway ? twY(p[1]) * ss(80, 125, Math.abs(a)) : 0, tone: tones || ((j, k) => (k >= us.length - 3 ? ponta : 0) | (k >= 1 ? fica : 0) | (j % 3 === 1 ? claro : base)) });
  if (fringe) { skirt(M, K, [0, 11, 22, 33, 44], (a, j) => [[1.753, .010], [1.739, .0125], [1.727, .0105], [1.717 + .008 * ss(22, 44, a), .007]], { tone: (j, k) => k === -1 ? sombra : escuro, ends: [0, 1] }); thatch(M, C, T, [[4.1, 5, 3, 47, 48, 30, 1.5]], { flow: (a, v, p) => [p[0] * 2, -1, .6], mess: 4, seed: 8, jl: .1, seg: 3, id0: 31, t1: () => .0105 }); } }, { ln: fringe ? 'r' : 'n', ...meta });
const BOB = [50, 64, 80, 96, 112, 128, 144, 160, 172, 180], bobY = a => mix(1.612, 1.598, ss(60, 150, a)), bobOff = [11, 17, 21, 22, 20, 14, 5], bobU = [0, .2, .42, .64, .84, .96, 1];
// chanel: liso até o queixo com as pontas viradas para dentro e risca no meio
long('chanel', { cols: BOB, yE: bobY, off: bobOff, us: bobU, yIn: 1.76 });
// chanel com franja: o mesmo com franja reta até a sobrancelha
long('chanelFranja', { cols: BOB, yE: bobY, off: bobOff, us: bobU, yIn: 1.76, fringe: 1 });
// ondulado: médio até a base do pescoço, em ondas grandes (as colunas fazem S, desencontradas)
long('ondulado', { cols: [54, 68, 84, 100, 116, 132, 148, 164, 180], yE: a => mix(1.585, 1.545, ss(70, 140, a)), off: [11, 18, 22, 23, 22, 20, 12], wave: (j, k) => 7 * Math.sin(k * 1.9 + j * 2.1), rib: 3, yIn: 1.76, top: 50 });
// comprido: liso solto por trás dos ombros até as escápulas; atrás balança, dos lados acaba antes do ombro
long('longo', { cols: [62, 76, 90, 104, 118, 132, 146, 160, 172, 180], yE: a => mix(1.555, 1.43, ss(84, 128, a)), sway: 1, yIn: 1.76 });
// cacheado comprido: cachos soltos até os ombros, abrindo para baixo em blocos grandes de três tons
long('cachosSoltos', { cols: [52, 68, 86, 104, 122, 140, 158, 172, 180], yE: a => mix(1.56, 1.525, ss(70, 130, a)), off: [12, 22, 30, 37, 42, 42, 26], wave: (j, k) => (j + k) % 2 ? 9 : -5, rib: 0, sway: 1, yIn: 1.76, P: [0, 8, 12, 15, 17, 18, 18, 17], top: 0,
  tones: (j, k) => (k >= 4 ? ponta : 0) | (k >= 1 ? fica : 0) | [base, claro, base, base, base, claro][(j * 2 + k * 3) % 6] }); // sem tom escuro: em xadrez, no loiro, vira losango de arlequim
O.save(out);
