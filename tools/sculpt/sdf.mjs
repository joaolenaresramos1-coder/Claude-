// Escultura por campo de distância: cada músculo/osso é uma forma; a pele é a superfície da união suave de todas.
// Simétrico em x: só se descreve o lado esquerdo do corpo (x >= 0).
const H = Math.hypot;
export const v = (x, y, z) => [x, y, z], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => H(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mixv = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const rotM = (rx, ry, rz) => { const [a, b, c] = [rx, ry, rz].map(d => d * Math.PI / 180), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c); /* Z*Y*X */ return [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa, sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca]; };
export const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h / k * .25 : a < b ? a : b; };
const smax = (a, b, k) => -smin(-a, -b, k);
// segmento: [tipo, ...]; 0 elipsoide, 1 trecho de músculo, 2 caixa arredondada, 3 plano
function segD(s, x, y, z) {
  if (s[0] === 1) { const px = x - s[1], py = y - s[2], pz = z - s[3], L = s[7]; let t = px * s[4] + py * s[5] + pz * s[6], e = 0; if (t < 0) { e = t; t = 0; } else if (t > L) { e = t - L; t = L; } const q = L > 0 ? t / L : 0, w = s[14] + (s[16] - s[14]) * q, h = s[15] + (s[17] - s[15]) * q, u = px * s[8] + py * s[9] + pz * s[10], n = px * s[11] + py * s[12] + pz * s[13], m = w < h ? w : h; const a = u / w, b = n / h, c = e / m, k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-5) return -m; const a1 = a / w, b1 = b / h, c1 = c / m; return k0 * (k0 - 1) / Math.sqrt(a1 * a1 + b1 * b1 + c1 * c1); }
  if (s[0] === 0) { const px = x - s[1], py = y - s[2], pz = z - s[3], X = (px * s[4] + py * s[5] + pz * s[6]) / s[13], Y = (px * s[7] + py * s[8] + pz * s[9]) / s[14], Z = (px * s[10] + py * s[11] + pz * s[12]) / s[15], k0 = Math.sqrt(X * X + Y * Y + Z * Z); if (k0 < 1e-5) return -Math.min(s[13], s[14], s[15]); const X1 = X / s[13], Y1 = Y / s[14], Z1 = Z / s[15]; return k0 * (k0 - 1) / Math.sqrt(X1 * X1 + Y1 * Y1 + Z1 * Z1); }
  if (s[0] === 2) { const px = x - s[1], py = y - s[2], pz = z - s[3], r = s[16], X = Math.abs(px * s[4] + py * s[5] + pz * s[6]) - s[13] + r, Y = Math.abs(px * s[7] + py * s[8] + pz * s[9]) - s[14] + r, Z = Math.abs(px * s[10] + py * s[11] + pz * s[12]) - s[15] + r; return H(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r; }
  if (s[0] === 4) { const n = s[1], P = s[2]; let b = 1e9, bi = 0, bt = 0; for (let i = 0; i < n - 1; i++) { const o = i * 12, ax = P[o], ay = P[o + 1], az = P[o + 2], dx = P[o + 12] - ax, dy = P[o + 13] - ay, dz = P[o + 14] - az; let t = ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = x - ax - dx * t, qy = y - ay - dy * t, qz = z - az - dz * t, q = qx * qx + qy * qy + qz * qz; if (q < b) { b = q; bi = i; bt = t; } }
    const o = bi * 12, L = (k) => P[o + k] + (P[o + 12 + k] - P[o + k]) * bt, px = x - L(0), py = y - L(1), pz = z - L(2), w = L(9), h = L(10); let u = px * L(3) + py * L(4) + pz * L(5), v = px * L(6) + py * L(7) + pz * L(8); const l = Math.sqrt(b), l2 = Math.sqrt(u * u + v * v); let e = 0; if ((bi === 0 && bt === 0) || (bi === n - 2 && bt === 1)) { e = Math.sqrt(Math.max(0, l * l - l2 * l2)); } else if (l2 > 1e-7) { const f = l / l2; u *= f; v *= f; } const m = w < h ? w : h, A = u / w, B = v / h, C = e / m, k0 = Math.sqrt(A * A + B * B + C * C); if (k0 < 1e-5) return -m; const A1 = A / w, B1 = B / h, C1 = C / m; return k0 * (k0 - 1) / Math.sqrt(A1 * A1 + B1 * B1 + C1 * C1); }
  if (s[0] === 5) { /* lente: abertura do olho */ const t = (x - s[1]) / (s[2] - s[1]), T = t < 0 ? 0 : t > 1 ? 1 : t, m = s[3] + (s[4] - s[3]) * T, up = m + s[5] * Math.pow(Math.sin(Math.PI * Math.pow(T, s[7])), .72), lo = m - s[6] * Math.pow(Math.sin(Math.PI * Math.pow(T, s[8])), .8); return Math.max(y - up, lo - y, (s[1] - x), (x - s[2]), s[9] - z); }
  return x * s[1] + y * s[2] + z * s[3] - s[4];
}
export class Field {
  constructor() { this.G = []; this.cache = new Map(); this.cell = .045; }
  g(name, tag, op, k, ik = 0) { const g = { name, tag, op, k, ik, S: [], B: [] }; this.G.push(g); this._g = g; return this; }
  seg(s, c, r) { this._g.S.push(s); this._g.B.push([c[0], c[1], c[2], r]); return this; }
  /** elipsoide */
  ell(c, r, rot) { if (typeof r === 'number') r = [r, r, r]; const m = rot ? rotM(...rot) : [1, 0, 0, 0, 1, 0, 0, 0, 1]; /* mundo->local = transposta */ return this.seg([0, c[0], c[1], c[2], m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8], r[0], r[1], r[2]], c, Math.max(...r)); }
  box(c, b, r, rot) { const m = rot ? rotM(...rot) : [1, 0, 0, 0, 1, 0, 0, 0, 1]; return this.seg([2, c[0], c[1], c[2], m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8], b[0], b[1], b[2], r], c, len(b)); }
  plane(n, c) { return this.seg([3, n[0], n[1], n[2], c], [0, 0, 0], 1e3); }
  /** caminho/músculo: pts e raios (número ou [largura, espessura]); n = direção da espessura (para fora) */
  path(pts, rad, n = [0, 0, 1], sub_ = 5) {
    const R = rad.map(r => typeof r === 'number' ? [r, r] : r), N = pts.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), at = (A, i) => A[Math.max(0, Math.min(N - 1, i))], P = [], W = []; const S = N === 2 ? 1 : sub_;
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < S; j++) { const t = j / S; P.push([0, 1, 2].map(a => cr(at(pts, i - 1)[a], pts[i][a], pts[i + 1][a], at(pts, i + 2)[a], t))); W.push([0, 1].map(a => Math.max(.0008, cr(at(R, i - 1)[a], R[i][a], R[i + 1][a], at(R, i + 2)[a], t)))); } P.push(pts[N - 1]); W.push(R[N - 1]);
    const n_ = P.length, A = new Float64Array(n_ * 12); let c = [0, 0, 0]; for (const q of P) c = add(c, q, 1 / n_); let R0 = 0; for (let i = 0; i < n_; i++) { const T = norm(sub(P[Math.min(n_ - 1, i + 1)], P[Math.max(0, i - 1)])); let U = cross(T, n); if (len(U) < 1e-3) U = cross(T, [1, 0, .01]); U = norm(U); const Q = cross(U, T); A.set([...P[i], ...U, ...Q, W[i][0], W[i][1], 0], i * 12); R0 = Math.max(R0, len(sub(P[i], c)) + Math.max(...W[i])); } return this.seg([4, n_, A], c, R0);
  }
  lens(x0, x1, y0, y1, up, lo, ku, kl, z) { return this.seg([5, x0, x1, y0, y1, up, lo, ku, kl, z], [(x0 + x1) / 2, (y0 + y1) / 2, z + .02], .035); }
  /** programa local: só as formas perto do bloco */
  prog(x, y, z, R) { const out = []; for (let gi = 0; gi < this.G.length; gi++) { const g = this.G[gi], S = []; for (let i = 0; i < g.S.length; i++) { const b = g.B[i]; if (g.S[i][0] === 3 || H(x - b[0], y - b[1], z - b[2]) - b[3] - R < .012 + g.k) S.push(g.S[i]); } if (S.length) out.push({ op: g.op, k: g.k, ik: g.ik, S, gi }); } return out; }
  local(x, y, z) { const c = this.cell, i = Math.floor(x / c), j = Math.floor(y / c), k = Math.floor(z / c), key = (i + 60) * 40000 + (j + 60) * 200 + (k + 60); let p = this.cache.get(key); if (!p) { p = this.prog((i + .5) * c, (j + .5) * c, (k + .5) * c, c * .87); this.cache.set(key, p); } return p; }
  run(P, x, y, z) { let d = .06; for (let i = 0; i < P.length; i++) { const g = P[i], S = g.S; let e = segD(S[0], x, y, z); for (let j = 1; j < S.length; j++) { const q = segD(S[j], x, y, z); if (g.ik) e = smin(e, q, g.ik); else if (q < e) e = q; } d = g.op === 0 ? smin(d, e, g.k) : g.op === 1 ? smax(d, -e, g.k) : smax(d, e, g.k); } return d; }
  d(x, y, z) { x = Math.abs(x); return this.run(this.local(x, y, z), x, y, z); }
  grad(x, y, z, e = .0006) { const d = this.d(x, y, z), gx = this.d(x + e, y, z) - this.d(x - e, y, z), gy = this.d(x, y + e, z) - this.d(x, y - e, z), gz = this.d(x, y, z + e) - this.d(x, y, z - e), l = H(gx, gy, gz) || 1; return [d, gx / l, gy / l, gz / l, l / (2 * e)]; }
  /** etiqueta: forma de união mais próxima */
  tag(x, y, z) { x = Math.abs(x); const P = this.local(x, y, z); let b = 9, t = -1; for (const g of P) if (g.op === 0) { for (const s of g.S) { const q = segD(s, x, y, z); if (q < b) { b = q; t = g.gi; } } } return t; }
}
/** operações: 0 união, 1 subtração, 2 interseção */
export const U = 0, SUB = 1, INT = 2;
