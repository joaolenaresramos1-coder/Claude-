// Desenho do antebraço, do cotovelo, da coxa, do joelho e do quadril: pontos (raio que acha a pele) e painéis (contornos). Entra no TRONCO (tronco.mjs), que é lido por planos.mjs. Medidas em metros, corpo de 1,78 m.
// Letras dos pontos: as de planos.mjs, mais K(y, ângulo), que sai do eixo da coxa (0 = por fora, 90 = frente, 180 = por dentro, -90 = atrás), D(x, z), que vem de baixo, e P(y, ângulo), que sai do eixo do pescoço.
const F = (x, y) => ['F', x, y], B = (x, y) => ['B', x, y], S = (y, z, x0) => ['S', y, z, x0], A = (t, a) => ['A', t, a], K = (y, a) => ['K', y, a], D = (x, z) => ['D', x, z], P = (y, a) => ['P', y, a];
const anel = (n, f, L) => Object.fromEntries(L.map(([p, a], i) => [n + i, f(p, a)]));
export function MEMBROS(fem, q) {
  const E = q.La, L = q.La + q.Lf, u = v => E + v * (L - E); // u(0) = cotovelo, u(1) = punho
  const pts = {
    // cotovelo: anel logo acima da junta, a ponta do osso atrás e as duas quinas dos lados
    ...anel('ex', A, [[E - .026, 8], [E - .030, 52], [E - .012, 92], [E - .030, 138], [E - .022, 186], [E - .028, 236], [E - .026, -90], [E - .028, -44]]), eo: A(E - .002, -68), ei: A(E + .002, -112),
    // antebraço: anel cheio (barriga dos músculos), meio e punho. 0 = dorso, 90 = lado do polegar, 180 = palma, -90 = osso da ulna
    ...anel('ey', A, [[u(.14), 2], [u(.10), 48], [u(.12), 92], [u(.15), 138], [u(.17), 184], [u(.15), 232], [u(.17), -90], [u(.15), -44]]),
    ...anel('ez', A, [[u(.36), 6], [u(.33), 50], [u(.35), 94], [u(.38), 138], [u(.36), 184], [u(.36), 230], [u(.40), -88], [u(.36), -42]]),
    ...anel('ew', A, [[u(.66), 8], [u(.66), 50], [u(.68), 92], [u(.68), 134], [u(.66), 184], [u(.66), 228], [u(.68), -88], [u(.66), -40]]),
    ...anel('ep', A, [[u(.835), 22], [u(.835), 62], [u(.835), 90], [u(.835), 118], [u(.835), 160], [u(.835), 212], [u(.835), -90], [u(.835), -34]]),
    ...anel('eq', A, [[L + .002, 22], [L + .002, 62], [L + .002, 90], [L + .002, 118], [L + .002, 160], [L + .002, 212], [L + .002, -90], [L + .002, -34]]),
    // joelho: anel de baixo, patela, anel de cima
    ...anel('ja', K, [[.474, 0], [.468, 42], [.464, 74], [.464, 112], [.468, 150], [.474, 186], [.476, 230], [.478, -90], [.476, -46]]), jl: K(.499, 66), jm: K(.499, 118), jp: K(.537, 62), jq: K(.537, 122),
    ...anel('jc', K, [[.562, -12], [.570, 38], [.576, 70], [.576, 110], [.566, 150], [.558, 190], [.556, 234], [.556, -90], [.560, -62]]),
    // coxa
    ...anel('ka', K, [[.625, -8], [.622, 50], [.628, 104], [.600, 150], [.622, 194], [.628, 236], [.628, -90], [.625, -48]]),
    ...anel('kb', K, [[.710, -8], [.715, 54], [.710, 108], [.690, 152], [.705, 194], [.710, 236], [.710, -90], [.710, -48]]),
    ...anel('kc', K, [[.800, -6], [.800, 52], [.800, 104], [.800, 146], [.800, 188], [.800, 234], [.800, -90], [.800, -48]]),
    // quadril: virilha, lado, glúteo e linha do meio
    zg1: F(.112, .982), zg2: F(.074, .930), zg3: F(.034, .885), zm1: F(0, .950), zm2: F(0, .895), zm3: D(0, .004), zq: F(.112, .890), zs1: S(.955, -.012), zs2: S(.880, -.010),
    // pescoço: um anel logo abaixo da mandíbula e da linha do cabelo (daí para cima é a malha da cabeça, que não muda)
    pe0: F(0, 1.517), pe1: P(1.530, 46), pe2: P(1.545, 6), pe3: P(1.560, -40), pe4: P(1.570, -68), pe5: B(0, 1.572),
    zb1: B(0, .955), zb2: B(0, .900), zb3: D(0, -.050), zu: B(.082, .972), zp: B(.040, .945), zq1: B(.098, .945), zr: B(.042, .876), zq2: B(.100, .880), zf: B(.074, .832), zo: B(.137, .948), zn: B(.136, .876), zl: B(.132, .828)
  };
  const panels = {};
  // cotovelo
  for (const i of [0, 1, 2, 3, 4, 7]) panels['cot' + i] = ['w' + i, 'w' + (i + 1) % 8, 'ex' + (i + 1) % 8, 'ex' + i]; Object.assign(panels, { cot5: ['w5', 'w6', 'ex6', 'ex5'], cot6: ['w6', 'w7', 'ex7', 'ex6'],
    olec1: ['ex6', 'ex7', 'eo'], olec2: ['ex5', 'ex6', 'ei'], olec3: ['ex6', 'eo', 'ei'], ulna1: ['ex7', 'ex0', 'ey0', 'ey7', 'eo'], ulna2: ['eo', 'ey7', 'ey6', 'ei'], ulna3: ['ex4', 'ex5', 'ei', 'ey5', 'ey4'], ulna4: ['ei', 'ey6', 'ey5'] });
  for (const i of [0, 1, 2, 3]) panels['dobra' + i] = ['ex' + i, 'ex' + (i + 1), 'ey' + (i + 1), 'ey' + i];
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; panels['ante' + i] = ['ey' + i, 'ey' + j, 'ez' + j, 'ez' + i]; panels['antb' + i] = [['ez' + i, 'ez' + j, 'ew' + j, 'ew' + i], ['ew' + i, 'ew' + j, 'ep' + j, 'ep' + i]]; panels['antd' + i] = ['ep' + i, 'ep' + j, 'eq' + j, 'eq' + i]; }
  panels.toco = [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'eq' + i);
  // joelho
  Object.assign(panels, { patela: ['jl', 'jm', 'jq', 'jp'], patela2: ['ja2', 'ja3', 'jm', 'jl'], patela3: ['jp', 'jq', 'jc3', 'jc2'], joel1: ['ja1', 'ja2', 'jl'], joel1b: ['ja1', 'jl', 'jp', 'jc2', 'jc1'], joel2: ['ja3', 'ja4', 'jm'], joel2b: ['ja4', 'jc4', 'jq', 'jm'], joel3: ['ja0', 'ja1', 'jc1', 'jc0'], joel4: ['ja4', 'ja5', 'jc5', 'jc4'], joel5: ['ja5', 'ja6', 'jc6', 'jc5'], joel6: ['ja6', 'ja7', 'jc7', 'jc6'], joel7: ['ja7', 'ja8', 'jc8', 'jc7'], joel8: ['ja8', 'ja0', 'jc0', 'jc8'],
    tibia1: ['ca0', 'ca1', 'ja1', 'ja0'], tibia2: ['ca1', 'ca2', 'ja2', 'ja1'], tibia3: ['ca2', 'ja3', 'ja2'], tibia4: ['ca2', 'ca3', 'ja4', 'ja3'], tibia5: ['ca3', 'ca4', 'ja5', 'ja4'], tibia6: ['ca4', 'ca5', 'ja6', 'ja5'], tibia7: ['ca5', 'ca6', 'ja7', 'ja6'], tibia8: ['ca6', 'ca7', 'ja8', 'ja7'], tibia9: ['ca7', 'ca0', 'ja0', 'ja8'],
    gota: ['jc3', 'jq', 'jc4', 'ka3', 'ka2'], popl: ['jc6', 'jc7', 'jc8', 'ka6'] });
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; panels['coxa' + i] = [({ 0: ['ka0', 'jc0', 'jc1', 'ka1'], 1: ['ka1', 'jc1', 'jc2', 'jc3', 'ka2'], 3: ['ka3', 'jc4', 'jc5', 'ka4'], 4: ['ka4', 'jc5', 'jc6', 'ka5'], 5: ['ka5', 'jc6', 'ka6'], 6: ['ka6', 'jc8', 'ka7'], 7: ['ka7', 'jc8', 'jc0', 'ka0'] }[i] || ['ka' + i, 'ka' + j, 'kb' + j, 'kb' + i]), ...(i === 2 ? [] : [['ka' + i, 'ka' + j, 'kb' + j, 'kb' + i]]), ['kb' + i, 'kb' + j, 'kc' + j, 'kc' + i]]; /* o plano da coxa desce inteiro até o joelho: cortado em dois, a parte de baixo virava um quadrado de outro tom */ }
  Object.assign(panels, { pesc1: ['n0', 'C1', 'pe1', 'pe0'], pesc2: ['C1', 'H1', 'pe2', 'pe1'], pesc3: ['H1', 'T1', 'pe3', 'pe2'], pesc4: ['T1', 'nb', 'pe4', 'pe3'], pesc5: ['nb', 'c7', 'pe5', 'pe4'] });
  // quadril
  Object.assign(panels, { baixo1: ['a4', 'r4', 'E2', 'zg1', 'zg2', 'zg3', 'zm2', 'zm1'], baixo3: ['zm2', 'zg3', 'zm3'], crista: ['E2', 'S3', 'zs1', 'zg1'], quad1: ['zg1', 'zs1', 'zs2', 'zq'], quad2: ['zg1', 'zq', 'zg2'], quad3: ['zq', 'zs2', 'kc0', 'kc1'], quad4: ['zg2', 'zq', 'kc1', 'kc2'], quad5: ['zg2', 'kc2', 'zg3'], quad6: ['zg3', 'kc2', 'kc3'], quad6b: ['zg3', 'kc3', 'zm3'], quad7: ['zm3', 'kc3', 'zb3'], quad7b: ['zb3', 'kc3', 'kc4'], quad8: ['zb3', 'kc4', 'kc5', 'zf'], quad9: ['zf', 'kc5', 'kc6'], quad10: ['zf', 'kc6', 'kc7', 'zl'], quad11: ['zl', 'kc7', 'kc0', 'zs2'],
    glu1: ['b5', 'e5', 'k5', 'zu', 'zp', 'zb1'], glu2: ['k5', 'K2', 'zo', 'zu'], glu3: ['K2', 'S3', 'zs1', 'zo'], glu4: ['zu', 'zo', 'zq1'], glu4b: ['zu', 'zq1', 'zp'], glu5: ['zb1', 'zp', 'zb2'], glu6: ['zb2', 'zp', 'zr'], glu6b: ['zb2', 'zr', 'zf', 'zb3'], glu7: ['zp', 'zq1', 'zq2', 'zr'], glu7b: ['zq1', 'zo', 'zn', 'zq2'], glu9: ['zr', 'zq2', 'zf'], glu9b: ['zq2', 'zn', 'zl', 'zf'], glu8: ['zo', 'zs1', 'zs2', 'zn'], glu8b: ['zn', 'zs2', 'zl'] });
  return { pts, panels, luz: { pesc2: .5, pesc3: .3, popl: .7, joel4: .3, quad6: .5, quad6b: .5, quad7: .5, quad7b: .5, baixo3: .6, glu6b: .4, glu9: .35, glu9b: .3 } };
}
