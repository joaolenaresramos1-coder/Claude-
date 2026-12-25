// Esqueleto em repouso (pose em A). Compartilhado entre o escultor e o jogo.
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], norm = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const FING = ['index', 'middle', 'ring', 'pinky'];
/** medidas do lado esquerdo (x>0), corpo de 1,78 m */
export function frame(fem) {
  const S = fem ? [.158, 1.424, -.012] : [.178, 1.432, -.012], d = norm([.72, -.694, .02]), La = fem ? .272 : .285, Lf = fem ? .245 : .258, f = norm(sub([0, 0, 1], d.map(q => q * d[2]))), o = norm(cross(f, d).map(q => q)); if (o[1] < 0) for (let i = 0; i < 3; i++) o[i] = -o[i];
  const arm = (t, ff = 0, oo = 0) => [S[0] + d[0] * t + f[0] * ff + o[0] * oo, S[1] + d[1] * t + f[1] * ff + o[1] * oo, S[2] + d[2] * t + f[2] * ff + o[2] * oo];
  return { S, d, f, o, La, Lf, arm, E: arm(La), W: arm(La + Lf), HP: [.098, .925, 0], K: [.104, .505, .012], A: [.108, .085, -.018], eye: fem ? [.0312, 1.6690, .0690] : [.0318, 1.6688, .0705], tmj: [.062, 1.652, .004] };
}
/** ossos: nome, pai, cabeça e cauda */
export function bonesOf(fem) {
  const q = frame(fem), J = {}, B = [], put = (n, p, h, t) => { J[n] = { h, t }; B.push([n, p]); };
  put('pelvis', null, [0, .95, 0], [0, 1.05, 0]); put('spine_01', 'pelvis', [0, 1.05, 0], [0, 1.165, 0]); put('spine_02', 'spine_01', [0, 1.165, 0], [0, 1.28, 0]); put('spine_03', 'spine_02', [0, 1.28, 0], [0, 1.475, 0]); put('neck_01', 'spine_03', [0, 1.475, -.020], [0, 1.568, -.006]); put('head', 'neck_01', [0, 1.568, -.006], [0, 1.78, -.006]);
  put('jaw', 'head', [0, q.tmj[1], q.tmj[2]], [0, 1.556, .08]);
  for (const [s, k] of [['l', 1], ['r', -1]]) {
    const m = a => [a[0] * k, a[1], a[2]], P = (n, p, h, t) => put(n + '_' + s, p, m(h), m(t)); P('eye', 'head', q.eye, add(q.eye, [0, 0, 1], .03)); P('lidU', 'head', q.eye, add(q.eye, [0, 0, 1], .03)); P('lidD', 'head', q.eye, add(q.eye, [0, 0, 1], .03));
    P('clavicle', 'spine_03', [.025, 1.432, 0], q.S); P('upperarm', 'clavicle_' + s, q.S, q.E); P('lowerarm', 'upperarm_' + s, q.E, q.W); const H = q.arm(q.La + q.Lf + .092); P('hand', 'lowerarm_' + s, q.W, H); P('upperarm_tw', 'upperarm_' + s, q.S, q.E); P('lowerarm_tw', 'lowerarm_' + s, q.E, q.W); P('delt', 'clavicle_' + s, q.S, q.arm(.06)); P('elbow', 'upperarm_' + s, q.E, q.arm(q.La + .04));
    FING.forEach((n, i) => { const c = 1.5 - i, L = [.0425, .0265, .0215].map(v => v * [.96, 1.06, 1, .8][i] * (fem ? .93 : 1)), fan = c * .055, dir = norm(add(q.d, q.f, fan)); let p = q.arm(q.La + q.Lf + [.090, .093, .088, .079][i] * (fem ? .94 : 1), c * .0205 * (fem ? .93 : 1), [-.001, .001, .0, -.003][i]); for (let j = 0; j < 3; j++) { const t = add(p, dir, L[j]); P(`${n}_0${j + 1}`, j ? `${n}_0${j}_${s}` : 'hand_' + s, p, t); p = t; } });
    let p = q.arm(q.La + q.Lf + .020, .022, -.008); const td = norm(add(add(q.d.map(v => v * .74), q.f, .64), q.o, -.22)); [.046, .032, .026].forEach((l, j) => { const t = add(p, td, l * (fem ? .93 : 1)); P(`thumb_0${j + 1}`, j ? `thumb_0${j}_${s}` : 'hand_' + s, p, t); p = t; });
    P('thigh', 'pelvis', q.HP, q.K); P('calf', 'thigh_' + s, q.K, q.A); P('foot', 'calf_' + s, q.A, [.1176, .025, .105]); P('ball', 'foot_' + s, [.1176, .025, .105], [.121, .015, .172]); P('hipj', 'pelvis', q.HP, add(q.HP, [0, -1, 0], .06)); P('knee', 'thigh_' + s, q.K, add(q.K, [0, -1, 0], .04));
  }
  // ordem: pai antes do filho
  return { J, B, q };
}
