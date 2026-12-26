// Ferramentas do cabelo em malha explícita: o crânio (campo da pele), a casca em fileiras e as peças soltas (mecha, tubo, espeto, crista, pedra de cacho).
// Cada ponto guarda: posição, ponto da pele debaixo dele (para o degradê colar na pele), nível do degradê e balanço (ossos do rabo). Cada triângulo guarda o tom.
import fs from 'fs'; import path from 'path'; import { anatomy } from './anatomy.mjs'; import { sampler, clamp, mix, ss, Pack } from './kit.mjs'; import { lines, COLS, TONE, isEar } from '../../js/gfx/hair.js';
const H = Math.hypot, PI = Math.PI, RAD = PI / 180; export { clamp, mix, ss, TONE, COLS, lines };
export const C0 = [0, 1.70, -.004], RIDGE = 1.756; // centro dos raios do alto da cabeça · altura da fileira onde a cabeça arredonda
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = a => H(a[0], a[1], a[2]), nor = a => { const l = len(a) || 1e-12; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** sorteio repetível (mesmo corte sai igual toda vez) */
export const rnd = seed => { let s = seed >>> 0 || 1; return () => { let t = s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/** crânio: campo da pele do corpo esculpido e os raios que acham a pele */
export function skull(fem) {
  const F = anatomy({ fem, mus: fem ? .72 : .82, fat: fem ? .14 : .10, open: 0 }), cache = new Map(), h = .005, bs = h * 8;
  const HS = sampler((x, y, z) => { const i = Math.floor(x / bs), j = Math.floor(y / bs), k = Math.floor(z / bs), key = i + ',' + j + ',' + k; let P = cache.get(key); if (!P) cache.set(key, P = F.prog((i + .5) * bs, (j + .5) * bs, (k + .5) * bs, .10 + bs * .87)); return F.run(P, x, y, z); }, [.15, 1.42, 1.90, -.18, .15], h);
  /** anda do ponto o na direção d até sair da pele */
  const ray = (o, d, s = .02) => { for (let k = 0; k < 48; k++) s -= HS(o[0] + d[0] * s, o[1] + d[1] * s, o[2] + d[2] * s) * .9; return add(o, d, s); };
  /** pele no raio horizontal: ângulo em graus (0 = testa, 90 = orelha esquerda, 180 = nuca, negativo = lado direito) e altura */
  const hor = (phi, y) => { const a = phi * RAD; return ray([0, y, -.004], [Math.sin(a), 0, Math.cos(a)]); };
  /** pele no raio que sai do centro da cabeça: ângulo e elevação em graus */
  const rad = (phi, el) => { const a = phi * RAD, e = el * RAD; return ray(C0, [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]); };
  /** para onde o cabelo cresce: de lado nas laterais, para cima no alto */
  const out = p => { const hr = H(p[0], p[2] + .004), a = hr < 1e-6 ? 1 : ss(1.70, 1.765, p[1]), dh = hr < 1e-6 ? [0, 0, 0] : [p[0] / hr, 0, (p[2] + .004) / hr], dr = nor(sub(p, C0)); return nor([mix(dh[0], dr[0], a), mix(dh[1], dr[1], a), mix(dh[2], dr[2], a)]); };
  /** elevação (vista do centro) da fileira onde a cabeça arredonda */
  const elR = phi => { const p = hor(phi, RIDGE); return Math.atan2(p[1] - C0[1], H(p[0], p[2] + .004)) / RAD; };
  /** ponto da pele mais perto de um ponto qualquer (desce pelo campo) */
  const near = p => { let q = p.slice(); for (let k = 0; k < 30; k++) { const e = 1e-3, d = HS(...q), g = nor([HS(q[0] + e, q[1], q[2]) - HS(q[0] - e, q[1], q[2]), HS(q[0], q[1] + e, q[2]) - HS(q[0], q[1] - e, q[2]), HS(q[0], q[1], q[2] + e) - HS(q[0], q[1], q[2] - e)]); q = add(q, g, -d * .8); } return q; };
  return { fem, HS, ray, hor, rad, out, elR, near, top: ray(C0, [0, 1, 0]), skin: lowSkin(fem) };
}
/** pele low poly do jogo (cabeça e pescoço em repouso, sem as orelhas), lida de assets: é ela que o cabelo não pode furar. pts = pontos, tri = triângulos [a,b,c,normal] */
export function lowSkin(fem) { const dir = path.resolve(import.meta.dirname, '../../assets'), J = JSON.parse(fs.readFileSync(dir + '/human.json', 'utf8')), B = Buffer.from(JSON.parse(fs.readFileSync(dir + '/human.b64.json', 'utf8')), 'base64'), k = fem ? 'f' : 'm', arr = n => { const e = J.ix[k + '.' + n], C = { i2: Int16Array, u2: Uint16Array, u1: Uint8Array }[e[0]], a = new C(B.buffer.slice(B.byteOffset + e[1], B.byteOffset + e[1] + e[2] * C.BYTES_PER_ELEMENT)); return Array.from(a, v => v / e[3]); };
  const p = arr('pos'), t = arr('tri'), mid = arr('mid'), h = mid.length, m = [], pts = []; let n = h; for (let i = 0; i < h; i++) { pts[i] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]; m[i] = mid[i] ? i : n++; } for (let i = 0; i < h; i++) if (!mid[i]) pts[m[i]] = [-p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
  const tri = [], ok = i => pts[i][1] > 1.45 && !isEar(pts[i][0], pts[i][1]), addT = (a, b, c) => { if (!(ok(a) && ok(b) && ok(c))) return; let nn = nor(cross(sub(pts[b], pts[a]), sub(pts[c], pts[a]))); const g = lerp(lerp(pts[a], pts[b], .5), pts[c], 1 / 3); if (dot(nn, sub(g, [0, Math.min(g[1], 1.70), -.004])) < 0) nn = [-nn[0], -nn[1], -nn[2]]; tri.push([a, b, c, nn]); }; for (let i = 0; i < t.length; i += 3) { addT(t[i], t[i + 1], t[i + 2]); addT(m[t[i]], m[t[i + 2]], m[t[i + 1]]); }
  const used = new Set(); for (const q of tri) { used.add(q[0]); used.add(q[1]); used.add(q[2]); }
  // amostras da superfície: além dos pontos, o meio de cada aresta e o centro de cada triângulo (a pele fura a casca também pelo meio de uma aresta ou de uma face, não só pelos pontos)
  const smp = [...used].map(i => pts[i]), seen = new Set(), edge = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (seen.has(k)) return; seen.add(k); smp.push(lerp(pts[a], pts[b], .5)); }; for (const [a, b, c] of tri) { edge(a, b); edge(b, c); edge(c, a); smp.push(lerp(lerp(pts[a], pts[b], .5), pts[c], 1 / 3)); }
  return { pts, tri, ids: [...used], smp }; }
/** ponto mais próximo de p no triângulo a,b,c */
export function closestTri(p, a, b, c) { const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a; const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b; const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return add(a, ab, d1 / (d1 - d3)); const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c; const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return add(a, ac, d2 / (d2 - d6)); const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return add(b, sub(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6))); const dn = 1 / (va + vb + vc); return add(add(a, ab, vb * dn), ac, vc * dn); }
/** onde a reta o + t·d fura o triângulo (t pode ser negativo); null se não fura */
export function rayTri(o, d, a, b, c) { const e1 = sub(b, a), e2 = sub(c, a), pv = cross(d, e2), det = dot(e1, pv); if (Math.abs(det) < 1e-14) return null; const inv = 1 / det, tv = sub(o, a), u = dot(tv, pv) * inv; if (u < -1e-4 || u > 1.0001) return null; const qv = cross(tv, e1), v = dot(d, qv) * inv; if (v < -1e-4 || u + v > 1.0001) return null; return dot(e2, qv) * inv; }
/** malha em construção */
export class Mesh {
  constructor() { this.P = []; this.S = []; this.L = []; this.W = []; this.T = []; this.C = []; this.N = []; this.at = null; }
  /** ponto novo. sk = ponto da pele onde ele cola quando o degradê passa por ele · lv = a partir de qual degradê ele cola (0 = nunca) · tw = balanço 0..3 · n = para onde cresce (só a casca usa) */
  v(p, { sk, lv, tw = 0, n = null } = {}) { const at = this.at; if (lv === undefined) { lv = at ? at.lv : 0; if (at && sk === undefined) sk = at.sk; } this.P.push(p); this.S.push(sk || p); this.L.push(lv); this.W.push(tw); this.N.push(n); return this.P.length - 1; }
  /** tudo o que fn criar fica preso ao ponto da pele sk e some inteiro quando o degradê chega no nível lv (cacho, mecha ou espeto das laterais) */
  held(lv, sk, fn) { const old = this.at; this.at = lv ? { lv, sk } : null; try { return fn(); } finally { this.at = old; } }
  /** triângulo (anti-horário visto de fora). ref = ponto de dentro: se vier, o triângulo é virado para ficar de costas para ele */
  f(a, b, c, tone = 0, ref) { if (a === b || b === c || a === c) return; const A = this.P[a], B = this.P[b], D = this.P[c], n = cross(sub(B, A), sub(D, A)); if (len(n) < 1e-10) return; if (ref && dot(n, sub(lerp(lerp(A, B, .5), D, 1 / 3), ref)) < 0) { const t = b; b = c; c = t; } this.T.push(a, b, c); this.C.push(tone); }
  /** quadrilátero a,b,c,d em volta: corta pela diagonal mais curta */
  q(a, b, c, d, tone = 0, ref) { const P = this.P, d1 = a === c ? 1e9 : len(sub(P[a], P[c])), d2 = b === d ? 1e9 : len(sub(P[b], P[d])); if (d1 <= d2) { this.f(a, b, c, tone, ref); this.f(a, c, d, tone, ref); } else { this.f(a, b, d, tone, ref); this.f(b, c, d, tone, ref); } }
  /** peça simétrica: o que passou do meio da cabeça volta para o meio (o espelho completa). from = primeiro ponto a conferir */
  clampX(from = 0, f0 = 0) { const P = this.P; for (let i = from; i < P.length; i++) { if (P[i][0] < 0) P[i] = [0, P[i][1], P[i][2]]; if (this.S[i][0] < 0) this.S[i] = [0, this.S[i][1], this.S[i][2]]; } const T = [], C = []; for (let f = 0; f < this.tris; f++) { const a = this.T[f * 3], b = this.T[f * 3 + 1], c = this.T[f * 3 + 2]; if (f >= f0 && P[a][0] === 0 && P[b][0] === 0 && P[c][0] === 0) continue; /* face deitada no meio: fica dentro, sai */ T.push(a, b, c); C.push(this.C[f]); } this.T = T; this.C = C; }
  get tris() { return this.T.length / 3; }
}
/** costura duas fileiras de pontos [{a: ângulo, i: índice}] (A embaixo, B em cima) com triângulos; tone(a médio) dá o tom */
export function zip(M, A, B, tone, ref) { let i = 0, j = 0; const P = M.P, d = (u, v) => len(sub(P[u], P[v])); while (i < A.length - 1 || j < B.length - 1) { let goA; if (j >= B.length - 1) goA = true; else if (i >= A.length - 1) goA = false; else { const na = A[i + 1].a, nb = B[j + 1].a; goA = Math.abs(na - nb) < 1e-6 ? d(A[i + 1].i, B[j].i) <= d(A[i].i, B[j + 1].i) : na < nb; } if (goA) { M.f(A[i].i, A[i + 1].i, B[j].i, tone((A[i].a + A[i + 1].a) / 2, i, j), ref); i++; } else { M.f(A[i].i, B[j + 1].i, B[j].i, tone((B[j].a + B[j + 1].a) / 2, i, j), ref); j++; } } }
/** casca que segue o crânio. Fileiras (v): 0 = linha do cabelo · 1, 2, 3 = linhas do degradê baixo, médio e alto (com uma fileira no meio de cada: 0.5, 1.5, 2.5) · 4 = onde a cabeça arredonda · 5 e 6 = anéis do alto · 7 = topo (com os dois anéis de costume).
 *  o.T(a, v, p) = grossura (m) no ângulo a e na fileira v · o.D(a, v, p) = empurrão extra [x,y,z] · o.tone(a, v) = tom da faixa que começa na fileira v (v = -1 é a parede da linha do cabelo)
 *  o.edge(a) = grossura já na linha do cabelo: faz uma parede (franja, topete, cacho que passa da testa). Sem ela o cabelo nasce rente
 *  o.ln = linha do cabelo ('n','q','e','r') · o.both = 1 faz os dois lados (corte assimétrico) · o.top = colunas do alto · o.rings = anéis do alto (0..1) · o.lift = folga sobre a pele
 *  o.crown = quantos graus o redemoinho fica para trás do topo (0 = no topo; 26 nos curtos, 46 no cabelo puxado para o rabo; não passar de uns 50, senão ele desce abaixo da fileira 4 na nuca)
 *  Com degradê o jogo cola na pele as fileiras até a linha escolhida e tira os triângulos colados: os degraus são desenhados pela camada da pele (scalpLayer em js/gfx/hair.js).
 *  devolve { R: fileiras [{a, i}] a partir da linha do cabelo (para pendurar mechas), at(a, v): ponto da pele num ângulo e fileira quaisquer } */
export function cap(M, K, o) {
  const f0 = M.tris, { ln = 'n', T, D, tone = () => 0, edge, both = 0, top = [0, 30, 60, 90, 120, 150, 180], rings = [.42, .78], lift = .0018, pole = 1, crown = 0 } = o, L = lines(K.fem, ln), full = l => both ? [...l.slice(1).reverse().map(a => -a), ...l] : l, cols = full(L.a), tops = full(top), R = [], VS = [0, .5, 1, 1.5, 2, 2.5, 3];
  const yOf = (v, a) => { const j = L.a.indexOf(Math.abs(a)), k = Math.floor(v), u = v - k; return u ? mix(L.y[k][j], L.y[k + 1][j], u) : L.y[k][j]; }, mid = a => Math.abs(a) < 1e-9 || Math.abs(Math.abs(a) - 180) < 1e-9;
  const put = (a, v, sp, lv, t0) => { const n = K.out(sp), t = t0 ?? (v ? Math.max(0, T(a, v, sp)) : 0), sk = add(sp, n, lift); let p = add(sp, n, Math.max(lift, t)); if (D && t > 0) p = add(p, D(a, v, sp)); if (mid(a)) { p[0] = 0; sk[0] = 0; n[0] = 0; } return M.v(p, { sk, lv, n }); };
  // laterais: sete fileiras por coluna; fileira que coincide com a de baixo usa o mesmo ponto
  for (const v of VS) R.push([]); const W = []; for (const a of cols) { let prev = -1, py = 0; VS.forEach((v, k) => { const y = yOf(v, a); if (k && y < py + 5e-4) { R[k].push({ a, i: prev }); return; } const sp = K.hor(a, y), e = !k && edge ? Math.max(0, edge(a)) : 0; prev = put(a, v, sp, Math.max(1, Math.ceil(v)), k ? undefined : 0); if (!k && edge) W.push({ a, i: prev }); if (e > lift) prev = put(a, v, sp, 1, e); py = y; R[k].push({ a, i: prev }); }); }
  // alto: fileira onde a cabeça arredonda, anéis e topo
  R.push(tops.map(a => ({ a, i: put(a, 4, K.hor(a, RIDGE), 0) }))); rings.forEach((u, r) => R.push(tops.map(a => ({ a, i: put(a, 5 + r, topAt(K, a, u, crown), 0) }))));
  if (both) { for (const row of R) row[row.length - 1].i = row[0].i; if (edge) W[W.length - 1].i = W[0].i; } // a volta fecha na nuca
  const vOf = k => k < 7 ? VS[k] : k - 3; if (edge) for (let j = 0; j < W.length - 1; j++) M.q(W[j].i, W[j + 1].i, R[0][j + 1].i, R[0][j].i, tone((W[j].a + W[j + 1].a) / 2, -1), C0); /* parede: coluna por coluna (onde não há parede os pontos são os mesmos e nada é criado) */ for (let k = 0; k < R.length - 1; k++) zip(M, R[k], R[k + 1], a => tone(a, vOf(k)), C0);
  if (pole) { const last = R[R.length - 1], v = 5 + rings.length, pi = put(0, v, topAt(K, 0, 1, crown), 0); for (let i = 0; i < last.length - 1; i++) M.f(last[i].i, last[i + 1].i, pi, tone((last[i].a + last[i + 1].a) / 2, v - 1), C0); R.push([{ a: 0, i: pi }]); }
  if (o.wrap !== 0) wrap(M, K, { f0, f1: M.tris, both });
  return { R, at: skinAt(K, L, crown) };
}
/** ponto da pele no alto da cabeça: u = 0 na fileira onde a cabeça arredonda, 1 no redemoinho. crown = quantos graus o redemoinho fica para trás do topo (0 = no topo):
 *  com ele para trás as facetas da frente ficam compridas, correndo do redemoinho até a testa (cabelo penteado), em vez de um guarda-chuva com o centro no meio da cabeça */
export function topAt(K, a, u, crown = 0) { if (!crown) return K.rad(a, mix(K.elR(a), 90, u)); const r = nor(sub(K.hor(a, RIDGE), C0)), c = [0, Math.cos(crown * RAD), -Math.sin(crown * RAD)], th = Math.acos(clamp(dot(r, c), -1, 1)); if (th < 1e-6) return K.ray(C0, c); const s = Math.sin(th), w0 = Math.sin((1 - u) * th) / s, w1 = Math.sin(u * th) / s, d = nor([r[0] * w0 + c[0] * w1, r[1] * w0 + c[1] * w1, r[2] * w0 + c[2] * w1]); if (Math.abs(a) < 1e-9 || Math.abs(Math.abs(a) - 180) < 1e-9) d[0] = 0; return K.ray(C0, nor(d)); }
/** ponto da pele num ângulo e fileira quaisquer (v: 0 = linha do cabelo ... 3 = degradê alto, 4 = onde arredonda, 7 = topo) e o nível do degradê que passa por ali */
export const skinAt = (K, L, crown = 0) => (a, v) => { const A = Math.abs(a); if (v > 4) return { p: topAt(K, a, clamp((v - 4) / 3), crown), lv: 0 }; let i = 0; while (i < L.a.length - 2 && A > L.a[i + 1]) i++; const t = clamp((A - L.a[i]) / (L.a[i + 1] - L.a[i])), ys = [0, 1, 2, 3].map(k => mix(L.y[k][i], L.y[k][i + 1], t)); ys.push(RIDGE); const k = Math.min(3, Math.floor(v)), y = mix(ys[k], ys[k + 1], v - k); let lv = 0; for (let j = 1; j <= 3; j++) if (y < ys[j] - 1e-4) { lv = j; break; } return { p: K.hor(a, y), lv }; };
/** folga: sobe os pontos da casca (na direção em que o cabelo cresce) até nenhum ponto da pele low poly furar a malha, nem com o degradê colado na pele, e nenhum ponto preso ficar abaixo do triângulo da pele.
 *  f0..f1 = triângulos da casca · margin = folga mínima · devolve quantos pontos subiram */
export function wrap(M, K, { f0 = 0, f1 = M.tris, margin = .0020, it = 6, both = 0 } = {}) {
  const SK = K.skin, low = i => M.L[i] ? M.S[i] : M.P[i], vs = new Set(); for (let f = f0; f < f1; f++) for (let k = 0; k < 3; k++) if (M.N[M.T[f * 3 + k]]) vs.add(M.T[f * 3 + k]); let tot = 0;
  for (let r = 0; r < it; r++) { const up = new Map(), need = (i, d) => { if (M.N[i] && d > (up.get(i) || 0)) up.set(i, d); };
    for (const s of SK.smp) { if (s[1] < 1.50 || (!both && s[0] < -1e-6)) continue; const n = K.out(s); let bt = null, bf = -1; for (let f = f0; f < f1; f++) { const t = rayTri(s, n, low(M.T[f * 3]), low(M.T[f * 3 + 1]), low(M.T[f * 3 + 2])); if (t !== null && t > -.03 && t < margin && (bt === null || t < bt)) { bt = t; bf = f; } } if (bf >= 0) for (let k = 0; k < 3; k++) need(M.T[bf * 3 + k], margin - bt); }
    for (const i of vs) if (M.L[i]) { const p = M.S[i]; let best = 1e9, sd = 0; for (const [a, b, c, n] of SK.tri) { const A = SK.pts[a]; if (Math.abs(A[1] - p[1]) > .07) continue; const q = closestTri(p, A, SK.pts[b], SK.pts[c]), e = sub(p, q), d = dot(e, e); if (d < best) { best = d; sd = dot(e, n); } } if (sd < margin) need(i, margin - sd); }
    if (!up.size) break; for (const [i, d] of up) { M.S[i] = add(M.S[i], M.N[i], d); M.P[i] = add(M.P[i], M.N[i], d); } tot += up.size; }
  return tot;
}
/** tubo facetado ao longo de um caminho. sec(i, t) = [largura, altura] em cada ponto (0 = fecha em ponta) · o.up = lado de fora (vetor ou função do ponto)
 *  o.n = lados · o.half = 1 faz só a metade x≥0 (peça no meio da cabeça, que o espelho completa) · o.shape = 'tri' (base na cabeça, sem fundo), 'dia' (losango), 'ngon'
 *  o.tone(i, lado) · o.tw(i) = balanço · o.cap0 / o.cap1 = tampa no começo e no fim */
export function tube(M, path, sec, o = {}) {
  const { n = 5, half = 0, shape = 'ngon', tone = () => 0, tw = () => 0, cap0 = 1, cap1 = 1, up = [0, 0, -1], rot = 0 } = o, N = path.length, rings = [], cen = [];
  for (let i = 0; i < N; i++) { const p = path[i], t = nor(sub(path[Math.min(N - 1, i + 1)], path[Math.max(0, i - 1)])), u0 = typeof up === 'function' ? up(p, i) : up; let s = half ? [1, 0, 0] : nor(cross(t, u0)); const u = nor(cross(s, t)), [w, h] = sec(i, i / (N - 1)), W = tw(i, i / (N - 1)); cen.push(p);
    if (w < 1e-6 && h < 1e-6) { rings.push([M.v(half ? [0, p[1], p[2]] : p, { tw: W })]); continue; } const r = [], pt = (cs, cu) => { const q = add(add(p, s, cs), u, cu); if (half && Math.abs(cs) < 1e-9) q[0] = 0; return M.v(q, { tw: W }); };
    if (shape === 'tri') { if (half) r.push(pt(0, h), pt(w / 2, 0)); else r.push(pt(-w / 2, 0), pt(0, h), pt(w / 2, 0)); }
    else if (shape === 'dia') { if (half) r.push(pt(0, h / 2), pt(w / 2, 0), pt(0, -h / 2)); else r.push(pt(0, h / 2), pt(w / 2, 0), pt(0, -h / 2), pt(-w / 2, 0)); }
    else { const m = half ? n / 2 : n; for (let k = 0; k <= (half ? m : m - 1); k++) { const a = half ? PI / 2 - k / m * PI : rot + k / m * 2 * PI; r.push(pt(Math.cos(a) * w / 2, Math.sin(a) * h / 2)); } }
    rings.push(r); }
  const closed = !half && shape !== 'tri';
  for (let i = 0; i < N - 1; i++) { const A = rings[i], B = rings[i + 1], ref = lerp(cen[i], cen[i + 1], .5); if (A.length === 1 && B.length === 1) continue; const m = Math.max(A.length, B.length), segs = closed ? m : m - 1; for (let k = 0; k < segs; k++) { const k2 = (k + 1) % m, tn = tone(i, k); if (A.length === 1) M.f(A[0], B[k2], B[k], tn, ref); else if (B.length === 1) M.f(A[k], A[k2], B[0], tn, ref); else M.q(A[k], A[k2], B[k2], B[k], tn, ref); } }
  const lid = (r, c, away, tn) => { if (r.length < 3 && !(half && r.length >= 2)) return; const ci = M.v(half ? [0, c[1], c[2]] : c, { tw: M.W[r[0]] }), ref = add(c, away, -1e-3 - .02); for (let k = 0; k < (closed ? r.length : r.length - 1); k++) M.f(r[k], r[(k + 1) % r.length], ci, tn, ref); };
  if (cap0 && rings[0].length > 1) lid(rings[0], cen[0], nor(sub(cen[0], cen[1])), tone(0, -1)); if (cap1 && rings[N - 1].length > 1) lid(rings[N - 1], cen[N - 1], nor(sub(cen[N - 1], cen[N - 2])), tone(N - 2, -1));
  return rings;
}
/** espeto: pirâmide de n lados com a base aberta. c = centro da base, tip = ponta, r = raio */
export function spike(M, c, tip, r, n = 4, tone = 0, rot = 0, tw = 0) { const t = nor(sub(tip, c)), a0 = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0], s = nor(cross(t, a0)), u = cross(s, t), ti = M.v(tip, { tw }), ring = []; for (let k = 0; k < n; k++) { const a = rot + k / n * 2 * PI; ring.push(M.v(add(add(c, s, Math.cos(a) * r), u, Math.sin(a) * r), { tw })); } for (let k = 0; k < n; k++) M.f(ring[k], ring[(k + 1) % n], ti, typeof tone === 'function' ? tone(k) : tone, c); return ring; }
/** pedra facetada (cacho, coque): tampa de cima de um poliedro pousada na cabeça. c = centro da base, up = para fora, r = raio, h = altura, n = lados; topo chato de raio r·k */
export function gem(M, c, up, r, h, { n = 5, k = .5, rot = 0, tone = () => 0, tw = 0, lean = [0, 0, 0], sq = 1 } = {}) { const t = nor(up), a0 = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0], s = nor(cross(t, a0)), u = cross(s, t), base = [], topR = [], tc = add(add(c, t, h), lean); for (let j = 0; j < n; j++) { const a = rot + j / n * 2 * PI, b = rot + (j + .5) / n * 2 * PI; base.push(M.v(add(add(c, s, Math.cos(a) * r), u, Math.sin(a) * r * sq), { tw })); topR.push(M.v(add(add(tc, s, Math.cos(b) * r * k), u, Math.sin(b) * r * k * sq), { tw })); } const ci = M.v(add(tc, t, h * .18), { tw }), ref = add(c, t, h * .3); for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; M.f(base[j], base[j2], topR[j], tone(j, 0), ref); M.f(base[j2], topR[j2], topR[j], tone(j, 1), ref); M.f(topR[j], topR[j2], ci, tone(j, 2), ref); } return { base, topR, ci }; }
/** confere a peça e grava no formato do pacote (part_NOME.json/.bin, que tools/sculpt/troca.mjs põe em assets) */
export class Out {
  constructor(sex) { this.sex = sex; this.pk = new Pack(); this.parts = {}; this.log = []; }
  /** M = malha · sym = 1 só a metade x≥0 (o jogo espelha) · meta = dados da peça: ln (linha do cabelo: 'n','q','e','r') · lat (0..1: a cabeça toda fica raspada nessa força por baixo da peça, como no moicano) */
  put(name, M, { sym = 1, ...meta } = {}) { const id = 'p.' + name + '.' + this.sex, n = M.P.length; if (!M.tris) throw new Error(name + ': peça vazia'); if (M.C.length !== M.tris) throw new Error(name + ': tom faltando'); if (n > 65535) throw new Error(name + ': pontos demais'); let bad = 0; if (sym) for (const p of M.P) if (p[0] < -1e-6) bad++; if (bad) throw new Error(`${name}: ${bad} pontos com x<0 numa peça simétrica`);
    // tira pontos que nenhum triângulo usa
    const use = new Int32Array(n).fill(-1); let c = 0; for (const i of M.T) if (use[i] < 0) use[i] = c++; const P = [], S = [], Lv = new Uint8Array(c), W = new Uint8Array(c); for (let i = 0; i < n; i++) if (use[i] >= 0) { const j = use[i]; P[j] = M.P[i]; S[j] = M.S[i]; Lv[j] = M.L[i]; W[j] = Math.round(clamp(M.W[i], 0, 3) * 64); } const T = M.T.map(i => use[i]);
    const pk = this.pk; pk.add(id + '.pos', P.flat(), Int16Array, 16000); pk.add(id + '.tri', T, Uint16Array); pk.add(id + '.col', M.C, Uint8Array); if (Lv.some(v => v)) { const off = []; for (let i = 0; i < c; i++) for (let a = 0; a < 3; a++) { const q = Math.round(P[i][a] * 16000) / 16000, d = Math.round((S[i][a] - q) * 2000); if (Math.abs(d) > 127) throw new Error(name + ': ponto a mais de 63 mm da pele não pode entrar no degradê'); off.push(d / 2000); } pk.add(id + '.sk', off, Int8Array, 2000); pk.add(id + '.lv', Array.from(Lv), Uint8Array); } if (W.some(v => v)) pk.add(id + '.tw', Array.from(W), Uint8Array);
    this.parts[id] = { sym: sym ? 1 : 0, v: 2, ...meta }; const tris = M.tris * (sym ? 2 : 1), kb = (c * 6 + M.T.length * 2 + M.tris + (Lv.some(v => v) ? c * 4 : 0) + (W.some(v => v) ? c : 0)) / 1024; this.log.push(`${name.padEnd(12)} ${String(tris).padStart(5)} tri  ${String(c).padStart(4)} pontos  ${kb.toFixed(1)} KB`); return tris; }
  save(dir, tag = 'cabelo') { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(`${dir}/part_${tag}_${this.sex}.bin`, this.pk.bin()); fs.writeFileSync(`${dir}/part_${tag}_${this.sex}.json`, JSON.stringify({ ix: this.pk.ix, parts: this.parts })); console.log(this.log.join('\n')); console.log(`${this.sex}: ${Object.keys(this.parts).length} peças, ${(this.pk.n / 1024).toFixed(1)} KB em ${dir}/part_${tag}_${this.sex}.*`); }
}
