// Contato: nenhum braço ou perna atravessa corpo. Roda depois que os dois têm pose e empurra cada membro para fora de troncos, cabeças,
// outros membros, lona e grade. Guarda o desvio de um quadro para o outro: sai na hora, volta devagar, nunca treme.
import * as THREE from 'three'; import { closest, cp } from './proxy.js'; import { SI, PARENT } from './pose.js'; import { clamp } from '../core/rng.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), KEY = ['al', 'ar', 'll', 'lr'], Y = V(0, 1, 0), WALL = Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + Math.PI / 8; return V(Math.cos(a), 0, Math.sin(a)); }), AP = 4.70;
const n1 = V(), n2 = V(), d1 = V(), qk = new THREE.Quaternion();
/** membros de um lutador, com suas cápsulas e o desvio guardado */
function limbs(v) {
  if (v.ctl) return v.ctl; const C = v.px.caps, r = v.b.rest; v.trunk = C.filter(c => c.k === 'T' || c.k === 'H'); return v.ctl = KEY.map(k => { const arm = k[0] === 'a', q = k[1], i = SI[(arm ? 'upperarm_' : 'thigh_') + q], up = C.find(c => c.s === i), lo = C.find(c => c.s === i + 1); let en; if (arm) en = C.find(c => c.k === 'F' && c.side === q); else { const f = r['foot_' + q], b = r['ball_' + q]; en = { s: i + 2, k: 'S', side: q, a: V(0, -.035, -.01), b: b.h.clone().sub(f.h).add(V(0, .012, .01)), r: .040, A: V(), B: V() }; } return { v, k, arm, q, i, up, lo, en, M: V(), E: V(), m0: V(), e0: V(), ua: V(), na: V(), tw: 0, rt: 0, lim: false, oM: V(), oE: V(), w0: [0, 1, 2].map(() => new THREE.Quaternion()), w1: [0, 1, 2].map(() => new THREE.Quaternion()), wt: 1, hold: 0, res: 0 }; });
}
const cap = (r, c) => { const P = r.P[c.s], W = r.W[c.s]; c.A.copy(c.a).applyQuaternion(W).add(P); c.B.copy(c.b).applyQuaternion(W).add(P); }, up3 = l => { const r = l.v.rig; cap(r, l.up); cap(r, l.lo); cap(r, l.en); };
const fa = V(), fb = V(), fm = new THREE.Matrix4(), q0 = new THREE.Quaternion(), ql = new THREE.Quaternion(), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
/** giro que leva um osso e a normal do plano da dobra de antes (x0, n0) para os de agora (x1, n1): o eixo da dobradiça vai junto com o plano */
function carry(x0, n0, x1, n1, out) { const f = (x, n, q) => { fa.copy(n).addScaledVector(x, -n.dot(x)).normalize(); fb.crossVectors(x, fa); return q.setFromRotationMatrix(fm.makeBasis(x, fa, fb)); }; f(x0, n0, q0).invert(); return f(x1, n1, out).multiply(q0); }
/** o que a animação pediu para o braço neste quadro: rumo do osso do braço (ua) e normal do plano da dobra (na). Braço reto: vale o eixo da dobradiça do osso */
function plane(l) { const r = l.v.rig, i = l.i, S = r.P[i], n = l.na; l.ua.subVectors(l.m0, S).normalize(); n.crossVectors(l.ua, n2.subVectors(l.e0, l.m0).normalize()); const s = n.length(); fa.set(0, l.q === 'l' ? -1 : 1, 0).applyQuaternion(q0.copy(r.fix[i]).invert()).applyQuaternion(r.W[i]); if (s > 1e-4) n.divideScalar(s).lerp(fa, 1 - sm((s - .03) / .12)); else n.copy(fa); n.addScaledVector(l.ua, -n.dot(l.ua)).normalize(); }
/** quanto o braço girou em volta de si mesmo (torção do úmero) em relação ao pedido: u = rumo do braço agora, n = normal do plano da dobra agora. Deixa em fa a normal pedida levada para o rumo de agora */
function twist(l, u, n) { fa.copy(l.na).applyQuaternion(qk.setFromUnitVectors(l.ua, u)); fa.addScaledVector(u, -fa.dot(u)).normalize(); return Math.atan2(u.dot(fb.crossVectors(fa, n)), fa.dot(n)); }
/** o contato afasta o braço no máximo 55 graus do rumo pedido e torce o úmero no máximo 60 graus além do pedido, a 600 graus por segundo. Sem isso, um empurrão grande virava o braço do avesso (cotovelo para cima do ombro, antebraço pendurado); o que não cabe fica para o punho */
const TH = .96, TW = 1.05, TWV = 10.5, straight = s => sm((s - .05) / .25);
/** leva a junta do meio e a ponta para novas posições mantendo o tamanho dos ossos; a mão acompanha o antebraço.
    Cotovelo e joelho só dobram no próprio eixo: quando o empurrão muda o plano da dobra, braço e antebraço giram juntos em volta de si mesmos
    (é o ombro ou o quadril que roda), em vez de o antebraço dobrar de lado. Membro quase reto não roda: o empurrão de lado leva a ponta, não o cotovelo.
    Na luta em pé o braço tem limite (TH, TW): não se afasta nem torce além do que um ombro aguenta a partir da pose pedida. */
function bend(l, m, e) {
  const r = l.v.rig, W = r.W, i = l.i, S = r.P[i], B = r.P[i + 1], C = r.P[i + 2], L1 = r.off[i + 1].length(), L2 = r.off[i + 2].length();
  const u0 = B.clone().sub(S).normalize(), l0 = C.clone().sub(B).normalize(), n0 = u0.clone().cross(l0), s0 = n0.length(); if (s0 < 1e-3) { n0.set(l.arm ? 0 : 1, l.arm ? (l.q === 'l' ? -1 : 1) : 0, 0).applyQuaternion(q0.copy(r.fix[i]).invert()).applyQuaternion(W[i]); n0.addScaledVector(u0, -n0.dot(u0)).normalize(); } else n0.divideScalar(s0);
  const dir = C.clone().add(e).sub(S); let d = dir.length(); if (d < 1e-5) return; dir.divideScalar(d); d = clamp(d, Math.abs(L1 - L2) + .02, (L1 + L2) * .995);
  const pv = B.clone().sub(S); pv.addScaledVector(dir, -pv.dot(dir)); if (pv.lengthSq() < 1e-6) pv.crossVectors(dir, n0); pv.normalize(); const p1 = B.clone().add(m).sub(S); p1.addScaledVector(dir, -p1.dot(dir));
  if (p1.lengthSq() > 1e-8) { p1.normalize(); const c = pv.dot(p1), a = Math.atan2(dir.dot(fa.crossVectors(pv, p1)), c); /* pedido de atravessar a linha ombro-punho não vira o braço do avesso: some aos poucos */ pv.applyAxisAngle(dir, a * sm((s0 - .10) / .30) * sm((1 + c) * 2)); }
  const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), nB = S.clone().addScaledVector(dir, L1 * ca).addScaledVector(pv, L1 * sa), nC = S.clone().addScaledVector(dir, d), n1 = pv.clone().cross(dir).normalize();
  if (l.lim) {
    const u = nB.clone().sub(S).normalize(); if (u.dot(l.ua) < Math.cos(TH)) { fa.crossVectors(l.ua, u); if (fa.lengthSq() < 1e-8) fa.copy(l.na); u.copy(l.ua).applyAxisAngle(fa.normalize(), TH); nB.copy(S).addScaledVector(u, L1); }
    const f = nC.clone().sub(nB); if (f.lengthSq() < 1e-8) f.copy(l0); f.normalize(); const nd = u.clone().cross(f), s = nd.length();
    if (s > 1e-3) { nd.divideScalar(s); const w = straight(s), t = twist(l, u, nd) * w, lo = Math.max(-TW, l.tw - l.rt), hi = Math.min(TW, l.tw + l.rt), c = t < lo ? lo : t > hi ? hi : t;
      if (c !== t) { nd.copy(fa).applyAxisAngle(u, c / w); const a = f.dot(u); f.copy(u).multiplyScalar(a).addScaledVector(fa.crossVectors(nd, u), s); } /* o antebraço roda em volta do braço até o plano permitido; a dobra do cotovelo fica a mesma */
      n1.copy(nd); }
    nC.copy(nB).addScaledVector(f, L2);
  }
  W[i].premultiply(carry(u0, n0, nB.clone().sub(S).normalize(), n1, qk)); carry(l0, n0, nC.clone().sub(nB).normalize(), n1, ql); W[i + 1].premultiply(ql); if (l.arm || !l.hold) W[i + 2].premultiply(ql); B.copy(nB); C.copy(nC); up3(l);
}
/** soma o empurrão de um contato: n sai do obstáculo, d é quanto entrou */
function push(l, part, s, n, d, M, E) {
  if (part === 'up') { M.addScaledVector(n, d / Math.max(.35, s) * 1.05); if (!l.hold) E.addScaledVector(n, d * .35); return; }
  if (part === 'en') s = 1; const k = d / ((1 - s) * (1 - s) + s * s); if (l.hold) { M.addScaledVector(n, d * Math.min(3, 1 / Math.max(.3, 1 - s))); return; } M.addScaledVector(n, k * (1 - s) * 1.1); E.addScaledVector(n, k * (part === 'en' ? 1 : s) + (s < .5 && part !== 'en' ? d * .3 : 0));
}
const grab = (l, w) => { for (let j = 0; j < 3; j++) w[j].copy(l.v.rig.W[l.i + j]); }, lay = (l, w) => { const r = l.v.rig; for (let j = 0; j < 3; j++) r.W[l.i + j].copy(w[j]); for (let j = 1; j < 3; j++) r.P[l.i + j].copy(r.off[l.i + j]).applyQuaternion(r.W[l.i + j - 1]).add(r.P[l.i + j - 1]); up3(l); };
const strong = (l, o) => { const v = l.v, A = v.s.act; if (!A || A.k !== 'str' || A.feint) return 0; const s = A.s, T = A.t * A.sp, leg = s.limb === 'foot' || s.limb === 'knee'; if (leg === l.arm) return 0; if ((A.arm || v.side(A.s.arm || A.side)) !== l.q) return 0; if (T < s.hit * .35 || T > s.hit + .20) return 0; const b = o?.s.block; return b && ((b === 1 && s.tgt === 'head') || (b === 2 && s.tgt === 'body')) ? .5 : 1; };
/** a, b: lutadores com pose pronta. o.solo: só corpo próprio */
export function settle(a, b, F, dt, o = {}) {
  const act = v => v && v.b.root.visible && v.rig && v.mode !== 'rag' && v.mode !== 'show' && v.mode !== 'stool', A = [a, b].filter(act); for (const v of [a, b]) if (v?.ctl && !act(v)) for (const l of v.ctl) l.tw = 0; if (!A.length) return; const all = []; for (const v of [a, b]) if (v) { limbs(v); for (const l of v.ctl) if (l.arm) { l.r0 ??= l.en.r; l.en.r = l.r0 * (1 - (v.dz ? .36 * (v.open?.[l.q] || 0) : 0)); } /* mão aberta é mais fina que o punho */ v.px.up(v.rig); for (const l of v.ctl) cap(v.rig, l.en); }
  if (A.length === 2 && !o.solo) apart(a, b, F, dt);
  for (const v of A) { const w = v === a ? b : a, G = v.mode === 'gr'; for (const l of v.ctl) { const r = v.rig, i = l.i; l.o = w; l.m0.copy(r.P[i + 1]); l.e0.copy(r.P[i + 2]); l.lim = l.arm && v.mode === 'stand'; /* só na luta em pé: agarrado e no chão a pose já vem com os limites da posição */ if (l.lim) { plane(l); l.rt = TWV * dt; } else l.tw = 0; l.st = strong(l, w); const f = v.mode === 'stand' && v.sta.ft?.[l.q], kick = !l.arm && l.st || (!l.arm && v.s.act?.k === 'str' && (v.s.act.s.limb === 'foot' || (v.s.act.s.limb === 'knee' && v.mode === 'stand')) && v.side(v.s.act.side) === l.q) || (!l.arm && v.mode === 'stand' && v.sta.gh?.q === l.q) /* chute cortado: a perna ainda está no ar */; l.kick = kick; { const ac = v.s.act, ret = kick && ac?.k === 'str' && ac.s.tgt === 'leg' && ac.t * ac.sp > ac.s.hit + .05 /* só o chute baixo: o alto fica por cima do ombro de quem entra e baixa */; l.pas = kick && !ac; /* chute cortado descendo: perna solta, não fica presa em cima da perna do rival */
      /* o rival entrou no bote por dentro do chute que já voltava: a perna ficava presa atrás do corpo dele e soltava de uma vez (40 cm num quadro). Agora, se o contato segura o pé mais de uns 15 cm, ele vai deixando de segurar e a perna volta macia */ l.thru = ret && (l.thru > 0 || w?.s?.act?.k === 'td') ? Math.max(l.thru || 0, sm((l.E.length() - .15) / .12)) : 0; } if (!kick && l.sl) { l.sl.clear(); l.se?.clear(); } l.hold = !l.arm && !kick && (v.mode === 'stand' || v.mode === 'cl' || v.mode === 'up'); l.free = v.hug?.[l.k] || 0; l.tt = v.dz ? v.tt?.[l.k] || 0 : 0; /* pegada apertada: o membro passa espremido entre os corpos */ void f; const k = Math.exp(-dt * (l.st ? 26 : G ? 9 : 13)); l.M.multiplyScalar(k); l.E.multiplyScalar(k); all.push(l); } }
  const G2 = A.length === 2 && !o.solo && a.mode === 'gr' && b.mode === 'gr', dev = l => { const r = l.v.rig, i = l.i; l.M.subVectors(r.P[i + 1], l.m0).clampLength(0, .34); l.E.subVectors(r.P[i + 2], l.e0).clampLength(0, .34); if (l.lim) { const u = d1.subVectors(r.P[i + 1], r.P[i]).normalize(), n = n2.subVectors(r.P[i + 2], r.P[i + 1]).normalize(); n.crossVectors(u, n); const s = n.length(); l.tw = s > 1e-3 ? clamp(twist(l, u, n.divideScalar(s)) * straight(s), -TW, TW) : 0; } };
  const solve = N => { for (const l of all) l.res = 0; for (let it = 0; it < N; it++) {
    let any = 0; for (const l of all) {
      const v = l.v, w = l.o, M = V(), E = V(); let hit = 0; const test = (c, part, d, tol, wt, f, sd) => { if (c === d) return; const ls = closest(c.A, c.B, d.A, d.B); let p = c.r + d.r - tol - ls;
        /* perna que chuta contra a perna do rival: fica do lado por onde bateu. Sem isso, com a perna-alvo andando no quadro do impacto, o pé atravessava a canela e saltava para o outro lado */
        if (sd) { const g = sd.get(d); if (g && cp.n.dot(g) < 0) { p = c.r + d.r - tol + ls; if (p > (l.pas ? .14 : .32)) { sd.delete(d); return; } cp.n.negate(); } else if (p > 0) { if (g) g.copy(cp.n); else sd.set(d, cp.n.clone()); } }
        if (p <= 0) return; if (f && !f(cp.s, cp.t)) return; hit = 1; push(l, part, cp.s, cp.n, Math.min(p, .12) * wt, M, E); };
      // corpo próprio
      if (l.arm) { for (const c of v.trunk) { const h = c.k === 'H'; test(l.lo, 'lo', c, h ? .010 : .018, 1); test(l.en, 'en', c, h ? .012 : .010, 1); test(l.up, 'up', c, h ? .02 : .05, .8, s => s > .55); } const m = v.ctl[l.k === 'al' ? 1 : 0], wt = l.st ? 0 : m.st ? 1 : .55; if (wt) for (const c of [m.lo, m.en]) { test(l.lo, 'lo', c, .012, wt); test(l.en, 'en', c, .006, wt); } for (const g of [v.ctl[2], v.ctl[3]]) for (const c of [g.up, g.lo]) { test(l.lo, 'lo', c, .02, 1); test(l.en, 'en', c, .012, 1); } }
      else { const m = v.ctl[l.k === 'll' ? 3 : 2], wt = l.kick ? 1 : m.kick ? 0 : .55; if (wt) { for (const c of [m.lo, m.en]) { test(l.lo, 'lo', c, .012, wt); test(l.en, 'en', c, .008, wt); } test(l.lo, 'lo', m.up, .03, wt, s => s > .25); if (v.mode !== 'gr') test(l.up, 'up', m.lo, .03, wt * .6, s => s > .5); } if (v.mode === 'gr') for (const c of v.trunk) if (c.k === 'T') test(l.lo, 'lo', c, .03, 1, s => s > .3); }
      // rival
      if (w && !o.solo) {
        const G = v.mode === 'gr', fr = l.free, tw = 1 - (l.thru || 0); for (const c of w.trunk) { const h = c.k === 'H', t = (l.st && l.arm ? .016 : .010) + l.tt; test(l.lo, 'lo', c, t + fr * .012, tw); test(l.en, 'en', c, t, tw); test(l.up, 'up', c, .025 + fr * .02 + l.tt, tw, s => s > (G ? .3 : .45)); void h; }
        for (const m of w.ctl) { let wt = .5; if (l.arm && m.arm) wt = l.st > m.st ? (l.st === 1 ? 0 : .5) : m.st > l.st ? (m.st === 1 ? 1 : .5) : .5; else if (l.arm) wt = m.st || !act(w) ? 1 : m.hold ? 1 : .7; else if (m.arm) wt = l.st || !act(w) ? 0 : l.hold ? 0 : .3; else wt = l.kick ? (m.kick ? .5 : 1) : m.kick ? 0 : .5 /* duas pernas no ar: cada uma cede metade */; if (!act(w)) wt = 1; if (l.thru) wt *= 1 - l.thru; if (m.thru) wt *= 1 - m.thru; /* a perna que o contato largou também não empurra os braços e as pernas do rival */ if (!wt) continue; const sl = l.kick && !m.arm ? l.sl ||= new Map() : null, se = sl && (l.se ||= new Map()), mu = m.up, ml = m.lo, me = m.en, tl = (l.arm && m.arm ? .008 : .014) + Math.max(l.tt, m.tt || 0); for (const c of [ml, me, mu]) { test(l.lo, 'lo', c, tl, wt, c === mu ? (s, t) => t > .25 : null, sl); test(l.en, 'en', c, tl * .7, wt, c === mu ? (s, t) => t > .2 : null, se); test(l.up, 'up', c, tl + .008, wt, (s, t) => s > .3 && (c !== mu || t > .3)); } }
      }
      // lona e grade
      const r = v.rig, i = l.i; if (l.arm || !l.hold) { for (const [c, part] of [[l.en, 'en'], [l.lo, 'lo']]) for (const [p, s] of [[c.A, 0], [c.B, 1]]) { if (part === 'en' && l.arm && s) continue; const d = c.r * (part === 'lo' && !s ? .8 : 1) - p.y; if (d > .002) { hit = 1; push(l, part, part === 'en' ? 1 : s, Y, d, M, E); } } const R = r.P[i + 1]; if (R.x * R.x + R.z * R.z > 11) for (const n of WALL) for (const [c, part] of [[l.en, 'en'], [l.lo, 'lo']]) { const d = c.B.dot(n) + c.r - AP; if (d > 0) { hit = 1; push(l, part, 1, n1.copy(n).negate(), d, M, E); } if (part === 'lo') { const g = c.A.dot(n) + c.r - AP; if (g > 0) { hit = 1; push(l, part, 0, n1.copy(n).negate(), g, M, E); } } } }
      if (!hit) continue; any = 1; if (it === N - 1) l.res = M.length() + E.length(); M.clampLength(0, .14); E.clampLength(0, .12); if (l.hold) E.set(0, 0, 0); bend(l, M, E);
    } if (!any) break;
  } };
  if (G2) for (const l of all) grab(l, l.w0); for (const l of all) if (l.M.lengthSq() + l.E.lengthSq() > 1e-7) bend(l, l.M, l.hold ? V() : l.E); solve(o.it || 5); for (const l of all) dev(l); if (G2) untie(a, all, dt, solve, dev);
  for (const v of A) { v.rig.fk(); v.rig.apply(); }
}
/** agarrados, um membro pode ficar preso do lado errado do outro. De tempos em tempos resolve tudo outra vez a partir da pose pedida;
    se dá para ficar bem mais perto dela, troca de solução e o membro atravessa o caminho em poucos quadros, uma vez só */
function untie(a, all, dt, solve, dev) {
  const T = a.tie ||= { n: 0, w: 0, cd: 0 }; T.cd -= dt; const cost = l => (l.M.length() + l.E.length()) * (l.arm ? .8 : 1) + l.res * 2;
  if (T.w <= 0 && T.cd <= 0 && ++T.n % 5 === 0) {
    const was = all.map(l => { grab(l, l.w1); return { M: l.M.clone(), E: l.E.clone(), c: cost(l) }; }); for (const l of all) lay(l, l.w0); solve(8); let sum = 0, top = 0; all.forEach((l, k) => { dev(l); const g = was[k].c - cost(l); sum += g; top = Math.max(top, g); });
    if (sum > .10 && top > .09) { all.forEach((l, k) => { l.oM.subVectors(was[k].M, l.M); l.oE.subVectors(was[k].E, l.E); }); T.w = 1; T.cd = .35; T.c = (T.c || 0) + 1; } else all.forEach((l, k) => { l.M.copy(was[k].M); l.E.copy(was[k].E); lay(l, l.w1); });
  }
  if (T.w > 0) { T.w -= dt / .24; const w = Math.max(0, T.w), e = w * w * (3 - 2 * w); if (e > 0) for (const l of all) if (l.oM.lengthSq() + l.oE.lengthSq() > 1e-6) bend(l, l.oM.clone().multiplyScalar(e), l.oE.clone().multiplyScalar(e)); }
}
/** em pé, tronco e cabeça não se atravessam: cada um cede metade inclinando a coluna */
function apart(a, b, F, dt) {
  const sh = 1 - Math.max(a.sh?.w || 0, b.sh?.w || 0); /* no bote o ombro encosta no quadril: quem cuida do espaço é a pose da queda */
  const st = v => (v.mode === 'stand' || v.mode === 'cl') && !v.dz; for (const v of [a, b]) { v.bk ||= V(); v.bk.multiplyScalar(Math.exp(-dt * 9)); } if (!st(a) && !st(b)) return; const go = (v, d) => { if (d.lengthSq() < 1e-8) return; const r = v.rig, h = .42 * v.k, ax = n1.set(d.z, 0, -d.x), l = ax.length(); if (l < 1e-5) return; r.spin(SI.spine_01, qk.setFromAxisAngle(ax.divideScalar(l), clamp(l / h, 0, .5))); v.px.up(r); for (const q of v.ctl) cap(r, q.en); }; if (st(a)) go(a, a.bk); if (st(b)) go(b, b.bk);
  for (let it = 0; it < 3; it++) { let dm = .008, n = null; for (const c of a.trunk) for (const d of b.trunk) { const l = closest(c.A, c.B, d.A, d.B), p = (c.r + d.r - l) * sh; if (p > dm) { dm = p; n = n2.copy(cp.n); } } if (!n) break; n.y = 0; if (n.lengthSq() < 1e-4) n.set(a.s.x - b.s.x, 0, a.s.z - b.s.z); n.normalize(); const wa = st(a) ? st(b) ? .5 : 1 : 0; d1.copy(n).multiplyScalar(dm * 1.1 * wa); if (wa) { a.bk.add(d1); go(a, d1.clone()); } d1.copy(n).multiplyScalar(-dm * 1.1 * (1 - wa)); if (wa < 1) { b.bk.add(d1); go(b, d1.clone()); } a.bk.clampLength(0, .2); b.bk.clampLength(0, .2); }
}
const u0 = V(), n0 = V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
/** última passada: cotovelo, joelho, mão, pé e cabeça nunca trocam de lado de um quadro para o outro; o que mudou demais chega em alguns quadros */
export function steady(v, dt) {
  const r = v.rig, W = r.W, P = r.P, on = v.mode === 'stand' || v.mode === 'cl' || v.mode === 'gr' || v.mode === 'up'; limbs(v); let M = v.mem; const fresh = !M; if (fresh) M = v.mem = { l: v.ctl.map(() => ({ n: V(), u: V(), q: new THREE.Quaternion(), w: new THREE.Quaternion() })), h: new THREE.Quaternion(), hy: V(0, 0, 1) }; const lim = on && !fresh && !M.cut; M.cut = 0; let ch = 0;
  // cabeça em relação ao peito
  { const q = qa.copy(W[3]).invert().multiply(W[5]), a = M.h.angleTo(q), m = 21 * dt; if (lim && a > m) { M.h.rotateTowards(q, m); W[5].copy(W[3]).multiply(M.h); W[4].copy(W[3]).slerp(W[5], .5); r.fk(4); ch = 1; } else M.h.copy(q); }
  v.ctl.forEach((l, k) => {
    const c = M.l[k], i = l.i, S = P[i], T = P[i + 2], u = u0.subVectors(T, S); if (u.lengthSq() < 1e-6) return; u.normalize(); const n = n0.set(l.arm ? 0 : 1, l.arm ? (l.q === 'l' ? -1 : 1) : 0, 0).applyQuaternion(qa.copy(r.fix[i]).invert()).applyQuaternion(W[i]); n.addScaledVector(u, -n.dot(u)); if (n.lengthSq() < 1e-5) return; n.normalize(); /* normal do plano em que o membro dobra */
    if (lim) { const p = c.n.applyQuaternion(qa.setFromUnitVectors(c.u, u)); p.addScaledVector(u, -p.dot(u)).normalize(); const a = Math.atan2(d1.crossVectors(p, n).dot(u), p.dot(n)), m = (l.arm ? 17 : 14) * dt; if (Math.abs(a) > m) { const q = qa.setFromAxisAngle(u, Math.sign(a) * m - a); W[i].premultiply(q); W[i + 1].premultiply(q); if (l.arm) W[i + 2].premultiply(q); n.applyQuaternion(q); r.fk(i); ch = 1; } }
    c.n.copy(n); c.u.copy(u); const e = W[i + 2], rel = qb.copy(W[i + 1]).invert().multiply(e); if (lim) { const m = 19 * dt, a = c.q.angleTo(rel), b = c.w.angleTo(e); if (a > m && b > m) { if (l.arm || a < b) { e.copy(W[i + 1]).multiply(c.q.clone().rotateTowards(rel, m)); } else e.copy(c.w.clone().rotateTowards(e, m)); ch = 1; } } c.w.copy(e); c.q.copy(qb.copy(W[i + 1]).invert().multiply(e));
  });
  // trava final: nenhuma junta gira mais rápido do que um corpo consegue
  if (!M.j) M.j = W.map(() => new THREE.Quaternion()); for (const l of v.ctl) for (const q of [0, 1]) { const i = l.i + q, p = PARENT[i], rel = qb.copy(W[p]).invert().multiply(W[i]), m = (l.arm ? q ? 34 : 25 : q ? 32 : 21) * dt; if (lim && M.jo && M.j[i].angleTo(rel) > m) { const d = qa.copy(W[i]).invert(); M.j[i].rotateTowards(rel, m); W[i].copy(W[p]).multiply(M.j[i]); d.premultiply(W[i]); /* o resto do membro acompanha */ for (let k = i + 1; k <= l.i + 2; k++) W[k].premultiply(d); ch = 1; } else M.j[i].copy(rel); } M.jo = 1;
  if (ch) { r.fk(); r.apply(); }
}
