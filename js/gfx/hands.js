// Mãos e luvas em anéis: cada peça é uma sequência de contornos (poucos pontos, sempre na mesma ordem), então os planos saem grandes e limpos e a dobra cai no lugar da junta.
// Tudo é desenhado nas coordenadas da mão esquerda aberta: t ao longo do antebraço (0 = pulso), f para o lado do polegar, o para o dorso. A direita é o espelho.
// Quem dobra os dedos é Rig.fingers (pose.js); a dobra de 1 (punho) e a grossura daqui foram acertadas juntas: dedos encostados num bloco e o polegar deitado sobre o indicador e o médio.
// Conferir: node tools/lab/maos.mjs SAIDA luvas=mma,mao,bandagem,latex,boxe (de todos os lados) e modo=jogo (dentro da luta).
const H = Math.hypot, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = H(...a) || 1; return a.map(v => v / l); }, go = (a, d, k) => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k], lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const HF = ['index', 'middle', 'ring', 'pinky'];
/** rumo de cada osso do polegar no punho fechado, em (t, f, o): sai da lateral, passa por cima do indicador e deita sobre o médio. O mesmo alvo usado por Rig.fingers */
export const THUMB = [[.031, .021, -.020], [.016, -.010, -.0225], [.003, -.0250, .0045]].map(unit);
/** contorno do dedo: [dorso, lado]. O dorso é uma face plana (onde fica a unha), os lados encostam no vizinho, a polpa é mais estreita */
const SEC = [[1, .56], [.22, 1], [-.98, .62], [-.98, -.62], [.22, -1], [1, -.56]];
/** malha em construção: cada anel vira pontos com os próprios pesos; cada faixa de faces guarda uma cor */
class Mesh {
  constructor() { this.P = []; this.W = []; this.T = []; this.C = []; }
  ring(pts, w) { return pts.map((p, i) => { this.P.push(p); this.W.push(typeof w === 'function' ? w(p, i) : w); return this.P.length - 1; }); }
  tri(a, b, c, col, out) { const [p, q, r] = [a, b, c].map(i => this.P[i]), n = cross(sub(q, p), sub(r, p)); if (H(...n) < 1e-9) return; dot(n, out) >= 0 ? this.T.push(a, b, c) : this.T.push(a, c, b); this.C.push(col); }
  /** liga os anéis em sequência. col(faixa, lado) = cor; ends = [fecha o começo, fecha o fim]; open = o anel não dá a volta (o acolchoado) */
  loft(R, col, { ends = [0, 0], open } = {}) {
    const mid = r => { const c = [0, 0, 0]; r.forEach(i => this.P[i].forEach((v, k) => c[k] += v / r.length)); return c; }, M = R.map(mid), n = R[0].length;
    for (let r = 0; r < R.length - 1; r++) { const c = M[r].map((v, k) => (v + M[r + 1][k]) / 2); for (let i = 0; i < n - (open ? 1 : 0); i++) { const j = (i + 1) % n, q = [R[r][i], R[r][j], R[r + 1][j], R[r + 1][i]], m = q.reduce((s, v) => s.map((e, k) => e + this.P[v][k] / 4), [0, 0, 0]), out = sub(m, open ? [c[0], c[1], -.010] : c), k = col(r, i), d1 = H(...sub(this.P[q[0]], this.P[q[2]])), d2 = H(...sub(this.P[q[1]], this.P[q[3]])); if (k < 0) continue; if (d1 <= d2) { this.tri(q[0], q[1], q[2], k, out); this.tri(q[0], q[2], q[3], k, out); } else { this.tri(q[0], q[1], q[3], k, out); this.tri(q[1], q[2], q[3], k, out); } } }
    [[0, 0, 1], [1, R.length - 1, R.length - 2]].forEach(([e, a, b]) => { if (!ends[e]) return; const out = sub(M[a], M[b]), k = col(e ? R.length - 1 : -1, 0); for (let i = 1; i < n - 1; i++) this.tri(R[a][0], R[a][i], R[a][i + 1], k, out); });
  }
}
/** X = contexto de gear.js; J = juntas da mão esquerda em (t, f, o); L0 = distância do ombro ao pulso */
export function handKit(X, J, L0) {
  const { fem, B, add, bx } = X, q = B.q, k = fem ? .93 : 1, th = ['thumb_01', 'thumb_02', 'thumb_03'];
  /** os três ossos de um dedo: juntas, rumo, dorso e lado */
  const F = HF.map((h, i) => { const P = [1, 2, 3].map(j => J[`${h}_0${j}`]), tip = J[h], d = unit(sub(tip, P[0])), u = unit(go([0, 0, 1], d, -d[2])); return { n: h, P, tip, d, u, s: [-d[1], d[0], 0], r: [.0102, .0104, .0102, .0099][i] * k }; });
  const fw = i => [-.0420, -.0310, -.0205, -.0102, 0, .0102, .0205, .0310, .0420][i] * k;
  /** t da junta dos nós para um f qualquer (o arco dos quatro nós) */
  const mcp = f => { const L = F.map(e => e.P[0]); if (f >= L[0][1]) return L[0][0]; for (let i = 0; i < 3; i++) if (f >= L[i + 1][1]) return lerp(L[i + 1][0], L[i][0], (f - L[i + 1][1]) / (L[i][1] - L[i + 1][1])); return L[3][0]; };
  const wrist = p => { const e = ss(-.034, .004, p[0]); return e >= .999 ? { hand: 1 } : { hand: e, lowerarm_tw: 1 - e }; };
  /** põe a malha nas duas mãos */
  const out = (M, cols, o = {}) => { for (const sd of [1, -1]) { const s = sd > 0 ? '_l' : '_r', n = M.P.length, P = new Float32Array(n * 3), BI = new Uint16Array(n * 4), BW = new Float32Array(n * 4), T = Uint16Array.from(M.T); M.P.forEach((p, i) => { const a = q.arm(L0 + p[0], p[1], p[2]); P[i * 3] = a[0] * sd; P[i * 3 + 1] = a[1]; P[i * 3 + 2] = a[2]; Object.entries(M.W[i]).filter(e => e[1] > .001).slice(0, 4).forEach(([b, w], e) => { BI[i * 4 + e] = bx[b + s]; BW[i * 4 + e] = w; }); }); if (o.flip ? sd > 0 : sd < 0) for (let i = 0; i < T.length; i += 3) { const a = T[i + 1]; T[i + 1] = T[i + 2]; T[i + 2] = a; } if (o.mede) { X.mede(P, T, BI, BW); continue; } add(P, T, BI, BW, f => cols[M.C[f]], { mudo: o.mudo, rough: f => (o.rough || [.6])[M.C[f]] ?? .5, soft: o.soft ?? .05, ang: o.ang ?? 9, jit: o.jit ?? .012 }); } };
  // (d, f, o) é uma base canhota: a malha sai virada na mão esquerda e certa na direita
  const put = (M, cols, o = {}) => out(M, cols, { flip: 1, ...o });
  const sec = (c, d, u, s, r, x = 1, y = 1, S = SEC) => S.map(([a, b]) => c.map((v, i) => v + u[i] * a * r * x + s[i] * b * r * y));
  /** contorno da mão: largura para o polegar e para o mindinho, altura do dorso e da palma */
  const slab = (t, w1, w2, hd, hp, g = 0, of = 0) => [[.58 * w1, hd], [w1, .22 * hd], [.94 * w1, -.5 * hp], [.56 * w1, -hp], [-.56 * w2, -hp], [-.94 * w2, -.5 * hp], [-w2, .22 * hd], [-.58 * w2, hd]].map(([f, o]) => { const e = H(f, o) || 1; return [typeof t === 'function' ? t(f) : t, f + f / e * g + of, o + o / e * g]; });
  const palmRings = (g, t0, nos) => { const R = [...t0 < -.02 ? [[t0, .0330, .0334, .0276, .0290], [-.016, .0298, .0300, .0242, .0234]] : [[t0, .0262, .0262, .0188, .0186]], [.006, .0268, .0275, .0182, .0186], [.036, .0360, .0365, .0168, .0190], [.066, .0410, .0412, .0142, .0170]].map(([t, a, b, c, d]) => slab(t, a * k, b * k, c * k, d * k, g)); R.push(slab(f => mcp(f) - .007, (nos ? .0412 : .0385) * k, (nos ? .0414 : .0392) * k, (nos ? .0124 : .0112) * k, .0128 * k, g)); /* luva fina de uma cor só: o dorso avança por cima da base dos dedos (a palma não), senão a emenda aparece em dentes */ if (nos) R.push(slab(f => mcp(f), .0418 * k, .0420 * k, .0112 * k, .0128 * k, g).map(([t, f, o]) => [t + (o > 0 ? .0005 : -.0055), f, o])); return R; };
  /** palma e dorso. skin = índice de cor da janela aberta na palma da luva */
  const palm = (M, g, t0, c, win, nos) => { const R = palmRings(g, t0, nos).map(r => M.ring(r, wrist)); M.loft(R, (r, i) => win != null && i === 3 && r === 2 ? win : typeof c === 'function' ? c(r, i) : c, { ends: [0, 1] }); };
  const bw = (F, j) => ({ [`${F}_0${j}`]: 1 });
  /** um dedo inteiro. from = em que ponto da primeira falange ele começa (0 = nasce no nó, dentro da palma); g = grossura da luva por cima */
  const finger = (M, f, from, c, nail, g = 0, nos = 0) => {
    const { P, tip, d, u, s, r } = f, R = [], rg = (p, e, x, y, w) => R.push(M.ring(sec(go(p, d, e), d, u, s, r + g, x, y), w)); if (from <= 0) { rg(P[0], -.014, nos ? .8 : .9, nos ? .8 : .92, { hand: 1 }); rg(P[0], -.0045, nos ? .90 : 1.42, nos ? .62 : .98, { hand: 1 }); rg(P[0], .0075, nos ? 1.04 : 1.16, nos ? .86 : 1, bw(f.n, 1)); /* nos: a base some dentro do dorso, que avança até o nó */ } else rg(P[0], H(...sub(P[1], P[0])) * from, 1, .97, bw(f.n, 1));
    rg(P[1], -.0060, 1.06, 1, bw(f.n, 1)); rg(P[1], .0052, 1.04, 1, bw(f.n, 2)); rg(P[2], -.0048, .97, .97, bw(f.n, 2)); rg(P[2], .0044, .94, .95, bw(f.n, 3)); rg(tip, -.0052, .82, .88, bw(f.n, 3)); rg(tip, .0008, .46, .56, bw(f.n, 3));
    const n = R.length; M.loft(R, (e, i) => nail != null && e === n - 3 && i === 5 ? nail : c, { ends: [from > 0 ? 1 : 0, 1] });
  };
  // polegar: o contorno já nasce girado para que, dobrado, a unha fique para fora do punho
  const TH = (() => { const P = th.map(n => J[n]), tip = J.tt, d = unit(sub(tip, P[0])), rot = (a, b, v) => { const x = cross(a, b), c = dot(a, b), y = cross(x, v), z = cross(x, y); return v.map((e, i) => e + y[i] + z[i] / (1 + c)); }; let s0 = [0, 0, -1]; for (const [a, b] of [[THUMB[2], THUMB[1]], [THUMB[1], THUMB[0]], [THUMB[0], d]]) s0 = rot(a, b, s0); const u = unit(go(s0, d, -dot(s0, d))); return { P, tip, d, u, s: cross(u, d) }; })();
  const thumb = (M, from, to, c, nail, g = 0) => {
    const { P, tip, d, u, s } = TH, r = .0112 * k, R = [], L = [[P[0], -.004, 1.35, 1.62, { hand: 1 }], [P[0], .016, 1.42, 1.52, { hand: .45, thumb_01: .55 }], [P[1], -.0065, 1.14, 1.16, { thumb_01: 1 }], [P[1], .0058, 1.08, 1.10, { thumb_02: 1 }], [P[2], -.0062, 1.02, 1.05, { thumb_02: 1 }], [P[2], .0052, 1.0, 1.06, { thumb_03: 1 }], [tip, -.0062, .84, .92, { thumb_03: 1 }], [tip, .0010, .46, .58, { thumb_03: 1 }]].slice(from, to);
    for (const [p, e, x, y, w] of L) R.push(M.ring(sec(go(p, d, e), d, u, s, r, x + g / r, y + g / r), w)); const n = R.length; M.loft(R, (e, i) => nail != null && to === 8 && e === n - 3 && i === 5 ? nail : c, { ends: [from > 0 ? 1 : 0, 1] });
  };
  /** pele (ou couro) entre o polegar e o indicador: fecha o vão da mão aberta e, no punho, o buraco visto de lado */
  const web = (M, c, g = 0) => { const { P, d } = TH, a = go(P[0], d, .018), b = go(P[1], d, -.004), T1 = { thumb_01: 1 }, HD = { hand: 1 }, MD = { hand: .5, thumb_01: .5 }, L = [[[.030, .028 * k, -.003], a, .0095, .0100], [[.076 * k, .0365 * k, -.0040], b, .0060 + g, .0070 + g]]; M.loft(L.map(([p, q2, h1, h2], r) => { const m = p.map((v, i) => (v + q2[i]) / 2 - (i ? 0 : r * .005)), U = [[p, h1, HD], [m, h1, MD], [q2, h2, T1], [q2, -h2, T1], [m, -h1, MD], [p, -h1, HD]]; return M.ring(U.map(([v, e]) => [v[0], v[1], v[2] + e]), (_, i) => U[i][2]); }), () => c, { ends: [0, 1] }); };
  return {
    F, Mesh, put, palm, finger, thumb, slab, wrist,
    /** mão inteira de uma cor (pele ou luva fina), com unha */
    bare(c, nail, rough, t0 = -.066, g = 0) { const M = new Mesh(); palm(M, g, t0, 0, null, g > 0); for (const f of F) finger(M, f, 0, 0, nail && 1, 0, g > 0); thumb(M, 0, 8, 0, nail && 1); web(M, 2); put(M, [c, nail, c.map(v => v * .86)], { rough: [rough, rough, rough] }); },
    /** dedos que saem de dentro da luva aberta */
    tips(c, nail) { const M = new Mesh(); for (const f of F) finger(M, f, .40, 0, 1); thumb(M, 4, 8, 0, 1); put(M, [c, nail], { rough: [.6, .6] }); },
    /** luva aberta: corpo com janela na palma, um anel por dedo e a manga do polegar */
    mma(c1, c1b, skin) { const M = new Mesh(), g = .0034; palm(M, g, -.012, 0, 2);
      for (const f of F) { const l = H(...sub(f.P[1], f.P[0])), R = [[-.012, .88, .98, { hand: 1 }], [-.002, .90, 1, { hand: 1 }], [.0085, .92, 1, bw(f.n, 1)], [l * .56, .98, .99, bw(f.n, 1)]].map(([e, x, y, w]) => M.ring(sec(go(f.P[0], f.d, e), f.d, f.u, f.s, f.r + .0022, x, y * f.r * 1.04 / (f.r + .0022)), w)); M.loft(R, () => 0, { ends: [0, 1] }); }
      thumb(M, 0, 5, 0, null, .0024); web(M, 0, .001);
      { /* miolo da junta: um bloco de couro que atravessa a mão por dentro e fecha cada lado com uma face lisa, por fora da palma e do anel do dedo. A borda de cima corre logo abaixo da quina do acolchoado: mais alto ou mais largo ele fura a placa, mais estreito a palma e o anel aparecem rasgados. O primeiro ponto é o canto de onde sai o leque da tampa */
        // cada ponto: t a partir do nó, altura, e quanto sai para o lado do dedo de fora
        const S8 = [[-.0340, .0050, .0142], [-.0640, .0036, .0050], [-.0480, -.0075, .0100], [-.0200, -.0150, .0122], [.0055, -.0145, .0120], [.0070, -.0090, .0136], [.0036, .0018, .0140], [-.0110, .0048, .0144]], M8 = [[-.0300, .0036, .0138], [-.0560, .0034, .0058], [-.0400, -.0065, .0086], [-.0200, -.0125, .0098], [.0045, -.0145, .0110], [.0060, -.0110, .0130], [.0032, -.0006, .0138], [-.0110, .0024, .0144]] /* do lado do mindinho a mão é mais fina: cantos recolhidos */, a = F[0].P[0][1], b = F[3].P[0][1]; M.loft([[a, 1, S8], [(a + b) / 2, 0, M8], [b, -1, M8]].map(([f, e, S]) => M.ring(S.map(([x, y, w]) => [mcp(f) + x * k, f + e * (w + .0014) * k, y * k]), { hand: 1 })), () => 0, { ends: [1, 1] }); }
      put(M, [c1, c1b, skin], { rough: [.72, .72, .6] }); },
    /** acolchoado: uma placa só do punho até a primeira falange, com quatro gomos marcados sobre os nós. As fileiras da frente dobram com os dedos */
    pad(c2, c2b) { const M = new Mesh(), col = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], R = []; /* 11 colunas: 0 e 10 = a borda que entra por baixo (dá grossura à placa); 1 e 9 = a quina; 2, 4, 6, 8 = em cima de cada nó; 3, 5, 7 = entre os nós */
      const at = (i, e) => { if (i > 1 && i < 9) { if (i % 2) { const a = at(i - 1, e), b = at(i + 1, e); return a.map((v, j) => (v + b[j]) / 2); } const f = F[(8 - i) / 2]; return go(f.P[0], f.d, e); } const up = i > 5, f = F[up ? 0 : 3], p = go(f.P[0], f.d, e); return [p[0], p[1] + (up ? 1 : -1) * (i === 1 || i === 9 ? lerp(.0162, .0122, ss(-.011, .030, e)) : .0082) * k, p[2]]; };
      /* as duas últimas medidas de cada fileira: altura da quina e da borda de baixo */ const w1 = (i, m) => { const W = m < 1 ? { hand: 1 - m } : {}, L = i < 2 ? [[3, 1]] : i > 8 ? [[0, 1]] : i % 2 ? [[(7 - i) / 2, .5], [(9 - i) / 2, .5]] : [[(8 - i) / 2, 1]]; for (const [f, e] of L) W[HF[f] + '_01'] = e * m; return W; };
      const side = i => i < 2 || i > 8, tuck = i => i === 0 || i === 10, rim = i => i === 2 || i === 8;
      for (const [t, h, w, l, q2] of [[.0085, .0235, .0330, .0085, -.004], [.022, .0275, .0372, .0080, -.004], [.056, .0290, .0474, .0078, -.006]]) R.push(M.ring(col.map(i => [t, tuck(i) ? (w - .007) * k * Math.sign(i - 5) : side(i) ? w * k * Math.sign(i - 5) : fw(i - 1) * w / .0468, tuck(i) ? q2 : side(i) ? l * k : h * k - (rim(i) ? .0020 : 0)]), { hand: 1 }));
      for (const [e, h, m, gr, l, q2] of [[-.011, .0285, 0, 0, .0074, -.007], [.0005, .0302, .5, .0004, .0058, -.0055], [.0110, .0248, 1, .0016, .0056, -.0055], [.0285, .0225, 1, .0008, .0060, -.005], [.0325, .0100, 1, 0, .0020, -.004]]) R.push(M.ring(col.map(i => { const p = at(i, e); p[2] += tuck(i) ? q2 : side(i) ? l : h * k - (i % 2 ? gr : 0) - (rim(i) ? .0010 : 0); return p; }), (p, i) => w1(i, m)));
      M.loft(R, r => r === 4 || r === 5 ? 1 : 0, { open: 1 }); put(M, [c2, c2b], { rough: [.5, .5] }); },
    /** faixa de pano por cima da mão nua: voltas em dois tons do pulso até antes dos nós, e uma volta na raiz do polegar */
    wrap(c1, c2) { const M = new Mesh(), W = [[-.078, .0376, .0352, .0324, .0344], [-.048, .0344, .0342, .0284, .0298], [-.016, .0300, .0302, .0244, .0236], [.006, .0270, .0277, .0186, .0190], [.036, .0362, .0367, .0170, .0192], [.066, .0412, .0414, .0144, .0172]], at = t => { let i = 0; while (i < W.length - 2 && t > W[i + 1][0]) i++; const e = (t - W[i][0]) / (W[i + 1][0] - W[i][0]); return W[i].map((v, j) => lerp(v, W[i + 1][j], e)); }, R = [];
      [-.076, -.056, -.037, -.018, .002, .021, .041, .0665].forEach((t, n, A) => { for (const [e, g] of n === 0 ? [[t, -.0010], [t, .0020]] : n === A.length - 1 ? [[t, .0020], [t, -.0010]] : [[t, .0030], [t, .0018]]) { const [, a, b, c, d] = at(e); R.push(M.ring(slab(e, a * k, b * k, c * k, d * k, g).map((q2, i) => [q2[0] + (n && n < A.length - 1 ? (i < 2 || i > 5 ? .003 : -.003) : 0), q2[1], q2[2]]), wrist)); } }); // cada volta termina um degrau acima da seguinte, com a beira enviesada
      M.loft(R, r => (r >> 1) % 2); thumb(M, 1, 3, 0, null, .0020); put(M, [c1, c2], { rough: [.85, .85], ang: 6 }); },
    /** luva grande (boxe, treino e liga amadora): almofada fechada, palma mais reta que o dorso, polegar separado preso ao lado e punho com tira.
     *  Tamanho de luva de amador (10,6 cm de largura, 15 de comprimento sem o punho, para uma cabeça de 23): a primeira versão era uns 15% maior e chegava a cobrir a cabeça inteira de quem se defendia. js/gfx/proxy.js mede o contato por este tamanho */
    boxe(c1, c3, c3b) { const M = new Mesh(), HD = { hand: 1 };
      const blob = (t, w, hd, hp, sh = 0) => [[.34, 1], [.80, .66], [1, 0], [.84, -.66], [.42, -1], [-.42, -1], [-.84, -.66], [-1, 0], [-.80, .66], [-.34, 1]].map(([f, o]) => [t - (o < 0 ? sh * -o : 0), f * w * k, o * (o > 0 ? hd : hp) * k]);
      M.loft([[-.004, .0350, .0286, .0280], [.014, .0405, .0338, .0318], [.045, .0480, .0428, .0368], [.081, .0530, .0486, .0384], [.114, .0512, .0452, .0348, .003], [.137, .0395, .0314, .0262, .007], [.148, .0200, .0140, .0122, .007]].map(e => M.ring(blob(...e), wrist)), () => 0, { ends: [0, 1] });
      const A = [[.017, .030, -.013], [.045, .0505, -.0225], [.080, .0550, -.0295], [.106, .0470, -.0312]], TR = [[A[0], .0135], [A[1], .0188], [A[2], .0197], [A[3], .0123]], dirs = TR.map((_, i) => unit(sub(A[Math.min(3, i + 1)], A[Math.max(0, i - 1)]))); M.loft(TR.map(([p, r2], i) => { const d = dirs[i], u = unit(go([0, 0, 1], d, -d[2])), s = cross(u, d); return M.ring(sec(p.map((v, j) => j ? v * k : v), d, u, s, r2 * k, 1, 1), HD); }), () => 0, { ends: [1, 1] }); put(M, [c1], { rough: [.38] });
      const C = new Mesh(), rg = (t, g) => C.ring(blob(t, .0345 + g, .0286 + g, .0280 + g), wrist); C.loft([rg(-.063, -.0020), rg(-.066, .0020), rg(-.061, .0036), rg(-.004, .0030), rg(.006, .0010)], () => 0); C.loft([rg(-.045, .0026), rg(-.044, .0056), rg(-.017, .0054), rg(-.016, .0024)], () => 1); put(C, [c3, c3b], { rough: [.6, .6] }); },
    /** punho da luva: manga com tira de fecho por cima */
    /** quanto a boca do punho precisa abrir para o antebraço deste corpo caber dentro dela (0 no magro, uns milímetros no pesado): mede a pele já com músculo e gordura */
    folga() { const A = X.X0, W = q.W, L = slab(0, .0296, .0296, .0232, .0236, .0052); let x = 0;
      for (let i = 0; i < A.length; i += 3) { const a = A[i] - W[0], b = A[i + 1] - W[1], c = A[i + 2] - W[2], t = a * q.d[0] + b * q.d[1] + c * q.d[2]; if (t < -.067 || t > -.030) continue; const f = a * q.f[0] + b * q.f[1] + c * q.f[2], o = a * q.o[0] + b * q.o[1] + c * q.o[2], h = H(f, o); if (h > .06 || h < .01) continue;
        for (let j = 0; j < 8; j++) { const u = L[j], v = L[(j + 1) % 8], n = [v[2] - u[2], u[1] - v[1]], l = H(...n), s0 = Math.sign(n[0] * u[1] + n[1] * u[2]) / l, z = u[1] * v[2] - u[2] * v[1], z1 = u[1] * o - u[2] * f, z2 = f * v[2] - o * v[1]; if (z1 * z < 0 || z2 * z < 0) continue; x = Math.max(x, ((f - u[1]) * n[0] + (o - u[2]) * n[1]) * s0); } }
      return Math.min(.007, x); },
    cuff(c3, c3b) { const extra = this.folga(), make = x => { const M = new Mesh(), rg = (t, g0) => { const e = ss(-.004, -.050, t), g = g0 + x * ss(-.012, -.046, t), w = lerp(.0267 * k, .0296, e); return M.ring(slab(t, w, w, lerp(.0185 * k, .0232, e), lerp(.0186 * k, .0236, e), g), wrist); }; /* do lado do antebraço a manga acompanha a grossura dele (igual em homem e mulher) */
      M.loft([rg(-.054, .0030), rg(-.058, .0068), rg(-.044, .0076), rg(-.004, .0074), rg(.0095, .0066), rg(.0095, .0025)], () => 0); M.loft([rg(-.0385, .0070), rg(-.0375, .0102), rg(-.0150, .0100), rg(-.0140, .0068)], () => 1);
      const tb = [[.0040, .0290], [.0150, .0290], [.0150, .0302], [.0040, .0302]]; M.loft([-.0355, -.0335, -.0190, -.0170].map((t, r) => M.ring(tb.map(([f, o]) => [t, f * k, (o + (r % 3 ? .0010 : -.0015)) * k + x * ss(-.012, -.046, t)]), wrist)), () => 0, { ends: [1, 1] }); return M; }; if (extra > .0002) put(make(0), 0, { mede: 1 }); /* o contato da luta continua medindo o punho de antes */ put(make(extra), [c3, c3b], { rough: [.62, .62], mudo: extra > .0002 }); },
  };
}
