export class RNG { constructor(s = (Math.random() * 1e9) | 0) { this.s = (s >>> 0) || 1; }
  f() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  r(a, b) { return a + (b - a) * this.f(); } i(a, b) { return Math.floor(this.r(a, b + 1)); } p(x) { return this.f() < x; }
  pick(a) { return a[Math.floor(this.f() * a.length)]; } n() { return (this.f() + this.f() + this.f() + this.f() - 2) * 1.0; }
  w(o) { let s = 0; for (const k in o) s += Math.max(0, o[k]); let r = this.f() * s; for (const k in o) { r -= Math.max(0, o[k]); if (r <= 0) return k; } return Object.keys(o)[0]; } }
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
