// Mapa da pele: como cada ponto do corpo (em repouso) vira um ponto da pintura.
import { frame } from './skeleton.js';
const PI = Math.PI, FR = { 0: frame(0), 1: frame(1) }; export const SIZE = 2048;
/** retângulos no atlas (2048): x, y, largura, altura */
export const R = { head: [0, 0, 1100, 640], torso: [0, 640, 1300, 680], arml: [1300, 640, 374, 680], armr: [1674, 640, 374, 680], legl: [0, 1320, 1024, 728], legr: [1024, 1320, 1024, 728], sF: [1100, 0, 316, 320], sB: [1416, 0, 316, 320], sS: [1732, 0, 316, 320], tF: [1100, 320, 316, 320], tB: [1416, 320, 316, 320], flat: [1732, 320, 316, 320] };
const g = t => t * (1.35 - .35 * t * t);
export function headUV(x, y, z) { const X = x, Y = y - 1.655, Z = z + .004, f = Math.atan2(X, Z), e = Math.atan2(Y, Math.hypot(X, Z)); return [.5 + g(f / PI) / 2, 1 - (e * 180 / PI + 72) / 162]; }
export function torsoUV(x, y, z) { return [.5 + Math.atan2(x / .150, (z + .005) / .108) / (2 * PI), (1.56 - y) / .76]; }
export function armUV(x, y, z, fem) { const q = FR[fem], X = Math.abs(x) - q.S[0], Y = y - q.S[1], Z = z - q.S[2], t = X * q.d[0] + Y * q.d[1] + Z * q.d[2], f = X * q.f[0] + Y * q.f[1] + Z * q.f[2], o = X * q.o[0] + Y * q.o[1] + Z * q.o[2]; return [.5 + Math.atan2(f, o) / (2 * PI), (t + .03) / (q.La + q.Lf + .06)]; }
export function legUV(x, y, z, fem) { const q = FR[fem], X = Math.abs(x), a = y > q.K[1] ? [q.HP, q.K] : [q.K, q.A], t = Math.max(0, Math.min(1, (a[0][1] - y) / (a[0][1] - a[1][1]))), cx = a[0][0] + (a[1][0] - a[0][0]) * t, cz = a[0][2] + (a[1][2] - a[0][2]) * t; return [(.95 - y) / .96, .5 + Math.atan2(z - cz, X - cx) / (2 * PI)]; }
/** escolhe a carta pela posição do centro do triângulo */
export function chartOf(x, y, z, w) { if (w.head > .5) return 'head'; if (w.arm > .5) return x > 0 ? 'arml' : 'armr'; if (w.leg > .5) return x > 0 ? 'legl' : 'legr'; return 'torso'; }
export function uvIn(ch, x, y, z, fem) { const r = R[ch], c = ch === 'head' ? headUV(x, y, z) : ch === 'torso' ? torsoUV(x, y, z) : ch.startsWith('arm') ? armUV(x, y, z, fem) : legUV(x, y, z, fem); return [r[0] + c[0] * r[2], r[1] + c[1] * r[3]]; }
/** eixo que dá a volta (para costurar triângulos na emenda) */
export const WRAP = { head: 0, torso: 0, arml: 0, armr: 0, legl: 1, legr: 1 };
