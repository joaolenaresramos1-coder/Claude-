// Caminhos entre posições, já calculados (paths.js): a cada ponto do caminho os dois corpos estão numa pose possível, sem um atravessar o outro.
import { PATHS } from './paths.js';
const N = 47, S = [8000, 32767, 100], CH = [], C = {}; { const add = (n, k) => { for (let i = 0; i < n; i++) CH.push(k); }; add(3, 0); add(4, 1); add(6, 2); for (let i = 0; i < 2; i++) { add(4, 1); add(6, 2); } for (let i = 0; i < 2; i++) { add(4, 1); add(3, 2); } }
/** caminho guardado: a (números), n (trechos), d (segundos), l (ponto da batida na lona) */
export function path(name) { if (C[name]) return C[name]; const P = PATHS[name]; if (!P) return null; const s = atob(P.k), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const q = new Int16Array(b.buffer), a = new Float32Array(q.length); for (let i = 0; i < q.length; i++) a[i] = q[i] / S[CH[i % N]]; const n = a.length / (N * 2) - 1; return C[name] = { a, n, d: P.d, l: P.l ? Math.round(P.l * n) : -1 }; }
/** pose do papel R (0: A, 1: B) no ponto u de um caminho, em curva suave */
export function walk(P, u, R) {
  const { a, n, l } = P, t = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(t), f = t - i, o = R * N, at = (k, c) => a[k * N * 2 + o + c], v = new Array(N), h1 = f * f * (3 - 2 * f), h0 = 1 - h1, g0 = f * (1 - f) * (1 - f), g1 = f * f * (f - 1);
  for (let c = 0; c < N; c++) { const p = at(i, c), q = at(i + 1, c), d = q - p, m0 = i > 0 && i !== l ? (q - at(i - 1, c)) / 2 : d, m1 = i + 2 <= n && i + 1 !== l ? (at(i + 2, c) - p) / 2 : d; v[c] = h0 * p + h1 * q + g0 * m0 + g1 * m1; }
  const nq = k => { const s = Math.hypot(v[k], v[k + 1], v[k + 2], v[k + 3]) || 1; return [v[k] / s, v[k + 1] / s, v[k + 2] / s, v[k + 3] / s]; }, arm = k => ({ q: nq(k), fl: v[k + 4], pr: v[k + 5], w1: v[k + 6], w2: v[k + 7], cl: [v[k + 8], v[k + 9]] }), leg = k => ({ q: nq(k), fl: v[k + 4], an: v[k + 5], aw: v[k + 6] });
  return { hip: [v[0], v[1], v[2]], q: nq(3), sp: [v[7], v[8], v[9]], nk: [v[10], v[11], v[12]], al: arm(13), ar: arm(23), ll: leg(33), lr: leg(40) };
}
