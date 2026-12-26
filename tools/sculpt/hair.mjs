// Cabelos do sistema novo: malha explícita, facetas grandes, tom por faixa e degradê de verdade.
// uso: node tools/sculpt/hair.mjs m|f PASTA [nomes,separados,por,vírgula]     depois: node tools/sculpt/troca.mjs PASTA
// Cada corte é uma receita curta aqui embaixo. Como criar um corte novo, do começo ao fim: docs/CABELO.md
import { skull, Mesh, cap, tube, spike, gem, zip, Out, TONE, COLS, lines, clamp, mix, ss, add, sub, nor, len, lerp, cross, dot, rnd, C0, RIDGE } from './hairkit.mjs';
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

// Segunda cor (mechas ou pontas, look.hairC2): entra nas faces marcadas com "ponta". Todo corte marca alguma (franja, pontas da crista, parte dos cachos, ponta do rabo), senão a opção do criador não faz nada
// raspado e careca não têm peça: o raspado é só a camada colada na pele (scalpLayer em js/gfx/hair.js) e o careca é a pele
// ---------- curtos ----------
/** alto picotado: colunas alternadas sobem e descem (facetas grandes em leque a partir do redemoinho) */
const chop = (a, mm) => (Math.round(a / 30) % 2 ? mm : -mm) / 1000, slice = a => Math.floor(a / 30) % 2, CW = v => v < 6 ? 1 : v < 7 ? .4 : 0 /* o picote some perto do redemoinho, senão vira estrela */, FLAT = 234 * RAD;
// curto: lateral baixa que engrossa para cima, alto com volume em gomos e uma franja curta em parede na testa
cut('curto', M => { const T = prof([0, 3, 4.5, 6.5, 10, 12, 11, 9.5]); cap(M, K, { crown: 26, T: (a, v) => T(v) + (v >= 4 ? .003 * ss(70, 20, a) + chop(a, 2.2) * CW(v) : 0), edge: a => .005 * ss(54, 30, a) * (a > 12 && a < 30 ? .55 : 1), tone: (a, v) => v < 0 ? escuro : v === 4 && a < 80 ? (slice(a) ? claro | ponta : base) : base }); });
// mid fade: linha feita na máquina, lateral rente, alto mais comprido jogado para a frente com topete curto. Já vem com degradê médio
cut('midfade', M => { const T = prof([0, 2.5, 4, 6, 13, 17, 16.5, 14]); cap(M, K, { ln: 'q', crown: 26, T: (a, v) => T(v) + (v >= 4 ? .008 * ss(85, 15, a) + (v > 4 ? chop(a, 2.4) * CW(v) : 0) : 0), D: (a, v) => v >= 4 ? [0, 0, .007 * ss(95, 10, a)] : [0, 0, 0], edge: a => .009 * ss(50, 30, a), tone: (a, v) => v < 0 ? escuro : v === 4 && a < 80 ? (slice(a) ? base : claro | ponta) : base }); }, { ln: 'q' });
// ---------- moicanos ----------
// moicano: crista cheia de gomos da testa à nuca; o resto da cabeça fica raspado (camada da pele a 55%)
cut('moicano', M => { crest(M, { n: 16, t1: 206, h: u => .001 * (u < .25 ? mix(26, 48, u / .25) : u < .56 ? mix(48, 40, (u - .25) / .31) : mix(40, 5, (u - .56) / .44)), wd: u => mix(17, 19, ss(0, .32, u)) - 9 * ss(.55, 1, u), saw: .66, lean: .3, tone: (i, part) => part === 2 ? escuro : part ? (i % 2 ? base : claro) | ponta : (i % 2 ? escuro : base) }); }, { lat: .55 });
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
