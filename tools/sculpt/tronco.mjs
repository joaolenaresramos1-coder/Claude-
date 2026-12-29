// Desenho do tronco, do ombro e do braço: pontos (raio que acha a pele) e painéis (contornos). Lido por planos.mjs. Medidas em metros, corpo de 1,78 m com os braços em A, metade esquerda (x para o lado).
const F = (x, y) => ['F', x, y], B = (x, y) => ['B', x, y], S = (y, z, x0) => ['S', y, z, x0], U = (x, z) => ['U', x, z], A = (t, a) => ['A', t, a], G = (x, y, z) => ['G', x, y, z], C = (y, a) => ['C', y, a], N = (x, y, z, a) => ['N', x, y, z, a], X = (x, y, z) => ['X', x, y, z];
/** altura de cada ponto dos gomos acima da pele lisa, no homem forte (m) */
const RELEVO = { a1: -.0050, a2: -.0050, a3: -.0042, r1: -.0026, r2: -.0028, r3: -.0024 }; for (const [i, h] of [[1, .0044], [2, .0044], [3, .0036]]) Object.assign(RELEVO, { [`j${i}`]: h, [`i${i}a`]: h - .0026, [`i${i}b`]: h - .0032, [`o${i}a`]: h - .0022, [`o${i}b`]: h - .0032, [`p${i}`]: h - .0024 });
/** pontos dos gomos. k = largura (a mulher é mais estreita) */
const gomos = k => { const o = { a1: F(0, 1.194), a2: F(0, 1.135), a3: F(0, 1.076), r1: F(.079 * k, 1.207), r2: F(.074 * k, 1.146), r3: F(.065 * k, 1.081), r4: F(.054 * k, 1.012) }; for (const [i, w, p, a, b] of [[1, .054, .068, 1.251, 1.211], [2, .056, .066, 1.182, 1.153], [3, .046, .057, 1.123, 1.094]]) Object.assign(o, { [`j${i}`]: F(.0085, a * .52 + b * .48), [`i${i}a`]: F(.0080, a), [`o${i}a`]: F(w * k, a + .006), [`p${i}`]: F(p * k, (a + b) / 2 + .004), [`o${i}b`]: F((w - .003) * k, b + .005), [`i${i}b`]: F(.0080, b) }); return o; };
/** com a barriga lisa os painéis miúdos dela viram poucos planos grandes (nome do painel grande: os que entram nele) */
const UNE = { barriga1: /^gomo[12]/, barriga2: /^(gomo3|ventre)/, serratil: /^dente/, costelas: /^costela/, sovaco: /^(lado1|axila)$/, flancos: /^obliquo/, lombar: /^lomb/ };
export function TRONCO(fem, q) {
  const along = (x, y, z) => (x - q.S[0]) * q.d[0] + (y - q.S[1]) * q.d[1] + (z - q.S[2]) * q.d[2], AE = q.La - .022;
  const pts = {
    // linha do meio, da garganta ao umbigo
    n0: F(0, 1.452), m1: F(0, 1.392), m2: F(0, 1.325), m3: F(0, 1.266), a1: F(0, 1.196), a2: F(0, 1.138), a3: F(0, 1.080), a4: F(0, 1.012),
    // clavícula
    C1: F(.018, 1.457), C2: F(.078, 1.461), C3: F(.128, 1.468), H1: F(.052, 1.476),
    // peitoral: fileira de cima, linha mais cheia, dobra de baixo
    P1: F(.020, 1.428), P2: F(.078, 1.434), P3: F(.128, 1.430), M1: F(.021, 1.375), M2: F(.078, 1.376), M3: F(.134, 1.374), Q1: F(.023, 1.340), Q2: F(.076, 1.334), Q3: F(.128, 1.346), W1: F(.024, 1.300), W2: F(.057, 1.289), W4: F(.094, 1.290), W3: F(.126, 1.304), W5: F(.155, 1.325), B1: F(.030, 1.281), r0: F(.062, 1.264), B5: F(.095, 1.2755), B3: F(.124, 1.281), B4: G(.165, 1.318, .040), R1: F(.172, 1.405), R2: F(.212, 1.356),
    // barriga: três fileiras de gomos que estreitam para baixo; a linha entre elas sobe um pouco para o lado e a borda de fora não fica alinhada de uma fileira para a outra
    ...gomos(1),
    // serrátil: crista e vão, por dentro e por fora
    t1: F(.102, 1.262), u1: S(1.284, .030), g1: F(.100, 1.243), h1: S(1.264, .030), t2: F(.099, 1.228), u2: S(1.250, .030), g2: F(.098, 1.209), h2: S(1.230, .030), t3: F(.097, 1.194), u3: S(1.216, .030), g3: F(.097, 1.172), h3: S(1.192, .030),
    // oblíquo e crista do quadril
    E1: F(.108, 1.095), E2: F(.108, 1.022), S2: S(1.098, -.016), S3: S(1.022, -.004),
    // borda da asa (dorsal), axila
    L1: G(.197, 1.304, -.022), L2: S(1.240, -.038), L3: S(1.190, -.046),
    // costas
    c7: B(0, 1.485), nb: B(.045, 1.492), b1: B(0, 1.420), b2: B(0, 1.310), b3: B(0, 1.190), b4: B(0, 1.075), b5: B(0, 1.010), e1: B(.030, 1.410), e2: B(.037, 1.310), e3: B(.040, 1.190), e4: B(.041, 1.075), e5: B(.038, 1.010), k3: B(.072, 1.180), k4: B(.074, 1.070), k5: B(.080, 1.010), K1: B(.120, 1.080), K2: B(.124, 1.015),
    s1: B(.064, 1.362), s2: B(.080, 1.428), s3: B(.150, 1.450), tp: B(.098, 1.252), er: B(.134, 1.330), la: B(.158, 1.280), D2: B(.180, 1.398), D3: B(.206, 1.348),
    // trapézio, ombro
    T1: U(.085, -.034), T2: U(.122, -.030), ac: U(.172, -.012), da: A(.018, 30), db: A(.018, -30), f1: A(.052, 72), f2: A(.108, 74), x1: A(.056, 24), x2: A(.112, 24), y1: A(.056, -24), y2: A(.112, -24), k1: A(.052, -72), k2: A(.108, -74),
    // braço: dois anéis (0 por fora, 90 bíceps, 180 por dentro, -90 tríceps)
    ...Object.fromEntries([['v', .165], ['w', .225]].flatMap(([n, t]) => [10, 52, 95, 140, 185, 230, -90, -42].map((a, i) => [n + i, A(t, a)])))
  };
  // canela em anéis (90 = frente) e pé: tornozelo, peito do pé em cumeeira, calcanhar, sola e cinco dedos em bloco
  Object.assign(pts, Object.fromEntries([['ca', .425], ['cb', .360], ['cc', .285], ['cd', .205], ['ce', .140], ['cf', .092]].flatMap(([n, y]) => [2, 48, 100, 150, 185, 228, -90, -48].map((a, i) => [n + i, C(y, a)]))), {
    in1: X(.083, .032, -.004), in2: X(.087, .026, .048), in3: N(.116, .021, .092, 180), pi2: N(.112, .024, .050, 108), pi3: N(.114, .020, .090, 118), po2: N(.118, .022, .050, 58), po3: N(.124, .018, .086, 60), ou1: N(.112, .024, -.004, 0), ou2: N(.118, .020, .048, 0), ou3: N(.122, .018, .082, 0),
    hB: G(.110, .044, -.086), hi: G(.086, .036, -.056), ho: G(.136, .036, -.056), sB: X(.110, .004, -.074), si1: X(.091, .003, -.034), so1: X(.134, .003, -.034), si2: X(.100, .012, .040), so2: X(.150, .003, .036), si3: X(.084, .003, .094), so3: X(.160, .003, .076),
    ...Object.fromEntries([[.0785, .024, .116, .0785], [.1038, .0285, .127, .1038], [.1208, .0250, .127, .1208], [.1370, .0225, .119, .1370], [.1520, .0205, .107, .1520], [.1665, .0165, .091, .1665]].flatMap(([x, y, z], i) => [['m' + 'abcdef'[i], X(x, y, z)], ['g' + 'abcdef'[i], X(x, .003, z + (i && i < 5 ? .013 : .006))]])),
    ...Object.fromEntries([[.0800, .1025, .0225, .171, .185], [.1058, .1192, .0165, .172, .182], [.1230, .1355, .0150, .163, .172], [.1392, .1510, .0140, .150, .159], [.1542, .1655, .0130, .133, .141]].flatMap(([a, b, y, z, zf], i) => [['ta' + i, X(a, y, z)], ['tb' + i, X(b, y, z)], ['fa' + i, X(a + .001, .003, zf)], ['fb' + i, X(b - .001, .003, zf - .002)]]))
  });
  // mulher: os mesmos painéis em outro corpo (ombro e cintura mais estreitos, busto no lugar do peitoral, barriga menos marcada)
  if (fem) Object.assign(pts, {
    C2: F(.070, 1.461), C3: F(.110, 1.467), H1: F(.048, 1.476), P1: F(.020, 1.428), P2: F(.070, 1.430), P3: F(.110, 1.426), M1: F(.022, 1.374), M2: F(.070, 1.372), M3: F(.114, 1.370), Q1: F(.024, 1.346), Q2: F(.070, 1.340), Q3: F(.115, 1.346), W1: F(.024, 1.294), W2: F(.054, 1.282), W4: F(.084, 1.282), W3: F(.111, 1.297), B1: F(.028, 1.268), r0: F(.055, 1.253), B5: F(.083, 1.254), B3: F(.106, 1.269), B4: G(.142, 1.312, .035), R1: F(.152, 1.402), R2: F(.190, 1.354),
    m3: F(0, 1.258), ...gomos(.88),
    t1: F(.092, 1.240), u1: S(1.262, .028, .19), g1: F(.091, 1.223), h1: S(1.244, .028, .19), t2: F(.090, 1.207), u2: S(1.229, .028, .19), g2: F(.090, 1.190), h2: S(1.211, .028, .19), t3: F(.090, 1.174), u3: S(1.196, .028, .19), g3: F(.090, 1.156), h3: S(1.176, .028, .19),
    E1: F(.100, 1.090), E2: F(.106, 1.020), L1: G(.178, 1.306, -.020), L2: S(1.240, -.038, .19), L3: S(1.190, -.046, .19), K1: B(.110, 1.080), K2: B(.120, 1.015), k3: B(.066, 1.180), k4: B(.070, 1.070),
    s1: B(.060, 1.362), s2: B(.074, 1.428), s3: B(.132, 1.448), tp: B(.091, 1.254), er: B(.120, 1.330), la: B(.142, 1.280), D2: B(.160, 1.396), D3: B(.186, 1.348), T1: U(.078, -.034), T2: U(.108, -.030), ac: U(.153, -.012)
  });
  const panels = {
    esterno1: ['n0', 'C1', 'P1', 'm1'], esterno2: ['m1', 'P1', 'M1', 'Q1', 'm2'], esterno3: ['m2', 'Q1', 'W1', 'B1', 'm3'], clav1: ['C1', 'C2', 'P2', 'P1'], clav2: ['C2', 'C3', 'P3', 'P2'], clav3: ['C3', 'R1', 'P3'],
    peito1: ['P1', 'P2', 'M2', 'M1'], peito2: ['P2', 'P3', 'R1', 'M3', 'M2'], peito7: ['M1', 'M2', 'Q2', 'Q1'], peito8: ['M2', 'M3', 'Q3', 'Q2'], peito9: ['Q1', 'Q2', 'W2', 'W1'], peito10: ['Q2', 'Q3', 'W3', 'W4', 'W2'], peito3: ['W1', 'W2', 'r0', 'B1'], peito4: ['W2', 'W4', 'B5', 'r0'], peito4b: ['W4', 'W3', 'B3', 'B5'], peito5: ['M3', 'R1', 'R2', 'W5', 'Q3'], peito5b: ['Q3', 'W5', 'W3'], peito6: ['W3', 'W5', 'B4', 'B3'], peito6b: ['W5', 'R2', 'B4'],
    ...Object.fromEntries([1, 2, 3].flatMap(i => { const T = i === 1 ? ['m3', 'B1', 'r0'] : ['a' + (i - 1), 'r' + (i - 1)], D = ['a' + i, 'r' + i]; const [ml, mr] = [T[0], T[T.length - 1]]; return [[`gomo${i}`, [`i${i}a`, `o${i}a`, `p${i}`, `j${i}`]], [`gomo${i}s`, [`j${i}`, `p${i}`, `o${i}b`, `i${i}b`]], [`gomo${i}c`, [...T, `o${i}a`, `i${i}a`]], [`gomo${i}b`, [`i${i}b`, `o${i}b`, D[1], D[0]]], [`gomo${i}m`, [ml, `i${i}a`, `j${i}`, `i${i}b`, D[0]]], [`gomo${i}l`, [mr, D[1], `p${i}`, `o${i}a`]], [`gomo${i}k`, [`p${i}`, D[1], `o${i}b`]]]; })),
    ventre: ['a3', 'r3', 'r4', 'a4'], costela: ['r0', 'B5', 'B3', 't1', 'g1', 't2', 'g2', 'r1'], costela2: ['r1', 'g2', 't3', 'g3'], obliquo: ['r1', 'g3', 'E1', 'r3', 'r2'], obliquo2: ['r3', 'E1', 'E2', 'r4'],
    dente1c: ['B3', 'B4', 'u1', 't1'], dente1b: ['t1', 'u1', 'h1', 'g1'], dente2c: ['g1', 'h1', 'u2', 't2'], dente2b: ['t2', 'u2', 'h2', 'g2'], dente3c: ['g2', 'h2', 'u3', 't3'], dente3b: ['t3', 'u3', 'h3', 'g3'],
    lado1: ['B4', 'L1', 'L2', 'h1', 'u1'], lado2: ['h1', 'L2', 'L3', 'h3', 'u3', 'h2', 'u2'], lado3: ['g3', 'h3', 'S2', 'E1'], lado4: ['h3', 'L3', 'S2'], lado5: ['E1', 'S2', 'S3', 'E2'],
    trapf1: ['C1', 'H1', 'C2'], trapf2: ['H1', 'T1', 'T2', 'C2'], trapf3: ['C2', 'T2', 'C3'], trapf4: ['T2', 'ac', 'C3'], trapc1: ['T1', 'nb', 'e1', 's2', 'T2'], trapc2: ['nb', 'c7', 'b1', 'e1'], trapc3: ['T2', 's2', 's3', 'ac'], trapb: ['e1', 's2', 's1', 'e2'],
    esp1: ['b1', 'e1', 'e2', 'b2'], esp2: ['b2', 'e2', 'e3', 'b3'], esp3: ['b3', 'e3', 'e4', 'b4'], esp4: ['b4', 'e4', 'e5', 'b5'], romb1: ['e2', 's1', 'tp'], romb2: ['e2', 'tp', 'k3', 'e3'], lomb1: ['e3', 'k3', 'k4', 'e4'], lomb2: ['e4', 'k4', 'k5', 'e5'],
    escap: ['s2', 's3', 'D2', 's1'], redondo: ['s1', 'D2', 'D3', 'er'], redondo3: ['s1', 'er', 'tp'], redondo4: ['er', 'la', 'tp'], redondo5: ['er', 'D3', 'L1', 'la'], asa5: ['la', 'L1', 'L2'], asa2: ['tp', 'la', 'L2', 'L3', 'k3'], asa3: ['k3', 'L3', 'K1', 'k4'], rim: ['k4', 'K1', 'K2', 'k5'], flanco: ['L3', 'S2', 'S3', 'K2', 'K1'],
    delt1: ['C3', 'ac', 'da', 'f1', 'R1'], delt2: ['R1', 'f1', 'f2', 'R2'], delt3: ['da', 'x1', 'f1'], delt4: ['f1', 'x1', 'x2', 'f2'], delt5: ['ac', 'db', 'da'], delt6: ['da', 'db', 'y1', 'x1'], delt7: ['x1', 'y1', 'y2', 'x2'], delt8: ['db', 'k1', 'y1'], delt9: ['y1', 'k1', 'k2', 'y2'], delt10: ['ac', 's3', 'D2', 'k1', 'db'], delt11: ['k1', 'D2', 'k2'], delt11b: ['D2', 'D3', 'k2'],
    bra1: ['f2', 'x2', 'v0', 'v1'], bra2: ['x2', 'y2', 'v0'], bra9: ['y2', 'k2', 'v7', 'v0'], bra3: ['f2', 'v1', 'v2'], bra4: ['f2', 'v2', 'v3', 'R2'], bra5: ['k2', 'v6', 'v7'], bra6: ['k2', 'D3', 'v5', 'v6'], bra7: ['R2', 'v3', 'v4', 'L1'], bra8: ['L1', 'v4', 'v5', 'D3'], axila: ['R2', 'L1', 'B4'],
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => ['anel' + i, ['v' + i, 'v' + (i + 1) % 8, 'w' + (i + 1) % 8, 'w' + i]]))
  };
  /* na mulher a lateral do busto é um plano só */ if (fem) { delete pts.W5; delete panels.peito6b; Object.assign(panels, { peito5: ['M3', 'R1', 'R2', 'Q3'], peito5b: ['Q3', 'R2', 'B4', 'W3'], peito6: ['W3', 'B4', 'B3'] }); }
  const M = 'abcdef', perna = ['ca', 'cb', 'cc', 'cd', 'ce', 'cf']; for (let k = 0; k < 5; k++) for (let i = 0; i < 8; i++) panels[`canela${k}${i}`] = [perna[k] + i, perna[k] + (i + 1) % 8, perna[k + 1] + (i + 1) % 8, perna[k + 1] + i];
  Object.assign(panels, { peito_pe1: ['cf2', 'cf3', 'pi2'], peito_pe2: ['cf2', 'pi2', 'po2'], peito_pe3: ['cf1', 'cf2', 'po2'], pe_in1: ['cf3', 'cf4', 'in1', 'in2', 'pi2'], pe_in2: ['cf4', 'cf5', 'hi', 'in1'], calc1: ['cf5', 'cf6', 'hB', 'hi'], calc2: ['cf6', 'cf7', 'ho', 'hB'], pe_ou2: ['cf7', 'cf0', 'ou1', 'ho'], pe_ou1: ['cf0', 'cf1', 'po2', 'ou2', 'ou1'],
    calc3: ['hi', 'hB', 'sB', 'si1'], calc4: ['hB', 'ho', 'so1', 'sB'], arco1: ['in1', 'hi', 'si1', 'si2'], arco2: ['in1', 'si2', 'in2'], arco3: ['in2', 'si2', 'si3', 'in3'], bordo1: ['ho', 'ou1', 'ou2', 'so2', 'so1'], bordo2: ['ou2', 'ou3', 'so3', 'so2'], sola1: ['sB', 'so1', 'si1'], sola2: ['si1', 'so1', 'so2', 'si2'], sola3: ['si2', 'so2', 'so3', 'si3'],
    peito_pe4: ['pi2', 'in2', 'in3', 'pi3'], peito_pe5: ['pi2', 'pi3', 'po3', 'po2'], peito_pe6: ['po2', 'po3', 'ou3', 'ou2'], junta1: ['pi3', 'in3', 'ma'], junta2: ['pi3', 'ma', 'mb'], junta3: ['pi3', 'mb', 'mc', 'po3'], junta4: ['po3', 'mc', 'md', 'me'], junta5: ['po3', 'me', 'mf', 'ou3'], junta6: ['in3', 'si3', 'ga', 'ma'], junta7: ['ou3', 'mf', 'gf', 'so3'], sola4: ['si3', 'so3', 'gf', 'ge', 'gd', 'gc', 'gb', 'ga'] });
  for (let i = 0; i < 5; i++) { const a = M[i], b = M[i + 1]; Object.assign(panels, { ['dedo' + i]: ['m' + a, 'm' + b, 'tb' + i, 'ta' + i], ['unha' + i]: ['ta' + i, 'tb' + i, 'fb' + i, 'fa' + i], ['dl' + i]: ['m' + a, 'ta' + i, 'fa' + i, 'g' + a], ['dr' + i]: ['m' + b, 'g' + b, 'fb' + i, 'tb' + i], ['ds' + i]: ['g' + a, 'fa' + i, 'fb' + i, 'g' + b] }); }
  const cut = (x, y, z) => y < .7 ? .458 - y : x > .215 ? AE - along(x, y, z) : Math.min(y - .972, 1.486 - .21 * z + .5 * Math.max(0, x - .03) - y);
  /* peça fina demais para o campo dizer o lado de fora: o painel olha para longe do meio do dedo */ const centro = nm => { const m = /^(dedo|unha|dl|dr|ds)(\d)$/.exec(nm); return m && ['m' + M[+m[2]], 'm' + M[+m[2] + 1], 'g' + M[+m[2]], 'g' + M[+m[2] + 1], ...['ta', 'tb', 'fa', 'fb'].map(k => k + m[2])]; };
  return { pts, panels, cut, centro, snap: .007, sobe: .006, ergue: { la: .002, S2: -.0055, S3: -.002, K1: -.002, er: -.003, D3: .003, ...(fem ? {} : { B1: .002 }) }, liso: [/^([aijopr][123][ab]?|[tuh][123]|g[123])$/, [.105, 1.07, 1.265]], relevo: RELEVO, macio: { D3: { er: .30, L1: .25 }, D2: { er: .20 }, er: { D2: .30 }, L1: { L2: .20 } }, queda: fem ? .012 : .022, une: UNE, luz: { delt11: .6, delt11b: .45 }, seams: [{ at: [0, .972, .09], ring: ['a4', 'r4', 'E2', 'S3', 'K2', 'k5', 'e5', 'b5'] }, { at: [0, 1.48, .05], ring: ['n0', 'C1', 'H1', 'T1', 'nb', 'c7'] }, { at: [q.S[0] + q.d[0] * AE, q.S[1] + q.d[1] * AE, q.S[2]], ring: ['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7'] }, { at: [q.K[0], .458, 0], ring: [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'ca' + i) }] };
}
