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
/** tom de costume das mechas: corpo em base (uma em cada sete inteira clara), ponta clara numa de cada quatro; três de cada quatro pontas pegam a segunda cor. Claro demais vira confete */
const LTONE = (id, j, k, sd, seg) => k === seg - 1 ? (id % 4 === 0 ? claro | ponta : id % 2 ? base | ponta : base) : id % 7 === 3 ? claro : base;
/** telhado de mechas sobre a casca: é o que tira a cara de capacete. C = o que cap() devolveu · T(a, v) = grossura da casca (a mecha nasce nessa altura)
 *  rows = [[fileira v, quantas, ângulo de, até, comprimento mm, largura mm, levanta mm, giro em graus, quilha mm], ...]: cada linha é uma fileira de mechas; as de cima cobrem a raiz das de baixo
 *  o.free = 1: mechas soltas no ar, retas na direção de flow (franja que avança, espeto) · o.id0 = número da primeira mecha (para o tom continuar de outra chamada)
 *  o.flow(a, v, p) = para onde o cabelo vai (radial) · o.mess = bagunça em graus · o.jl = quanto o comprimento varia · o.seg = pedaços · o.bend = curva · o.tone(id, fileira, pedaço, lado, seg) · o.t1(a, v, t) = altura da ponta · o.tw = balanço
 *  Mecha que nasce abaixo de uma linha do degradê some com ele */
function thatch(M, C, T, rows, { flow = radial(), mess = 12, h = 4, seed = 7, seg = 2, sink = 3, bend = 0, jl = .18, tone = LTONE, tw, t1, back = 0, free = 0, id0 = 0 } = {}) {
  const rn = rnd(seed); let id = id0;
  rows.forEach(([v, n, a0, a1, len, w, lift = 5, yaw = 0, hh = h], j) => { for (let i = 0; i < n; i++, id++) {
    const a = n > 1 ? a0 + (a1 - a0) * i / (n - 1) + (i && i < n - 1 ? (rn() - .5) * (a1 - a0) / (n - 1) * .45 : 0) : (a0 + a1) / 2, s = C.at(a, v), nn = K.nrm(s.p), b = (yaw + (rn() - .5) * 2 * mess) * RAD, L = len * (1 + (rn() - .5) * 2 * jl) / 1000, bd = bend * (rn() - .5) * 2, tt = Math.max(LIFT, T(a, v)), me = id;
    let d = flow(a, v, s.p); if (!free) d = nor(add(d, nn, -dot(d, nn))); d = add([d[0] * Math.cos(b), d[1] * Math.cos(b), d[2] * Math.cos(b)], cross(nn, d), Math.sin(b));
    const mk = () => lock(M, K, s.p, d, { len: L, w: w / 1000, t0: tt, t1: t1 ? t1(a, v, tt) : tt * .8, lift: lift / 1000, h: hh / 1000, seg, bend: bd, sink: sink / 1000, tone: (k, sd) => tone(me, j, k, sd, seg), tw, back, free });
    const lv = s.lv || (s.p[1] < 1.70 && Math.abs(a) > 100 ? 4 : 0); /* na nuca a mecha fica presa à pele (4 = presa, nunca some): o pescoço não cresce junto com a cabeça */ lv ? M.held(lv, add(s.p, K.out(s.p), LIFT), mk) : mk(); } });
}

// Segunda cor (mechas ou pontas, look.hairC2): entra nas faces marcadas com "ponta". Todo corte marca alguma (franja, pontas da crista, parte dos cachos, ponta do rabo), senão a opção do criador não faz nada
// raspado e careca não têm peça: o raspado é só a camada colada na pele (scalpLayer em js/gfx/hair.js) e o careca é a pele
// ---------- curtos ----------
/** alto picotado: colunas alternadas sobem e descem (facetas grandes em leque a partir do redemoinho) */
const chop = (a, mm) => (Math.round(a / 30) % 2 ? mm : -mm) / 1000, slice = a => Math.floor(a / 30) % 2, CW = v => v < 6 ? 1 : v < 7 ? .4 : 0 /* o picote some perto do redemoinho, senão vira estrela */, FLAT = 234 * RAD;
// curto: lateral baixa que engrossa para cima, alto com volume em gomos e uma franja curta em parede na testa
cut('curto', M => { const T = prof([0, 3, 4.5, 6.5, 10, 12, 11, 9.5]); cap(M, K, { crown: 26, T: (a, v) => T(v) + (v >= 4 ? .003 * ss(70, 20, a) + chop(a, 2.2) * CW(v) : 0), edge: a => .005 * ss(54, 30, a) * (a > 12 && a < 30 ? .55 : 1), tone: (a, v) => v < 0 ? escuro : v === 4 && a < 80 ? (slice(a) ? claro | ponta : base) : base }); });
// mid fade (foto do dono): alto curto para médio MUITO texturizado, em tufos picados para a frente e um pouco para cima, franja curta de ponta irregular; o alto escuro faz um degrau por cima do degradê (linha de peso).
// Já vem com o degradê médio na pele, com as linhas da família m (pele até um dedo acima da orelha, passagem em degraus até a têmpora)
cut('midfade', M => { const T0 = prof([0, 2.5, 5, 10, 20, 27, 27, 24]), T = (a, v) => T0(v) + (v >= 4 ? .004 * ss(90, 20, a) : 0), C = cap(M, K, { ln: 'q:m', crown: 36, T, edge: a => .010 * ss(50, 30, a), tone: (a, v) => v < 0 || v >= 3 ? escuro : base });
  thatch(M, C, T, [[3.0, 6, 62, 172, 26, 28, 2], [3.55, 4, 5, 42, 52, 30, 18], [4.0, 8, 8, 172, 44, 32, 8], [4.9, 7, 6, 170, 48, 34, 12], [5.8, 5, 10, 165, 48, 34, 12], [6.6, 3, 20, 150, 40, 32, 9]], { flow: radial(36, [0, .4, .45]), mess: 18, seed: 11, jl: .25 }); }, { ln: 'q:m' });
// americano (foto do dono): o "taper". Alto médio para comprido em camadas que se sobrepõem como telhas, jogado para a frente e um pouco para o lado, com volume; a massa desce cheia e redonda até o terço de cima da orelha.
// Pele só na costeleta, numa faixa fina em volta da orelha e no pé da nuca (família t). Corte assimétrico (a franja vai para um lado)
cut('americano', M => { const T0 = prof([0, 3, 6, 11, 23, 27, 27, 24]), T = (a, v) => T0(v) + (v > 3 && v < 5 ? .003 : 0), C = cap(M, K, { both: 1, ln: 'n:t', mid: 2, crown: 38, T, edge: a => .010 * ss(60, 30, Math.abs(a)), tone: (a, v) => v < 0 || v >= 3 ? escuro : base });
  thatch(M, C, T, [[3.62, 13, -172, 172, 26, 38, 1.5], [3.6, 5, -36, 44, 56, 36, 5], [4.1, 12, -170, 170, 56, 46, 2.5], [5.0, 10, -168, 168, 64, 48, 3], [5.9, 7, -160, 160, 62, 48, 3], [6.7, 4, -140, 140, 50, 44, 3]], { flow: radial(38, [.45, 0, .2]), mess: 7, seed: 23, seg: 3 }); }, { sym: 0, ln: 'n:t' });
/** para fora na horizontal, no ângulo a em volta da cabeça */
const outH = a => [Math.sin(a * RAD), 0, Math.cos(a * RAD)];
// militar: máquina 3 em cima e 1 dos lados, linha feita na máquina, tampo chato sem franja. Já vem com degradê baixo
cut('militar', M => { const T = prof([0, 1.5, 2, 3, 5, 5.5, 5.5, 5]); cap(M, K, { ln: 'q', crown: 26, T: (a, v) => T(v), tone: (a, v) => v === 4 && a < 80 ? claro | ponta : base }); }, { ln: 'q' });
// topete: a frente sobe 3 a 4 cm em rampa e desce para trás até o redemoinho; lateral curta. Facetas compridas da testa para trás
cut('topete', M => { const T = prof([0, 3, 4.5, 6.5, 11, 13, 12, 10, 9]), q = a => ss(66, 14, a), F = [.022, .020, .011, .004, 0];
  cap(M, K, { crown: 30, top: [0, 22, 44, 66, 90, 120, 150, 180], rings: [.36, .68, .88], T: (a, v) => T(v) + (v >= 4 ? q(a) * F[v - 4] : 0), D: (a, v) => [0, v === 0 || v === 4 ? .006 * q(a) : 0, 0], edge: a => .004 + .020 * q(a), tone: (a, v) => v < 0 ? (a < 12 ? claro | ponta : base) : v >= 4 && a < 66 ? (Math.floor(a / 22) % 2 ? base : claro | ponta) : base }); });
// penteado para trás: médio, sem franja, entradas leves; colunas compridas da testa à nuca com mechas claras contínuas (marca do pente)
cut('tras', M => { const T = prof([0, 4, 6, 8, 12, 13.5, 13, 12, 11]); cap(M, K, { ln: 'e', crown: 44, top: [0, 15, 30, 45, 60, 90, 120, 150, 180], rings: [.3, .58, .82], T: (a, v) => T(v) + (v >= 4 && v < 7 ? .004 * ss(60, 0, a) : 0), edge: a => .010 * ss(54, 24, a), tone: (a, v) => v < 0 ? base : v >= 4 && a < 60 && Math.floor(a / 15) % 2 ? claro | ponta : base }); }, { ln: 'e' });
// repartido de lado: risca de verdade (vale estreito a 38° do meio), o lado maior sobe em onda e cai para o outro lado; o menor é rente. Corte assimétrico
cut('lado', M => { const T = prof([0, 3.5, 5, 7, 10, 11, 11, 10, 9]), w = pl([[-180, 0], [-68, 0], [-52, 0], [-38, -6], [-19, 11], [0, 9], [19, 7], [38, 5], [52, 3], [68, 1], [180, 0]]); // quanto o alto sobe em cada coluna (mm)
  cap(M, K, { both: 1, crown: 30, top: [0, 19, 38, 52, 68, 90, 120, 150, 180], rings: [.36, .68, .88], T: (a, v) => T(v) + (v >= 4 && v < 8 ? w(a) / 1000 * [1, 1, .8, .45][v - 4] : 0), edge: a => Math.max(.0015, .004 * ss(64, 44, Math.abs(a)) + w(a) / 1000 * .8), tone: (a, v) => v < 0 ? (a > -38 && a < -10 ? claro | ponta : base) : v >= 4 && v < 8 ? (a < -38 && a > -52 ? sombra : a > -38 && a < -19 ? claro | ponta : a > 0 && a < 19 ? claro : base) : base }); }, { sym: 0 });
// franja: lisa, caindo até a sobrancelha em gomos, colada na testa; o resto médio
cut('franja', M => { const T = prof([0, 4, 6, 8, 12, 14, 13.5, 12]); cap(M, K, { ln: 'r', crown: 20, T: (a, v) => T(v), edge: a => .012 * ss(60, 36, a), tone: (a, v) => v < 0 ? escuro : v >= 4 && a < 90 && slice(a) ? claro : base });
  skirt(M, K, [0, 11, 22, 33, 44], (a, j) => [[1.753, .010], [1.739, .0135], [1.725, .0115], [1.711 + .010 * ss(22, 44, a) + (j % 2 ? .004 : 0), .007]], { tone: (j, k) => k === -1 ? sombra : k === -2 ? escuro : j % 2 ? base : claro | ponta, ends: [0, 1] }); }, { ln: 'r' });
// espetado: uma dúzia de espetos grandes nascendo de uma casca curta, inclinados para a frente e para cima
cut('espetado', M => { const T = prof([0, 3, 4.5, 6, 9, 10, 10, 9]), C = cap(M, K, { crown: 20, T: (a, v) => T(v), edge: a => .006 * ss(54, 30, a), tone: (a, v) => v < 0 ? escuro : base }), v0 = M.P.length, f0 = M.tris;
  [[0, 3.3, 30, 16], [34, 3.5, 28, 15], [66, 3.9, 22, 14], [17, 4.8, 34, 17], [52, 4.9, 30, 16], [92, 4.6, 24, 15], [0, 5.9, 34, 17], [40, 6.1, 32, 16], [82, 6, 28, 15], [128, 5.2, 24, 15], [150, 6.2, 26, 15], [176, 5.2, 24, 15]].forEach(([a, v, h, r], j) => { const s = C.at(a, v), up = K.out(s.p), c = add(s.p, up, T(v) - .003), d = nor(add(up, [0, .25, .5])); spike(M, c, add(c, d, h / 1000), r / 1000, 4, k => (k % 2 ? base : claro) | ponta, j); }); M.clampX(v0, f0); });
// undercut: tampo comprido jogado para trás, solto sobre a lateral raspada (a casca começa na linha do degradê alto, com parede: o degrau aparece)
cut('undercut', M => { const q = a => ss(70, 10, a), T = (a, v) => (v < 4 ? 0 : [mix(12, 24, q(a)), mix(13, 27, q(a)), mix(13, 23, q(a)), mix(12, 17, q(a)), 12][v - 4]) / 1000;
  cap(M, K, { v0: 3, crown: 44, top: [0, 20, 40, 60, 90, 120, 150, 180], rings: [.34, .64, .86], T, edge: a => .008 + .008 * q(a), tone: (a, v) => v < 0 ? (a < 50 ? base : escuro) : v >= 4 && a < 80 && Math.floor(a / 20) % 2 ? claro | ponta : base }); }, { lat: .5 });
// calvo (era "só nas laterais"): alto careca; cabelo só em ferradura dos lados e atrás
cut('lateral', M => { const T = prof([0, 3, 4.5, 5, 0]), f = a => ss(50, 70, a); cap(M, K, { T: (a, v) => v >= 3 ? 0 : T(v) * f(a), tone: (a, v) => v >= 3 || a < 50 ? null : base }); });
// moicano baixo: lateral curta (não raspada) que sobe para uma crista baixa e larga, mais alta na frente, em gomos
cut('faux', M => { const T = prof([0, 3, 4.5, 6, 8, 9, 9, 9, 8]), cf = a => ss(50, 6, a), cb = a => ss(140, 176, a);
  cap(M, K, { crown: 34, top: [0, 16, 36, 60, 90, 120, 150, 164, 180], rings: [.3, .56, .8], T: (a, v) => T(v) + (v >= 4 ? cf(a) * [.017, .021, .014, .018, .011][v - 4] + cb(a) * [.004, .009, .014, .012, .011][v - 4] : 0), edge: a => .005 * ss(54, 30, a) + .011 * cf(a), tone: (a, v) => v < 0 ? (a < 14 ? base : escuro) : v >= 4 && (a < 16 || a > 164) ? ((v | 0) % 2 ? claro | ponta : base) : base }); });
/** tampo reto como mesa (flat top, high top): paredes em pé a partir de onde a cabeça arredonda e um plano em cima. hh = altura do plano acima do topo do crânio · ch = chanfro da quina · tilt = quanto o plano sobe para a frente */
const box = (name, hh, { ch = 0, tilt = 0, flare = 1.03 } = {}, meta = {}) => cut(name, M => { const T = prof([0, 2.5, 4, 6, 8]), Y = K.top[1] + hh, R4 = a => add(K.hor(a, RIDGE), outH(a), .008), yAt = z => Y + tilt * (z + .004), rr = ch ? [flare, flare * .88, .5] : [flare, .55];
  cap(M, K, { ln: 'q', top: [0, 30, 60, 90, 120, 150, 180], rings: ch ? [.3, .6, .85] : [.5, .85], T: (a, v) => v < 4 ? T(v) : .008, P: (a, v, p) => { if (v < 4) return p; const q = R4(a); if (v === 4) return q; if (v >= 5 + rr.length) return [0, yAt(-.004), -.004]; const r = rr[v - 5], x = q[0] * r, z = (q[2] + .004) * r - .004; return [x, yAt(z) - (ch && v === 5 ? ch : 0), z]; },
    tone: (a, v) => v < 4 ? base : v === 4 ? (Math.round(a / 30) % 2 ? base : claro) : base | ponta }); }, { ln: 'q', ...meta });
box('flat', .014);
// joãozinho: curto feminino com franja comprida varrida para um lado, nuca rente e costeleta fina. Corte assimétrico
cut('pixie', M => { const T = prof([0, 3, 4.5, 6.5, 11, 13, 12, 10, 9]), w = pl([[-180, 0], [-70, 0], [-40, 2], [-20, 5], [0, 7], [20, 8], [38, 3], [52, 0], [180, 0]]);
  cap(M, K, { both: 1, ln: 'r', crown: 30, top: [0, 20, 38, 52, 68, 90, 120, 150, 180], rings: [.36, .68, .88], T: (a, v) => T(v) + (v >= 4 && v < 8 ? w(a) / 1000 * [1, 1, .7, .4][v - 4] : 0), edge: a => .003 + w(a) / 1000, tone: (a, v) => v < 0 ? escuro : v >= 4 && v < 8 && a > -40 && a < 38 && Math.floor((a + 40) / 20) % 2 ? claro : base });
  // franja varrida: nasce do lado da risca e cai na diagonal até a têmpora do outro lado
  skirt(M, K, [40, 26, 12, -2, -16, -30, -44, -56], (a, j) => { const u = j / 7, yb = mix(1.737, 1.706, ss(0, .8, u)) + (j % 2 ? .004 : 0); return [[1.754, .010], [1.741, .0135 + .003 * u, -3], [mix(1.741, yb, .55), .012, -7], [yb, .007, -11]]; }, { tone: (j, k) => k === -1 ? sombra : k === -2 ? escuro : j % 2 ? base : claro | ponta }); }, { sym: 0, ln: 'r' });
// ---------- moicanos ----------
// moicano (foto do dono): o de hoje. Faixa LARGA de cabelo comprido da testa, pelo alto, até a nuca: cobre o alto inteiro, tem um palmo de largura atrás e chega à linha do pescoço. Mechas grossas, separadas e bagunçadas, subindo e indo para a frente; atrás caem para trás e para baixo.
// Dos lados a cabeça é raspada (camada da pele) com o degradê em meia-lua em volta da orelha (família b); o meio da nuca não é raspado
cut('moicano', M => { const ff = a => ss(60, 44, a), sb = (a, y) => { const ab = 128 + (1.756 - y) / .136 * 30; return ss(ab - 6, ab + 10, a); }, tb = y => mix(9, 30, ss(1.625, 1.74, y)) / 1000; // a faixa de trás afina na diagonal (larga em cima, estreita na linha do pescoço) e fica mais fina embaixo
  const T = (a, v, p) => v >= 4 ? [22, 32, 36, 34][Math.min(3, Math.round(v) - 4)] / 1000 : Math.max(sb(a, p ? p[1] : 1.70), ff(a)) * (a < 90 ? mix(.005, .026, clamp(v / 4)) : tb(p ? p[1] : 1.70)), C = cap(M, K, { ln: 'n:b', mid: 3, crown: 30, T, edge: a => .014 * ss(56, 36, a), tone: (a, v) => v >= 0 && v < 3.7 && a > 55 && a < 138 ? null : v < 4 && a > 138 ? base : escuro }), Tt = (a, v) => T(a, v, C.at(a, v).p);
  const F = forward(.45, .12, 112), side = (a, v, p) => v < 4.4 ? (a < 96 ? [0, -.3, 1] : [0, -.9, -.5]) : F(a, v, p); // a borda do alto, por cima do raspado, corre para a frente (e atrás da orelha desce para a nuca)
  thatch(M, C, Tt, [[4.0, 5, 44, 132, 36, 40, 1.5], [4.8, 5, 8, 104, 66, 46, 13], [5.6, 4, 8, 100, 68, 46, 16], [6.4, 3, 12, 100, 62, 44, 15], [4.7, 3, 120, 166, 44, 42, 3], [5.5, 3, 122, 168, 48, 42, 4], [6.3, 2, 125, 165, 50, 42, 6], [7, 2, 30, 120, 52, 40, 11]], { flow: side, mess: 20, seed: 31, h: 6, jl: .25, seg: 3 });
  thatch(M, C, Tt, [[3.85, 3, 146, 177, 56, 40, 3], [3.6, 3, 150, 177, 54, 38, 3], [3.35, 3, 154, 177, 46, 34, 3]], { flow: () => [0, -1, -.25], mess: 12, seed: 33, h: 6, seg: 3, id0: 30 }); // faixa de trás: cai reta até a linha do pescoço
  thatch(M, C, Tt, [[4.35, 2, 9, 34, 60, 52, 9]], { flow: (a, v, p) => [p[0] * 3, .5, 1], free: 1, mess: 12, seed: 35, h: 8, seg: 3, id0: 40 }); thatch(M, C, Tt, [[3.7, 2, 16, 46, 44, 44, 5]], { flow: (a, v, p) => [p[0] * 9, .2, 1], free: 1, mess: 14, seed: 36, h: 6, id0: 43 }); }, { ln: 'n:b', lat: .82 }); // franja: sobe e avança, solta da testa, em duas alturas
// moicano clássico: crista cheia de gomos da testa à nuca; o resto da cabeça fica raspado (camada da pele a 55%)
cut('crista', M => { crest(M, { n: 16, t1: 206, h: u => .001 * (u < .25 ? mix(26, 48, u / .25) : u < .56 ? mix(48, 40, (u - .25) / .31) : mix(40, 5, (u - .56) / .44)), wd: u => mix(17, 19, ss(0, .32, u)) - 9 * ss(.55, 1, u), saw: .66, lean: .3, tone: (i, part) => part === 2 ? escuro : part ? (i % 2 ? base : claro) | ponta : (i % 2 ? escuro : base) }); }, { lat: .55 });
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
