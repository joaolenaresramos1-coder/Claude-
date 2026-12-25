// Contato: nenhum braço ou perna atravessa corpo. Roda depois que os dois têm pose e empurra cada membro para fora de troncos, cabeças,
// outros membros, lona e grade. Guarda o desvio de um quadro para o outro: sai na hora, volta devagar, nunca treme.
import * as THREE from 'three'; import { closest, cp } from './proxy.js'; import { SI } from './pose.js'; import { clamp } from '../core/rng.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), KEY = ['al', 'ar', 'll', 'lr'], Y = V(0, 1, 0), WALL = Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + Math.PI / 8; return V(Math.cos(a), 0, Math.sin(a)); }), AP = 4.70;
const n1 = V(), n2 = V(), d1 = V(), qk = new THREE.Quaternion();
/** membros de um lutador, com suas cápsulas e o desvio guardado */
function limbs(v) {
  if (v.ctl) return v.ctl; const C = v.px.caps, r = v.b.rest; v.trunk = C.filter(c => c.k === 'T' || c.k === 'H'); return v.ctl = KEY.map(k => { const arm = k[0] === 'a', q = k[1], i = SI[(arm ? 'upperarm_' : 'thigh_') + q], up = C.find(c => c.s === i), lo = C.find(c => c.s === i + 1); let en; if (arm) en = C.find(c => c.k === 'F' && c.side === q); else { const f = r['foot_' + q], b = r['ball_' + q]; en = { s: i + 2, k: 'S', side: q, a: V(0, -.035, -.01), b: b.h.clone().sub(f.h).add(V(0, .012, .01)), r: .040, A: V(), B: V() }; } return { v, k, arm, q, i, up, lo, en, M: V(), E: V(), m0: V(), e0: V(), wt: 1, hold: 0 }; });
}
const cap = (r, c) => { const P = r.P[c.s], W = r.W[c.s]; c.A.copy(c.a).applyQuaternion(W).add(P); c.B.copy(c.b).applyQuaternion(W).add(P); }, up3 = l => { const r = l.v.rig; cap(r, l.up); cap(r, l.lo); cap(r, l.en); };
/** leva a junta do meio e a ponta para novas posições mantendo o tamanho dos ossos; a mão acompanha o antebraço */
function bend(l, m, e) {
  const r = l.v.rig, i = l.i, T = r.P[i + 2].clone().add(e), pole = r.P[i + 1].clone().add(m), w0 = r.W[i + 1].clone(); const L = r.off[i + 1].length() + r.off[i + 2].length(); { const d = T.clone().sub(r.P[i]), n = d.length(); if (n > L * .995) T.copy(r.P[i]).addScaledVector(d, L * .995 / n); }
  r.ik(i, T, 1, pole); if (l.arm || !l.hold) r.W[i + 2].premultiply(qk.copy(w0).invert().premultiply(r.W[i + 1])); up3(l);
}
/** soma o empurrão de um contato: n sai do obstáculo, d é quanto entrou */
function push(l, part, s, n, d, M, E) {
  if (part === 'up') { M.addScaledVector(n, d / Math.max(.35, s) * 1.05); if (!l.hold) E.addScaledVector(n, d * .35); return; }
  if (part === 'en') s = 1; const k = d / ((1 - s) * (1 - s) + s * s); if (l.hold) { M.addScaledVector(n, d * Math.min(3, 1 / Math.max(.3, 1 - s))); return; } M.addScaledVector(n, k * (1 - s) * 1.1); E.addScaledVector(n, k * (part === 'en' ? 1 : s) + (s < .5 && part !== 'en' ? d * .3 : 0));
}
const strong = (l, o) => { const v = l.v, A = v.s.act; if (!A || A.k !== 'str' || A.feint) return 0; const s = A.s, T = A.t * A.sp, leg = s.limb === 'foot' || s.limb === 'knee'; if (leg === l.arm) return 0; if ((A.arm || v.side(A.side)) !== l.q) return 0; if (T < s.hit * .35 || T > s.hit + .20) return 0; const b = o?.s.block; return b && ((b === 1 && s.tgt === 'head') || (b === 2 && s.tgt === 'body')) ? .5 : 1; };
/** a, b: lutadores com pose pronta. o.solo: só corpo próprio */
export function settle(a, b, F, dt, o = {}) {
  const act = v => v && v.b.root.visible && v.rig && v.mode !== 'rag' && v.mode !== 'show' && v.mode !== 'stool', A = [a, b].filter(act); if (!A.length) return; const all = []; for (const v of [a, b]) if (v) { limbs(v); for (const l of v.ctl) if (l.arm) { l.r0 ??= l.en.r; l.en.r = l.r0 * (1 - (v.dz ? .36 * (v.open?.[l.q] || 0) : 0)); } /* mão aberta é mais fina que o punho */ v.px.up(v.rig); for (const l of v.ctl) cap(v.rig, l.en); }
  if (A.length === 2 && !o.solo) apart(a, b, F, dt);
  for (const v of A) { const w = v === a ? b : a, G = v.mode === 'gr'; for (const l of v.ctl) { const r = v.rig, i = l.i; l.o = w; l.m0.copy(r.P[i + 1]); l.e0.copy(r.P[i + 2]); l.st = strong(l, w); const f = v.mode === 'stand' && v.sta.ft?.[l.q], kick = !l.arm && l.st || (!l.arm && v.s.act?.k === 'str' && v.s.act.s.limb === 'foot' && v.side(v.s.act.side) === l.q); l.kick = kick; l.hold = !l.arm && !kick && (v.mode === 'stand' || v.mode === 'cl' || v.mode === 'up'); l.free = v.hug?.[l.k] || 0; l.tt = v.dz ? v.tt?.[l.k] || 0 : 0; /* pegada apertada: o membro passa espremido entre os corpos */ void f; const k = Math.exp(-dt * (l.st ? 26 : G ? 9 : 13)); l.M.multiplyScalar(k); l.E.multiplyScalar(k); if (l.M.lengthSq() + l.E.lengthSq() > 1e-7) bend(l, l.M, l.hold ? V() : l.E); all.push(l); } }
  const N = o.it || 5; for (let it = 0; it < N; it++) {
    let any = 0; for (const l of all) {
      const v = l.v, w = l.o, M = V(), E = V(); let hit = 0; const test = (c, part, d, tol, wt, f) => { if (c === d) return; const ls = closest(c.A, c.B, d.A, d.B), p = c.r + d.r - tol - ls; if (p <= 0) return; if (f && !f(cp.s, cp.t)) return; hit = 1; push(l, part, cp.s, cp.n, Math.min(p, .12) * wt, M, E); };
      // corpo próprio
      if (l.arm) { for (const c of v.trunk) { const h = c.k === 'H'; test(l.lo, 'lo', c, h ? .010 : .018, 1); test(l.en, 'en', c, h ? .012 : .010, 1); test(l.up, 'up', c, h ? .02 : .05, .8, s => s > .55); } const m = v.ctl[l.k === 'al' ? 1 : 0], wt = l.st ? 0 : m.st ? 1 : .55; if (wt) for (const c of [m.lo, m.en]) { test(l.lo, 'lo', c, .012, wt); test(l.en, 'en', c, .006, wt); } for (const g of [v.ctl[2], v.ctl[3]]) for (const c of [g.up, g.lo]) { test(l.lo, 'lo', c, .02, 1); test(l.en, 'en', c, .012, 1); } }
      else { const m = v.ctl[l.k === 'll' ? 3 : 2], wt = l.kick ? 1 : m.kick ? 0 : .55; if (wt) { for (const c of [m.lo, m.en]) { test(l.lo, 'lo', c, .012, wt); test(l.en, 'en', c, .008, wt); } test(l.lo, 'lo', m.up, .03, wt, s => s > .25); if (v.mode !== 'gr') test(l.up, 'up', m.lo, .03, wt * .6, s => s > .5); } if (v.mode === 'gr') for (const c of v.trunk) if (c.k === 'T') test(l.lo, 'lo', c, .03, 1, s => s > .3); }
      // rival
      if (w && !o.solo) {
        const G = v.mode === 'gr', fr = l.free; for (const c of w.trunk) { const h = c.k === 'H', t = (l.st && l.arm ? .016 : .010) + l.tt; test(l.lo, 'lo', c, t + fr * .012, 1); test(l.en, 'en', c, t, 1); test(l.up, 'up', c, .025 + fr * .02 + l.tt, 1, s => s > (G ? .3 : .45)); void h; }
        for (const m of w.ctl) { let wt = .5; if (l.arm && m.arm) wt = l.st > m.st ? (l.st === 1 ? 0 : .5) : m.st > l.st ? (m.st === 1 ? 1 : .5) : .5; else if (l.arm) wt = m.st || !act(w) ? 1 : m.hold ? 1 : .7; else if (m.arm) wt = l.st || !act(w) ? 0 : l.hold ? 0 : .3; else wt = l.kick ? 1 : m.kick ? 0 : .5; if (!act(w)) wt = 1; if (!wt) continue; const mu = m.up, ml = m.lo, me = m.en, tl = (l.arm && m.arm ? .008 : .014) + Math.max(l.tt, m.tt || 0); for (const c of [ml, me, mu]) { test(l.lo, 'lo', c, tl, wt, c === mu ? (s, t) => t > .25 : null); test(l.en, 'en', c, tl * .7, wt, c === mu ? (s, t) => t > .2 : null); test(l.up, 'up', c, tl + .008, wt, (s, t) => s > .3 && (c !== mu || t > .3)); } }
      }
      // lona e grade
      const r = v.rig, i = l.i; if (l.arm || !l.hold) { for (const [c, part] of [[l.en, 'en'], [l.lo, 'lo']]) for (const [p, s] of [[c.A, 0], [c.B, 1]]) { if (part === 'en' && l.arm && s) continue; const d = c.r * (part === 'lo' && !s ? .8 : 1) - p.y; if (d > .002) { hit = 1; push(l, part, part === 'en' ? 1 : s, Y, d, M, E); } } const R = r.P[i + 1]; if (R.x * R.x + R.z * R.z > 11) for (const n of WALL) for (const [c, part] of [[l.en, 'en'], [l.lo, 'lo']]) { const d = c.B.dot(n) + c.r - AP; if (d > 0) { hit = 1; push(l, part, 1, n1.copy(n).negate(), d, M, E); } if (part === 'lo') { const g = c.A.dot(n) + c.r - AP; if (g > 0) { hit = 1; push(l, part, 0, n1.copy(n).negate(), g, M, E); } } } }
      if (!hit) continue; any = 1; M.clampLength(0, .14); E.clampLength(0, .12); if (l.hold) E.set(0, 0, 0); bend(l, M, E);
    } if (!any) break;
  }
  for (const l of all) { const r = l.v.rig, i = l.i; l.M.subVectors(r.P[i + 1], l.m0).clampLength(0, .34); l.E.subVectors(r.P[i + 2], l.e0).clampLength(0, .34); }
  for (const v of A) { v.rig.fk(); v.rig.apply(); }
}
/** em pé, tronco e cabeça não se atravessam: cada um cede metade inclinando a coluna */
function apart(a, b, F, dt) {
  const st = v => (v.mode === 'stand' || v.mode === 'cl') && !v.dz; for (const v of [a, b]) { v.bk ||= V(); v.bk.multiplyScalar(Math.exp(-dt * 9)); } if (!st(a) && !st(b)) return; const go = (v, d) => { if (d.lengthSq() < 1e-8) return; const r = v.rig, h = .42 * v.k, ax = n1.set(d.z, 0, -d.x), l = ax.length(); if (l < 1e-5) return; r.spin(SI.spine_01, qk.setFromAxisAngle(ax.divideScalar(l), clamp(l / h, 0, .5))); v.px.up(r); for (const q of v.ctl) cap(r, q.en); }; if (st(a)) go(a, a.bk); if (st(b)) go(b, b.bk);
  for (let it = 0; it < 3; it++) { let dm = .008, n = null; for (const c of a.trunk) for (const d of b.trunk) { const l = closest(c.A, c.B, d.A, d.B), p = c.r + d.r - l; if (p > dm) { dm = p; n = n2.copy(cp.n); } } if (!n) break; n.y = 0; if (n.lengthSq() < 1e-4) n.set(a.s.x - b.s.x, 0, a.s.z - b.s.z); n.normalize(); const wa = st(a) ? st(b) ? .5 : 1 : 0; d1.copy(n).multiplyScalar(dm * 1.1 * wa); if (wa) { a.bk.add(d1); go(a, d1.clone()); } d1.copy(n).multiplyScalar(-dm * 1.1 * (1 - wa)); if (wa < 1) { b.bk.add(d1); go(b, d1.clone()); } a.bk.clampLength(0, .2); b.bk.clampLength(0, .2); }
}
