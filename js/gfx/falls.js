// Como um lutador cai. A física (ragdoll.js) move o corpo; aqui fica o que os músculos fazem: pernas que cedem, corpo que tomba duro, mãos que buscam a lona.
import * as THREE from 'three'; import { SI } from './pose.js'; import { clamp } from '../core/rng.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const GROUP = [['spine_02', 'spine_03'], ['head'], ['upperarm_l', 'upperarm_r'], ['lowerarm_l', 'lowerarm_r'], ['thigh_l', 'thigh_r'], ['calf_l', 'calf_r'], ['foot_l', 'foot_r']];
// poses que o corpo procura enquanto cai (mesma descrição de fighter.js: quadril, bacia, coluna, mãos, cotovelos, pés, joelhos)
const SEAT = { hip: [0, .22, 0], pel: [-26, 0, 0], sp: [36, 0, 0], nk: [30, 0, 0], hl: [.40, .05, -.26], hr: [-.40, .05, -.26], el: [.6, .3, -.5], er: [-.6, .3, -.5], fl: [.20, .08, .62], fr: [-.18, .08, .54], kl: [.24, .55, .40], kr: [-.24, .55, .34] };
// um joelho no chão, dobrado sobre a barriga
const KNEEL = { hip: [0, .50, 0], pel: [22, 0, 0], sp: [46, 0, 0], nk: [26, 0, 0], hl: [.05, .60, .30], hr: [-.05, .58, .32], el: [.34, .54, .10], er: [-.34, .54, .10], fl: [.13, .08, .30], fr: [-.13, .07, -.42], kl: [.18, .47, .38], kr: [-.17, .06, -.01] };
// meio agachado, tronco em pé, braços abrindo para o equilíbrio
const DIP = { hip: [0, .52, -.12], pel: [4, 0, 0], sp: [16, 0, 0], nk: [6, 0, 0], hl: [.46, .62, .10], hr: [-.46, .62, .10], el: [.42, .80, -.12], er: [-.42, .80, -.12], fl: [.14, .08, .26], fr: [-.15, .08, -.10], kl: [.24, .46, .42], kr: [-.24, .46, .30] };
const CURL = { hip: [0, .42, 0], pel: [42, 0, 0], sp: [58, 0, 0], nk: [34, 0, 0], hl: [.05, .46, .32], hr: [-.05, .44, .34], el: [.32, .42, .16], er: [-.32, .42, .16], fl: [.14, .08, -.34], fr: [-.14, .08, -.38], kl: [.20, .06, .16], kr: [-.20, .06, .12] };
/** força por grupo, por 1/60 s: .1 rígido, .02 firme, .004 fraco, 0 solto. ordem: tronco, pescoço, braço, antebraço, coxa, canela, pé
 *  ar: chaves [tempo, forças] enquanto está caindo; chao: forças depois que o quadril chega; pose: o que procura no ar e no chão (null = a pose do golpe) */
export const FALL = {
  // acordado: os joelhos cedem, cai sentado e as mãos buscam a lona
  senta: { ar: [[0, [.05, .003, .003, .003, .020, .0004, .002]], [.14, [.05, .010, .020, .020, .035, .0006, .002]], [.6, [.04, .030, .030, .030, .040, .003, .004]]], chao: [.03, .04, .03, .03, .03, .03, .02], no: 'dip', em: 'seat', pin: 'heel' },
  // golpe no corpo: dobra sobre a barriga, os joelhos descem devagar
  corpo: { ar: [[0, [.05, .03, .06, .06, .010, .012, .004]], [.16, [.08, .04, .06, .06, .05, .05, .002]], [.6, [.08, .04, .06, .06, .06, .05, .002]]], chao: [.03, .03, .05, .05, .03, .03, .01], no: 'kneel', em: 'curl', pin: 'ball' },
  // a perna chutada some
  perna: { ar: [[0, [.06, .03, .010, .010, .03, .0006, .002]], [.2, [.06, .04, .03, .03, .06, .002, .002]]], chao: [.03, .04, .03, .03, .03, .03, .02], no: 'dip', em: 'seat', pin: 'heel' },
  // apagou: tudo solta de uma vez e desce no lugar
  desaba: { ar: [[0, [.045, .0010, .0020, .002, .007, .0035, .002]], [.32, [.025, .0004, .0006, .0006, .004, .002, .001]], [.8, [.002, .0002, .0002, .0002, .0003, .0002, .0005]]], chao: [.0008, .0002, .0002, .0002, .0002, .0002, .0005], no: 'sink', em: null, pin: 'heel' },
  // apagou em pé: o corpo trava e tomba inteiro, como uma tábua
  tabua: { ar: [[0, [.40, .08, .10, .10, .40, .30, .0004]], [.8, [.40, .06, .06, .06, .40, .30, .0004]]], chao: [.0010, .0002, .0004, .0004, .0010, .0010, .0005], no: 'stiff', em: null, pin: 'heel' },
  // já estava deitado quando a luta acabou: acordado, respirando na lona; ou apagado, largado do jeito que ficou
  chao: { ar: [[0, [.012, .010, .008, .008, .010, .010, .010]], [1, [.012, .010, .008, .008, .010, .010, .010]]], chao: [.012, .010, .008, .008, .010, .010, .010], no: null, em: null },
  dorme: { ar: [[0, [.0010, .0004, .0004, .0004, .0004, .0004, .0010]], [1, [.0010, .0004, .0004, .0004, .0004, .0004, .0010]]], chao: [.0010, .0004, .0004, .0004, .0004, .0004, .0010], no: null, em: null },
};
const lg = (a, b, k) => a <= 1e-6 && b <= 1e-6 ? 0 : Math.exp(Math.log(Math.max(a, 1e-5)) * (1 - k) + Math.log(Math.max(b, 1e-5)) * k);
/** começa a queda. e: { s golpe, side, tgt, dm, out: apagou, st: estilo } ; dir: de quem bateu para quem caiu; v: FighterView; g: Ragdoll já criado na pose do golpe */
export function begin(v, g, e, dir) {
  const p = clamp((e.dm || 7) / 7.5, .7, 1.9), id = e.s || '', T = e.tgt, s = (e.side === 'L' ? 1 : -1) * (v.s.south ? -1 : 1), rt = V(dir.z, 0, -dir.x), up = V(0, 1, 0), D = k => dir.clone().multiplyScalar(k), R = k => rt.clone().multiplyScalar(k), kick = /^hk/.test(id), hook = /hook|Hook|bow|spin/.test(id), upc = /^up/.test(id);
  const st = g.st = e.st || (e.out ? (v.rig.P[SI.pelvis].y / v.rig.leg > .98 /* só tomba duro quem estava em pé; agachado ou no bote, desaba */ && Math.random() < (kick ? .55 : hook ? .35 : .5) ? 'tabua' : 'desaba') : T === 'body' ? 'corpo' : T === 'leg' ? 'perna' : 'senta'); g.F = FALL[st]; g.con = !e.out; g.T = T; g.low = 0;
  const r = v.rig, leg = g.leg = r.leg; if (!g.F.pin) return; const fr = r.P[SI.foot_l].clone().sub(r.P[SI.foot_r]).dot(dir) < 0 ? 'l' : 'r'; g.pin(g.F.pin, st === 'tabua' ? '' : st === 'corpo' ? fr : st === 'perna' ? (s > 0 ? 'r' : 'l') : 'lr');
  // para onde o golpe manda o corpo: rt aponta para a direita de quem bate, s é o lado de onde o golpe veio
  if (st === 'tabua') { const w = (kick ? R(-1.15 * s).add(D(.35)) : hook ? D(.85).add(R(-.55 * s)) : D(1.15)).multiplyScalar(lerpP(p)); for (const b of g.b) b.v.addScaledVector(w, Math.max(0, b.x.y - .05)); g.hit('head', w.clone().multiplyScalar(.9), kick || hook ? up.clone().multiplyScalar(-5 * s) : rt.clone().multiplyScalar(4)); if (hook || kick) for (const b of g.b) b.w.addScaledVector(up, -1.1 * s); }
  else if (T === 'leg') { g.hit(s > 0 ? 'calf_l' : 'calf_r', R(-1.4 * s)); g.hit('pelvis', R(-.7 * s).add(D(.7)).add(V(0, -.4, 0))); g.hit('spine_02', R(-.6 * s).add(D(.7))); g.hit('spine_03', R(-.6 * s).add(D(.8))); g.hit('head', R(-.6 * s).add(D(.8))); for (const k of 'lr') g.hit('upperarm_' + k, R(-.6 * s).add(D(.7))); }
  else if (T === 'body') { g.hit('pelvis', D(.10).add(V(0, -.5, 0))); g.hit('head', D(-.7)); g.hit('spine_03', D(-.2)); for (const k of 'lr') { g.hit('thigh_' + k, D(-.1).add(V(0, -.3, 0))); g.hit('upperarm_' + k, D(-.2)); } }
  else {
    const o = st === 'desaba', h = kick ? R(-(o ? 2.4 : 3.2) * Math.min(p, 1.3) * s).add(D(.6)) : hook ? R(-(o ? 1.9 : 2.4) * Math.min(p, 1.3) * s).add(D(1.1)) : upc ? D(2.0 * p).add(V(0, 1.5, 0)) : D(2.6 * p).add(R(-.5 * s)), c = kick ? R(-(o ? .9 : 1.5) * p * s).add(D(.5)) : hook ? R(-(o ? .55 : .8) * p * s).add(D(.8 * p)) : upc ? D(1.2 * p).add(V(0, .5, 0)) : D(1.3 * p);
    g.hit('head', h, hook || kick ? up.clone().multiplyScalar(-12 * s) : rt.clone().multiplyScalar(8)); g.hit('spine_03', c, hook || kick ? up.clone().multiplyScalar(-3.5 * s) : rt.clone().multiplyScalar(2)); g.hit('spine_02', c.clone().multiplyScalar(.7)); g.hit('pelvis', c.clone().multiplyScalar(o ? .8 : .55)); for (const k of 'lr') { g.hit('upperarm_' + k, c.clone().multiplyScalar(.8)); g.hit('thigh_' + k, c.clone().multiplyScalar(.2)); }
  }
}
const lerpP = p => .82 + p * .22;
/** mesma pose para o canhoto */
const mir = S => { const o = {}; for (const k in S) { const s = k.length === 2 && 'lr'.includes(k[1]) && !['sp', 'nk'].includes(k) ? k[0] + (k[1] === 'l' ? 'r' : 'l') : k, p = S[k]; o[s] = k === 'pel' || k === 'sp' || k === 'nk' ? [p[0], -p[1], -p[2]] : [-p[0], p[1], p[2]]; } return o; };
/** guarda como metas as poses que o estilo usa, em rotações relativas */
function goals(v, g) {
  const r = v.rig, W = r.W.map(q => q.clone()), h = r.hip.clone(), Q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), v.s.yaw), keep = () => { r.W.forEach((q, i) => q.copy(W[i])); r.hip.copy(h); r.fk(); }, G = g.G = {}; const take = () => { g.setGoal(r); return g.goal; };
  G.hit = take(); for (const [n, S] of [['seat', SEAT], ['kneel', KNEEL], ['curl', CURL], ['dip', DIP]]) if (g.F.no === n || g.F.em === n || (n === 'dip' && g.F.no === 'sink')) { v.free(v.state(v.s.south ? mir(S) : S), Q, V()); G[n] = take(); keep(); }
  if (g.F.no === 'stiff') { G.stiff = {}; for (const k in G.hit) G.stiff[k] = G.hit[k].clone(); const I = new THREE.Quaternion(); for (const b of g.b) { if (/spine|calf|head/.test(b.n)) G.stiff[b.s].slerp(I, b.n === 'head' ? .4 : .62); if (/thigh/.test(b.n)) G.stiff[b.s].slerp(I, .55); if (/arm/.test(b.n)) G.stiff[b.s].slerp(I, /upper/.test(b.n) ? .35 : .22); } }
  if (g.F.no === 'sink') { G.sink = { ...G.hit }; for (const b of g.b) if (/thigh|calf/.test(b.n)) G.sink[b.s] = G.dip[b.s]; }
  g.goal = null;
}
/** um quadro: solta e firma os músculos conforme a queda anda */
export function muscles(v, g, dt) {
  if (!g.G) goals(v, g); const F = g.F, t = v.kdT, y = g.i('pelvis').x.y / g.leg, ty = g.i('spine_03').x.y / g.leg; const down = F === FALL.tabua ? ty < .55 : y < .42; g.low = clamp(g.low + (down ? dt / (g.con ? .30 : .16) : 0), 0, 1);
  let a = F.ar[0], b = a; for (const k of F.ar) if (k[0] <= t) a = k; b = F.ar[Math.min(F.ar.length - 1, F.ar.indexOf(a) + 1)]; const u = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 0; g.tone = 1; g.tones ||= {}; GROUP.forEach((L, i) => { const m = lg(lg(a[1][i], b[1][i], u), F.chao[i], g.low); for (const n of L) g.tones[n] = m; });
  // a tábua trava na pose do golpe e só endireita aos poucos: esticar os joelhos de uma vez empurrava a lona e jogava o corpo para o alto
  if (F === FALL.tabua) { const H = g.G.hit, E = g.G.stiff, k = sm(0, .9, t); g.goal ||= {}; for (const n in E) (g.goal[n] ||= new THREE.Quaternion()).copy(H[n]).slerp(E[n], k); if (g.pins) g.pk = clamp(g.pk - (ty < .75 || t > 1.3 ? dt / .12 : 0), 0, 1); return; }
  const A = g.G[F.no || 'hit'], B = g.G[F.em || 'hit']; if (A === B) g.goal = A; else { g.goal ||= {}; const k = sm(0, 1, g.low); for (const n in A) (g.goal[n] ||= new THREE.Quaternion()).copy(A[n]).slerp(B[n], k); }
  if (g.pins) g.pk = clamp(g.pk - (y < .40 || ty < y + .12 || t > 1.3 ? dt / .12 : 0), 0, 1);
}
