// Entrevista no centro da grade, logo depois do resultado (docs/pesquisa/entradas.md 1.7): o apresentador segura o microfone, pergunta com ele na boca,
// leva até a boca do lutador na resposta, a equipe fica atrás e a torcida reage a cada frase. O palco (stage.js) só liga a fase 'talk'; quem manda é a tela
// (js/ui/entrevista.js) por ask(), answer() e rest(). Os corpos dos dois lutadores são os da luta, como terminaram: suor, corte, inchaço, sangue e luvas.
import * as THREE from 'three'; import { buildHuman } from './human.js'; import { FighterView } from './fighter.js'; import { SI } from './pose.js'; import { POSE } from './show.js'; import { Kit } from './kit.js'; import { Extra } from './cast.js';
import { SFX, crowdLevel, ac, mixOut, vol } from '../core/audio.js'; import { Music } from '../core/music.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Yv = V(0, 1, 0), PI = Math.PI, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const left = y => V(Math.cos(y), 0, -Math.sin(y)), fwd = y => V(Math.sin(y), 0, Math.cos(y)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const basis = (x, y) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
/** ponto no rosto de v: x para a esquerda dele, y para cima, z para a frente, a partir do osso da cabeça, que fica na altura do queixo (medido com bolinhas na foto: queixo y 0, boca .05, nariz .10, olhos .15, sobrancelha .19; a pele do rosto fica em z .12) */
const faceP = (v, x, y, z) => V(x, y, z).multiplyScalar(v.px.headR / .11).applyQuaternion(v.rig.W[SI.head]).add(v.rig.P[SI.head]);
/** sobe e desce uma vez entre a e b (0 fora, 1 no meio), com i segundos de entrada e o de saída */
const bell = (u, a, b, i = .35, o = .45) => sm(a, a + i, u) * (1 - sm(b - o, b, u));

// ---------- apresentador: combina com o lugar ----------
/** camiseta e boné no galpão, camisa social no ginásio e na praia, terno nas arenas grandes. Corpo de gente comum, fino: com músculo de lutador ele parecia um gigante ao lado de um peso leve */
const HOSTS = [
  { g: 'm', height: 1.71, muscle: .16, fat: .36, skin: 3, hair: 'curto', beard: 'curta', eye: 'brown', old: .35, seed: 61, f: { noseW: .3, jawW: .2 }, wear: {}, shirt: '#e4dccb', shirt2: '#1b1c21', pants: '#2b3346', shoe: '#e8e4dc', hat: 'bone', hatC: '#b3202a', pat: 'equipe', team: 'LIGA DA VILA' },
  { g: 'm', height: 1.75, muscle: .16, fat: .26, skin: 2, hair: 'lado', beard: 'limpa', eye: 'brown', old: .3, seed: 73, f: { chinW: .2 }, wear: {}, jacket: 1, shirt: '#dbe6f1', shirt2: '#c3d2e2', pants: '#232a3a', shoe: '#2a211c', pat: 'social' },
  { g: 'm', height: 1.78, muscle: .2, fat: .24, skin: 1, hair: 'social', hairC: '#3a2c22', beard: 'limpa', eye: 'brown', old: .45, seed: 87, f: { jawW: .3, brow: .2 }, wear: {}, jacket: 1, shirt: '#1c2030', shirt2: '#1c2030', shirt3: '#b3202a', pants: '#1c2030', shoe: '#15130f', pat: 'terno' }
];
/** microfone de mão, low poly, preso ao osso da mão: o cabo fica no eixo dos nós dos dedos e a cabeça sai do lado do polegar. Devolve a peça e, no repouso da mão, o eixo (u), o rumo dos dedos (d) e onde fica a cabeça a partir do punho (tip) */
function makeMic(v, q, cor) {
  const r = v.rig, hk = v.px.fist[q].c.length() / .078, u = r.fAxis[q].clone().negate(), d = r.restDir[SI['hand_' + q]].clone(); d.addScaledVector(u, -d.dot(u)).normalize(); const palm = r.back(q).negate(), c = d.clone().multiplyScalar(.086 * hk).addScaledVector(palm, .026 * hk).addScaledVector(u, .032); /* a mão pega na metade de baixo do cabo */
  const k = new Kit(5); k.cyl(.0155, .0125, .165, 6, 0, -.005, 0, '#1d1f25').cyl(.0205, .0165, .022, 6, 0, .088, 0, '#9da2ad').ball(.033, 0, 0, .128, 0, '#454952', { s: [1, 1.12, 1] }).cyl(.027, .027, .012, 6, 0, .128, 0, '#b9bec9').box(.05, .042, .05, 0, .062, 0, cor, { e: .1 }).box(.052, .012, .052, 0, .062, 0, '#f2efe8');
  const m = k.mesh(); m.castShadow = true; m.receiveShadow = false; m.quaternion.setFromUnitVectors(Yv, u); m.position.copy(c); v.b.bones['hand_' + q].add(m); return { m, u, d, tip: c.clone().addScaledVector(u, .128), geo: m.geometry };
}
/** fichas de papel na outra mão */
function makeCards(v, q) { const r = v.rig, hk = v.px.fist[q].c.length() / .078, u = r.fAxis[q].clone().negate(), d = r.restDir[SI['hand_' + q]].clone().normalize(), palm = r.back(q).negate(), k = new Kit(9); k.box(.105, .15, .004, 0, .03, 0, '#f1ede2').box(.105, .15, .004, .006, .026, .005, '#d9d3c4'); const m = k.mesh(); m.receiveShadow = false; m.quaternion.copy(basis(d.clone().addScaledVector(u, -d.dot(u)).normalize().cross(u).negate(), u)); m.position.copy(d).multiplyScalar(.075 * hk).addScaledVector(palm, .020 * hk); v.b.bones['hand_' + q].add(m); return m; }
/** leva a cabeça do microfone até M com o eixo em U: acha o punho por passadas (a mão gira com o antebraço) e limita a dobra de lado do punho. w mistura com o braço que já estava */
function holdMic(s, q, mic, M, U, pole, w = 1) {
  const r = s.v.rig, a = SI['upperarm_' + q], h = a + 2, keep = [0, 1, 2].map(j => r.W[a + j].clone()), inv = basis(mic.u, mic.d).invert(), wr = M.clone().addScaledVector(U, -.13), Uc = V(); let Wh = null;
  for (let n = 0; n < 5; n++) {
    r.limb(a, wr, pole, 1); const f = r.P[h].clone().sub(r.P[h - 1]).normalize(); Uc.copy(U); const an = f.angleTo(Uc), lo = 1.19, hi = 2.0; /* o cabo fica entre 68 e 115 graus do antebraço: mais que isso é punho torto de lado */
    if (an < lo || an > hi) { const ax = f.clone().cross(Uc); if (ax.lengthSq() > 1e-8) Uc.applyAxisAngle(ax.normalize(), (an < lo ? lo : hi) - an); }
    const fp = f.clone().addScaledVector(Uc, -f.dot(Uc)).normalize(); Wh = basis(Uc, fp).multiply(inv); r.W[h].copy(Wh); if (n < 4) wr.add(M).sub(mic.tip.clone().applyQuaternion(Wh).add(r.P[h]));
  }
  if (w < .999) { keep.forEach((k, j) => r.W[a + j].copy(k)); r.fk(); s.limb(q, wr, w, pole); r.W[h].slerp(Wh, w); } else (s.aim ||= {})[q] = [1, pole]; r.fk(); r.curl[q] = lerp(r.curl[q], .86, w);
}
/** para onde olhar: giro e inclinação da cabeça, a partir do rumo do corpo, para ver o ponto p */
function see(s, p, lim = 1.05) { const r = s.v.rig, d = p.clone().sub(r.P[SI.head]), y = s.yaw, lx = d.x * Math.cos(y) - d.z * Math.sin(y), lz = d.x * Math.sin(y) + d.z * Math.cos(y); return [cl(-Math.atan2(d.y, Math.hypot(lx, lz)), -.5, .6), cl(Math.atan2(lx, lz), -lim, lim)]; }

// ---------- poses (entram na tabela de show.js) ----------
/** apresentador. s.tgt = { o: lutador, mic, k: 0 microfone na boca dele e 1 na do lutador, talk: está falando, cam: ponto da câmera, lens: quanto olha para a câmera, nod: aceno } */
POSE.iv_host = (s, t) => {
  const g = s.tgt, v = s.v, r = v.rig, o = g.o, k = g.k; s.clip('em_pe', t, { still: 1 }); s.put(); s.bend(.02 + .05 * k, -.13 * k);
  const a = see(s, faceP(o, 0, .14, .1)), b = see(s, g.cam), e = g.lz ?? g.lens, nod = g.nod * Math.max(0, Math.sin(t * 5.2)) * .09; s.gaze(lerp(a[0], b[0], e) + .02 + nod, lerp(a[1], b[1], e) + Math.sin(t * .6) * .03, 0, 1);
  const F = fwd(s.yaw), M0 = faceP(v, .012, .008, .172), M1 = faceP(o, .035, -.03, .19), C = r.P[SI.spine_03].clone().addScaledVector(F, .34 * v.k).lerp(M1, .42); C.y = Math.min(M0.y, M1.y) - .13; /* o caminho passa pela frente do peito, mais baixo que as duas bocas: a mão não corta reto por dentro de ninguém */
  const u = 1 - k, M = M0.clone().multiplyScalar(u * u).addScaledVector(C, 2 * u * k).addScaledVector(M1, k * k), to = faceP(o, 0, .05, .12).sub(M1).setY(0).normalize(), U = Yv.clone().multiplyScalar(lerp(.84, .93, k)).addScaledVector(F, -.5 * u).addScaledVector(to, .3 * k).normalize();
  holdMic(s, 'r', g.mic, M, U, s.at(lerp(-.34, -.52, k), lerp(-.55, -.42, k), lerp(.16, .06, k)));
  s.limb('l', s.at(.17, -.27, .23), 1, s.at(.44, -.46, -.02)); r.curl.l = .55; const sp = g.talk * (.05 + .2 * Math.abs(Math.sin(t * 9.1)) * (Math.sin(t * 1.9) > -.55 ? 1 : 0)); v.mood = { brow: .45, jaw: sp, smile: .25 * (1 - g.talk) };
};
/** lutador entrevistado. s.tgt = { o: apresentador, cam, lose, temper, look: olha o apresentador (1) ou a câmera (0), act: gesto de quem ouve { k, t0 }, say: resposta { k, t0, d } } */
POSE.iv_luta = (s, t) => {
  const g = s.tgt, v = s.v, r = v.rig, o = g.o, lose = g.lose, tp = g.temper, A = g.act, S = g.say, big = lose ? .5 : ({ cool: .6, hum: .8, loud: 1.15, wild: 1.05 }[tp] || 1) * (g.draw ? .7 : 1); s.clip('em_pe', t, { still: 1 }); s.put();
  const fat = cl(.45 + (v.s.fat || 0) * .7), br = Math.sin(t * (2.5 + 1.7 * fat)), amp = .012 + .026 * fat; let lean = .03 - br * amp + (lose ? .07 : 0), tw = 0, pit = lose ? .30 : g.draw ? .08 : .02, yw = 0, rol = 0, jaw = (.03 + .10 * fat) * Math.max(0, br), smile = 0, brow = lose ? .25 : .5, pain = lose ? .2 : 0, blink = 0;
  const H = see(s, faceP(o, 0, .14, .1)), Cm = see(s, g.cam), lk = g.lz ?? g.look; pit += lerp(Cm[0], H[0], lk) * (lose ? .5 : 1); yw = lerp(Cm[1], H[1], lk) * (lose ? .75 : 1) + Math.sin(t * .5) * .03;
  const hands = () => { for (const q of 'lr') { const sg = q === 'l' ? 1 : -1; s.arm(q, s.at(sg * .235, .04, .06, 'pelvis'), 1, s.at(sg * .7, .1, -.2, 'spine_01')); } r.curl.l = r.curl.r = .8; };
  if (A) { const u = t - A.t0; /* ouvindo */
    if (A.k === 'respira') { const e = bell(u, 0, 2.2, .9, .9); lean -= .09 * e; pit -= .16 * e; jaw += .22 * sm(.9, 1.3, u) * (1 - sm(1.6, 2.2, u)); blink = e * .5; }
    else if (A.k === 'acena') { pit += .12 * bell(u, 0, 1.3, .2, .3) * Math.max(0, Math.sin(u * 9.5)); }
    else if (A.k === 'nao') { yw += .16 * bell(u, 0, 1.4, .2, .3) * Math.sin(u * 8.5); pit += .08 * bell(u, 0, 1.4); }
    else if (A.k === 'luva') { const e = bell(u, 0, 1.7, .45, .5); pit += .22 * e; blink = Math.max(blink, e); lean += .05 * e; }
  }
  if (S) { const u = t - S.t0, on = bell(u, .05, S.d, .25, .4); jaw += on * (.05 + .2 * Math.abs(Math.sin(t * 8.7)) * (Math.sin(t * 1.8) > -.5 ? 1 : 0)) * (lose ? .7 : 1); lean += .03 * on;
    if (S.k === 'provoca') { brow = lose ? .7 : 1; pit -= .06 * on * big; } else if (S.k === 'agradece') { smile = .6 * on * (lose ? .2 : 1); brow = .2; pit += .10 * bell(u, .2, 1.2) * (tp === 'hum' || lose ? 1.6 : 1); if (!lose && (tp === 'loud' || tp === 'wild')) yw = lerp(yw, -.55, bell(u, 1.0, S.d, .4, .4)); }
    else if (S.k === 'fama') { lean -= .10 * on * big; pit -= .13 * on * big; smile = .4 * on; brow = .7; } else { pit += .07 * on * Math.max(0, Math.sin(u * 4.4)); smile = .15 * on; }
  }
  if (g.draw) smile *= .4; s.bend(lean, tw); s.gaze(pit, yw, rol, 1); hands();
  if (A?.k === 'luva') { const u = t - A.t0, e = bell(u, 0, 1.7, .45, .5), q = sm(.45, 1.25, u), p = faceP(v, lerp(.06, -.065, q), .185, .15); s.limb('r', p, e, s.at(-.56, .02, .30)); r.curl.r = .8; } /* as costas da luva passam na testa, de um lado para o outro */
  if (S) gesture(s, S, t - S.t0, big, tp, lose, g);
  v.mood = { brow, jaw: cl(jaw, 0, .9), smile, pain, blink };
};
/** o corpo responde: provoca aponta para a câmera ou para a torcida; agradece leva a mão ao peito ou abre os braços; calma gesticula pouco; fama abre o peito. O braço que mexe é o direito, do lado de fora: o esquerdo fica do lado do microfone */
function gesture(s, S, u, big, tp, lose, g) {
  const r = s.v.rig, v = s.v, d = S.d, sh = r.P[SI.upperarm_r], L = (r.off[SI.lowerarm_r].length() + r.off[SI.hand_r].length()), loc = p => { const q = p.clone().sub(sh); q.y = 0; q.normalize(); const y = s.yaw; return V(q.x * Math.cos(y) - q.z * Math.sin(y), 0, q.x * Math.sin(y) + q.z * Math.cos(y)); };
  if (S.k === 'provoca') {
    if (lose || tp === 'hum') { const e = bell(u, .2, Math.min(d, 2.0), .3, .4), b = Math.max(0, Math.sin(u * 6)) * .03; s.limb('r', s.at(-.20, -.30 - b, .36), e, s.at(-.50, -.42, .02)); s.hand('r', V(0, -.75, .65), V(0, .65, .75), e); s.index('r'); return; } /* aponta o chão da grade: "aqui" */
    const c = g.cam.clone(); c.y = sh.y + .10; const dir = c.sub(sh).normalize(), e = bell(u, .15, Math.min(d, tp === 'cool' ? 1.7 : 2.5), .28, .45), sw = tp === 'loud' ? bell(u, 1.3, 2.5, .4, .3) : 0, jab = tp === 'wild' ? Math.max(0, Math.sin(u * 7.5)) * .05 : 0;
    if (sw) dir.applyAxisAngle(Yv, -.75 * sw).normalize(); /* o falador varre o braço da câmera para a arquibancada */ const p = sh.clone().addScaledVector(dir, L * (.90 + jab)), dl = loc(sh.clone().add(dir)); s.limb('r', p, e, s.at(-.55, -.30, .10)); s.hand('r', V(dl.x, .04, dl.z), V(-.3, 1, 0), e); if (e > .25) s.index('r'); return;
  }
  if (S.k === 'agradece') {
    const e1 = bell(u, .1, tp === 'hum' || tp === 'cool' || lose ? d : 1.35, .3, .35); if (e1 > .002) { s.limb('r', s.at(-.02, -.09, .17), e1, s.at(-.50, -.32, .14)); r.curl.r = lerp(r.curl.r, .12, e1); } /* mão aberta no peito */
    if (!lose && (tp === 'loud' || tp === 'wild')) { const e2 = bell(u, 1.15, d, .4, .4); if (e2 > .002) { s.limb('r', s.at(-.58, -.05, .12), e2, s.at(-.50, -.46, -.18)); s.limb('l', s.at(.40, -.30, .10), e2 * .8, s.at(.52, -.5, -.16)); r.curl.r = lerp(r.curl.r, .1, e2); r.curl.l = lerp(r.curl.l, .15, e2); } } return; /* braço aberto para a arquibancada; o do lado do microfone abre baixo */
  }
  if (S.k === 'fama') {
    if (tp === 'wild' || tp === 'loud') { const e = bell(u, .15, Math.min(d, 2.3), .25, .4), th = Math.max(0, Math.sin(u * (tp === 'wild' ? 9 : 5.5))) * .035; s.limb('r', s.at(-.02, -.02, .17 + th), e, s.at(-.56, -.20, .14)); r.curl.r = 1; return; } /* punho fechado batendo no peito */
    if (tp === 'hum') { const e = bell(u, .3, 1.6, .3, .4); s.limb('r', s.at(-.30, .12, .20), e * .9, s.at(-.56, -.36, .04)); r.curl.r = 1; } return; /* o frio só levanta o queixo */
  }
  if (tp !== 'cool' && !lose) { const e = bell(u, .2, d, .35, .45), a = Math.sin(u * 4.4), b = Math.sin(u * 3.1 + 1); s.limb('r', s.at(-.17 - a * .04, -.20 + b * .04, .32 + a * .02), e * .9, s.at(-.56, -.42, .0)); r.curl.r = lerp(r.curl.r, .3, e); } /* calma: a mão marca a fala na altura da barriga */
}

/** o rival desafiado, na beira da grade e de roupa comum: ouve parado, balança a cabeça que não, depois aponta para quem o chamou. tgt = { o: quem chamou, t0 } */
POSE.iv_rival = (s, t) => {
  const g = s.tgt, v = s.v, r = v.rig, u = t - g.t0, H = see(s, faceP(g.o, 0, .14, .1)), no = bell(u, .35, 1.6, .25, .3), e = bell(u, 1.3, 4.6, .35, .5); s.clip('em_pe', t, { still: 1 }); s.put();
  s.bend(-.03 - .04 * e, 0); s.gaze(H[0] - .05 * e, H[1] + .2 * no * Math.sin(u * 7.5), 0, 1); for (const q of 'lr') { const sg = q === 'l' ? 1 : -1; s.arm(q, s.at(sg * .235, .04, .06, 'pelvis'), 1, s.at(sg * .7, .1, -.2, 'spine_01')); } r.curl.l = r.curl.r = .7;
  if (e > .002) { const sh = r.P[SI.upperarm_r], L = r.off[SI.lowerarm_r].length() + r.off[SI.hand_r].length(), c = faceP(g.o, 0, -.1, 0), dir = c.sub(sh).normalize(), jab = Math.max(0, Math.sin(u * 6.5)) * .04, q = dir.clone().setY(0).normalize(), y = s.yaw, dl = V(q.x * Math.cos(y) - q.z * Math.sin(y), 0, q.x * Math.sin(y) + q.z * Math.cos(y)); s.limb('r', sh.clone().addScaledVector(dir, L * (.93 + jab)), e, s.at(-.50, -.42, .0)); s.hand('r', V(dl.x, .04, dl.z), V(-.3, 1, 0), e); if (e > .25) s.index('r'); }
  v.mood = { brow: .9, jaw: .04 + .22 * e * Math.abs(Math.sin(t * 8.1)), smile: .25 * no, pain: 0, blink: 0 };
};

// ---------- torcida: risada e coro (o resto já existe em audio.js) ----------
const voz = (f0, f1, dur, v, when = 0, fq = 900) => { const C = ac(); if (!C) return; const t = C.currentTime + when, o = C.createOscillator(), F = C.createBiquadFilter(), G = C.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur); F.type = 'bandpass'; F.frequency.value = fq; F.Q.value = 1.3; G.gain.setValueAtTime(.0008, t); G.gain.exponentialRampToValueAtTime(Math.max(.001, v * vol.sfx), t + dur * .25); G.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(F).connect(G).connect(mixOut()); o.start(t); o.stop(t + dur + .05); };
export const CROWD = {
  /** risada: várias gargalhadas curtas, cada uma descendo de tom */
  riso(v = 1) { for (let p = 0; p < 9; p++) { const f = 190 + Math.random() * 230, w = Math.random() * .5, n = 3 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) voz(f * (1 - i * .05), f * (.86 - i * .05), .12, .016 * v, w + i * .17, 1100); } },
  /** coro: a arquibancada canta junto, quatro batidas e repete */
  coro(v = 1) { for (let b = 0; b < 2; b++) for (let i = 0; i < 4; i++) for (const d of [1, 1.006, .994, 1.5, 2.01]) voz((i === 3 ? 165 : 220) * d, (i === 3 ? 147 : 220) * d, i === 3 ? .5 : .3, .011 * v, b * 1.7 + i * .38); },
  /** palmas: muitas mãos, sem ritmo */
  palmas(v = 1) { const C = ac(); if (!C) return; for (let i = 0; i < 46; i++) { const t = C.currentTime + Math.random() * 1.8 * (.4 + i / 60), s = C.createBufferSource(), b = C.createBuffer(1, 700, C.sampleRate), d = b.getChannelData(0); for (let j = 0; j < 700; j++) d[j] = (Math.random() * 2 - 1) * (1 - j / 700) ** 2; s.buffer = b; const F = C.createBiquadFilter(); F.type = 'bandpass'; F.frequency.value = 1100 + Math.random() * 1500; F.Q.value = 1.1; const G = C.createGain(); G.gain.value = (.05 + Math.random() * .06) * v * vol.sfx; s.connect(F).connect(G).connect(mixOut()); s.start(t); } }
};
/** tom de uma resposta: o gesto do lutador e o que a torcida faz. a = { t, e, r } como em js/world/talk.js; x = o que mudou de verdade (Career.answer) */
export function tomDe(a, x = {}) {
  const e = a.e || {}, r = a.r || '', hot = (e.heat || 0) > 12 || e.call || e.fury, gest = hot ? 'provoca' : (e.fans || 0) >= 1500 && (e.fans || 0) >= (e.hype || 0) * 400 ? 'agradece' : (e.hype || 0) >= 4 ? 'fama' : 'calma';
  const crowd = /[Rr]isada|riu|camiseta|sorriu/.test(r) || e.raise ? 'riso' : (e.hype || 0) < 0 || (e.fans || 0) < 0 || (x.hype || 0) < 0 ? 'vaia' : /cantou|coro|festa/.test(r) && (e.fans || 0) >= 3000 ? 'coro' : hot ? 'ooh' : (e.fans || 0) >= 1500 || (e.hype || 0) >= 4 ? 'grito' : 'palmas'; return { gest: (e.fans || 0) < 0 ? 'provoca' : gest, crowd };
}

// ---------- a cena ----------
export class Interview {
  /** o: { i: quem é entrevistado (o lutador de quem joga), onEnd, onReact(k): a torcida reagiu (a tela mostra a reação escrita) } */
  constructor(st, o = {}) {
    const s = this.s = st, A = this.A = s.arena, F = s.F, i = this.i = o.i ?? Math.max(0, s.o.human), me = this.me = s.views[i], op = this.op = s.views[1 - i], R = s.ref, lose = this.lose = F.res.w === 1 - i, draw = this.draw = F.res.w < 0 /* empate: nem cabeça baixa nem festa */, n = this.n = V(-A.D.x, 0, -A.D.z), yn = this.yn = Math.atan2(n.x, n.z), L = this.L = left(yn), prod = A.A.prod | 0;
    this.o = o; this.t = 0; this.todo = []; this.mode = 'two'; this.shot = { p: V(), t: V(), fov: 36, cut: 1, k: 5 }; this.kt = 0; this.dead = 0; this.cz = 0;
    // apresentador e microfone
    const hs = HOSTS[prod], b = buildHuman({ ...hs, height: cl((F.f[i].def.look?.height || 1.75) + .09, 1.64, hs.height) /* ao lado de lutador baixo ele também é mais baixo: no máximo um palmo a mais */ }, { outfit: 'coach', tex: s.q > .4 ? 1024 : 512, extra: 1 }); s.scene.add(b.root); const H = this.h = new FighterView(b); H.calm = 1; H.home = H.stanceFeet(); this.mic = makeMic(H, 'r', A.A.c1); this.cards = makeCards(H, 'l');
    // lugares: o lutador de frente para a câmera, virado um pouco para o apresentador, que fica à esquerda dele e de três quartos; a mão direita do apresentador é a de dentro, do lado do lutador
    const D = cl(.60 + .22 * me.k, .76, .92), C = n.clone().multiplyScalar(-.10).addScaledVector(L, -D * .46), Pp = C.clone().addScaledVector(L, D).addScaledVector(n, .12), at = (a, b2) => n.clone().multiplyScalar(a).addScaledVector(L, b2); this.C = C; this.D = D;
    for (const v of [me, op, R]) { v.rag = v.up = null; v.out = false; v.b.root.visible = true; v.b.hideHead?.(false); } for (const f of F.f) { f.rock = 0; f.act = null; } F.mode = 'stand'; F.sub = F.drop = null;
    this.gm = { o: H, cam: V(), lose, draw, temper: F.f[i].def.temper || 'cool', look: 1, act: null, say: null }; this.gh = { o: me, mic: this.mic, k: 0, talk: 0, cam: V(), lens: 1, nod: 0 }; this.kw = 0;
    me.show.start('pose', 'iv_luta', { x: C.x, z: C.z, y: 0, yaw: yn + .34, cut: 1, tgt: this.gm }); H.show.start('pose', 'iv_host', { x: Pp.x, z: Pp.z, y: 0, yaw: yn - .68, cut: 1, tgt: this.gh });
    { /* o apresentador para onde o braço dele chega à boca do lutador com o cotovelo ainda dobrado (74% do braço), seja qual for o tamanho dos dois */ me.update(.001, F, op, {}); H.update(.001, null, null); const r = H.rig, a = SI.upperarm_r, sh = r.P[a], off = sh.clone().sub(V(Pp.x, 0, Pp.z)), La = r.off[a + 1].length() + r.off[a + 2].length(), wr = faceP(me, .035, -.03, .19).addScaledVector(Yv, -.125).addScaledVector(L, .07), dy = sh.y - wr.y, dh = Math.sqrt(Math.max(.05, (.74 * La) ** 2 - dy * dy)), sa = cl((C.dot(n) + .06 - wr.dot(n) + off.dot(n)) / dh, -.5, .24), dir = L.clone().multiplyScalar(Math.sqrt(1 - sa * sa)).addScaledVector(n, sa); /* lado a lado, à mesma distância da câmera que o lutador: meio passo à frente ele parecia um gigante ao lado de um peso leve */ Pp.copy(wr).addScaledVector(dir, dh).sub(off).setY(0); H.show.x = Pp.x; H.show.z = Pp.z; H.show.ft = null; H.update(.001, null, null); }
    // quem perdeu (ou quem venceu, se o entrevistado perdeu) e o árbitro ficam no fundo, perto da grade
    const o1 = at(-3.05, 2.0), o2 = at(-3.35, -1.3); op.show.start('pose', lose || draw ? 'parado' : 'triste', { x: o1.x, z: o1.z, y: 0, yaw: Math.atan2(C.x - o1.x, C.z - o1.z), cut: 1 }); R.show.start('pose', 'parado', { x: o2.x, z: o2.z, y: 0, yaw: Math.atan2(C.x - o2.x, C.z - o2.z), cut: 1 });
    // equipe atrás: o treinador do córner em todo lugar; do ginásio para cima, mais um com balde perto da grade e o cinegrafista ao lado (os figurantes não têm rosto: ficam longe da câmera)
    const c = this.c = s.team(i), cp = C.clone().addScaledVector(n, -.92).addScaledVector(L, -.62); for (const k in s.crew) s.crew[k].b.root.visible = false; c.b.root.visible = true; c.show.start('pose', 'parado', { x: cp.x, z: cp.z, y: 0, yaw: yn + .25, cut: 1 });
    const shirt = i === s.red ? '#8c1420' : '#16408f'; this.ex = []; const ex = (kind, p, yaw, q) => { const e = new Extra(A.g, { kind, shirt, h: 1.74, skin: '#b9784e', ...q }); e.move(p, yaw, .016); this.ex.push(e); };
    if (prod > 0) { ex('balde', at(-2.95, .5), yn - .05, { skin: '#844d2f', h: 1.77 }); const p = Pp.clone().addScaledVector(L, 1.25).addScaledVector(n, .55); ex('camera', p, Math.atan2(C.x - p.x, C.z - p.z), { shirt: '#3b4252', pants: '#22252d', skin: '#e8b78f', h: 1.75 }); }
    // casa: luz de luta, torcida mais baixa, música lá no fundo
    A.house = .78; A.spot(null); crowdLevel(lose ? .16 : draw ? .2 : .26); const w = F.res.w; if (w >= 0 && s.o.shows?.[w]) Music.play(s.o.shows[w].song, { from: 'drop', vol: lose ? .10 : .16 }); this.aim = this.crowdAim(); this.frame(0); s.first = true;
  }
  later(d, f) { this.todo.push([this.t + d, f]); }
  /** o apresentador pergunta: microfone na boca dele por d segundos; depois oferece ao lutador. first: abre olhando para a câmera */
  ask(d = 2.4, first = 0) {
    const g = this.gh, m = this.gm; this.todo = []; if (this.pend) this.react(this.pend, 1); /* respondeu e seguiu antes da torcida: ela reage assim mesmo, sem o corte */ this.kt = 0; g.talk = 1; g.nod = 0; g.lens = first ? 1 : 0; m.say = null; m.look = 1; m.act = null; this.cut('two'); if (first) this.later(Math.min(1.1, d * .45), () => { g.lens = 0; });
    const L = this.lose ? ['nao', 'respira'] : this.draw ? ['respira', 'nao', 'luva'] : ['respira', 'luva', 'acena']; let u = first ? .9 : .35; for (const k of first ? L : L.slice().reverse()) { if (u > d + 2) break; const t0 = u; this.later(t0, () => { m.act = { k, t0: this.me.show.t }; }); u += k === 'respira' ? 2.6 : 2.1; }
    this.later(d, () => this.offer()); return d;
  }
  /** fim da pergunta: o microfone vai para o lutador, que ainda pensa */
  offer() { const g = this.gh; g.talk = 0; g.lens = 0; this.kt = 1; }
  /** o lutador responde. tom = { gest, crowd } (tomDe); d = segundos de fala. Devolve quando a torcida reage */
  answer(tom, d = 2.6) {
    const g = this.gh, m = this.gm, lose = this.lose; this.todo = []; g.talk = 0; g.lens = 0; this.kt = 1; g.nod = 0; m.act = null; m.look = tom.gest === 'provoca' || tom.gest === 'fama' ? (lose ? .6 : 0) : .55; m.say = { k: tom.gest, t0: this.me.show.t + .25, d }; this.pend = tom.crowd; this.cut('me');
    const at = d * .72; this.later(at, () => this.react(tom.crowd)); this.later(d + .3, () => { m.say = null; m.look = 1; g.nod = 1; }); this.later(d + 1.3, () => this.rest()); return at;
  }
  /** a torcida reage: som, braços na arquibancada e um corte curto para ela */
  react(k, quick) {
    this.pend = null; this.o.onReact?.(k); const A = this.A, q = this.lose ? .6 : this.draw ? .8 : 1, c = this.c; if (k === 'vaia') { SFX.boo(.9 * q); A.cheer = .35; } else if (k === 'riso') { CROWD.riso(q); A.cheer = .5; } else if (k === 'coro') { SFX.roar(1.1 * q); CROWD.coro(q); A.cheer = 1; } else if (k === 'ooh') { SFX.ooh(); SFX.roar(.75 * q); A.cheer = .8; } else if (k === 'grito') { SFX.roar(1.05 * q); A.cheer = .95; } else { CROWD.palmas(q); A.cheer = .55; }
    this.last = k; if (k !== 'vaia' && c.show.id !== 'aplaude') { c.show.start('pose', 'aplaude', { blend: .4 }); this.later(2.6, () => c.show.start('pose', 'parado', { blend: .5 })); } if (this.rv && !this.rg.on) { this.rg.on = 1; this.rg.t0 = this.rv.show.t + (quick ? 0 : .45); if (!quick) { this.later(.5, () => this.cut('rival')); this.later(3.3, () => this.cut('two')); } } /* o rival responde: a câmera vai para ele */ else if (!quick && (k !== 'palmas' || !this.lose)) { this.later(.55, () => { if (k !== 'vaia') A.cheer = Math.max(A.cheer, .85); /* braços já no alto quando a câmera chega */ this.cut('crowd'); }); this.later(1.75, () => this.cut('two')); }
  }
  /** a resposta chamou um rival: ele aparece na beira da grade, de roupa comum, e a reação corta para ele no lugar da arquibancada. look: aparência dele (def.look); same: é o oponente desta luta */
  rival(look, same) {
    if (this.rv || this.dead || !look) return 0; if (same) { const v = this.rv = this.op; this.rvOp = 1; this.rg = { o: this.me, t0: 1e9 }; v.show.start('pose', 'iv_rival', { blend: .5, tgt: this.rg }); return 1; } /* o desafiado é o rival desta luta: ele já está na grade, de calção e luva, e responde de onde está (um segundo corpo dele, de moletom, aparecia na beira) */ let b = null; try { b = buildHuman({ ...look, jacket: 1, shirt: '#c9ccd4', shirt2: '#aeb2bc', shirt3: null, pat: 'liso', team: '', pants: '#3d5a8a', shoe: '#e8e4dc', hat: null, towel: 0, wear: null }, { outfit: 'coach', tex: 512, extra: 1 }); } catch (e) { console.error(e); return 0; }
    this.s.scene.add(b.root); const v = this.rv = new FighterView(b), n = this.n, L = this.L, p = n.clone().multiplyScalar(.75).addScaledVector(L, -3.45); v.calm = 1; v.home = v.stanceFeet(); this.rg = { o: this.me, t0: 1e9 }; v.show.start('pose', 'iv_rival', { x: p.x, z: p.z, y: 0, yaw: Math.atan2(this.C.x - p.x, this.C.z - p.z), cut: 1, tgt: this.rg }); v.update(.001, null, null); return 1;
  }
  /** entre uma pergunta e outra: o apresentador recolhe o microfone para a altura do peito */
  rest() { const g = this.gh; g.talk = 0; g.nod = 0; this.kt = .22; if (this.mode !== 'crowd' && this.mode !== 'rival') this.cut('two'); }
  cut(m) { if (m !== this.mode) { this.mode = m; this.shot.cut = 1; this.cz = this.t; this.lit(m === 'crowd'); } }
  /** luz da plateia: nas arenas grandes ela fica quase no escuro durante a luta; no corte da reação a casa acende para a torcida aparecer, e apaga na volta */
  lit(on) { const A = this.A; if (on && this.h0 == null) { this.h0 = A.hH; A.hH = Math.max(A.hH, .82); A.house = A.dim = 1; } else if (!on && this.h0 != null) { A.hH = this.h0; this.h0 = null; A.house = A.dim = .78; } }
  step(dt) {
    if (this.dead) return; this.t += dt; if (this.todo.length) { const go = this.todo.filter(q => q[0] <= this.t); if (go.length) { this.todo = this.todo.filter(q => q[0] > this.t); go.forEach(q => q[1]()); } } if (this.dead) return;
    const g = this.gh, e = this.kt - this.kw; this.kw += Math.sign(e) * Math.min(Math.abs(e), dt / .62); g.k = sm(0, 1, this.kw); /* o microfone leva uns 0,6 s de uma boca à outra */ const m = this.gm, kq = Math.min(1, dt * 6.5), lp = this.lensP; if (lp) { if (this.t - (this.lt ?? -9) < .12 && this.mode !== 'me') g.cam.copy(lp); else g.cam.lerp(lp, kq); m.cam.copy(g.cam); } m.lz = lerp(m.lz ?? m.look, m.look, kq); g.lz = lerp(g.lz ?? g.lens, g.lens, kq); /* o olhar vira aos poucos e segue a lente do plano dos dois (ou do plano fechado), nunca o corte para a arquibancada */
    this.h.update(dt, null, null); this.c.update(dt, null, null); if (!this.rvOp) this.rv?.update(dt, null, null); /* o oponente da luta já é movido pelo palco */ this.frame(dt);
  }
  /** para onde o corte da reação olha: a fatia de 30 graus com mais gente de arquibancada (acima do chão de fora da grade) até 26 m, contando os bonecos de perto e os de longe (no celular a arquibancada é quase toda de bonecos de longe). Nas arenas grandes o chão em volta é área de mesas, com gente de preto que não levanta o braço: ali só conta a arquibancada ou, se ela fica longe demais, o chão depois das mesas. Sem arquibancada (galpão), vale quem está em pé em volta */
  crowdAim() {
    const cw = this.A.cw, M = [cw?.people, cw?.busts].filter(P => P?.count), big = this.A.A.prod >= 2, B = 12; if (!M.length) return null; let y0 = 9; for (const P of M) { const m = P.instanceMatrix.array; for (let i = 0; i < P.count; i++) y0 = Math.min(y0, m[i * 16 + 13]); }
    const best = up => { const H = Array.from({ length: B }, () => [0, 0, 0, 0]); for (const P of M) { const m = P.instanceMatrix.array, N = Math.min(P.count, m.length / 16); for (let i = 0; i < N; i++) { const x = m[i * 16 + 12], y = m[i * 16 + 13], z = m[i * 16 + 14], r = Math.hypot(x, z); if (r < (big && !up ? 12 : 5) || r > 26 || y > 6 || (up && y < y0 + .9)) continue; const h = H[Math.floor((Math.atan2(x, z) + PI) / (2 * PI) * B) % B], w = 1 / (1 + r * .08); h[0] += w; h[1] += x * w; h[2] += y * w; h[3] += z * w; } } return H.reduce((a, h) => h[0] > a[0] ? h : a, H[0]); };
    let b = best(1); this.far = b[0] > 6; if (!this.far) b = best(0); return b[0] > 1.5 ? V(b[1] / b[0], b[2] / b[0], b[3] / b[0]) : null;
  }
  /** câmeras: plano dos dois, mais perto na resposta, corte curto para a torcida. Nenhuma gira: só o balanço de mão do palco */
  frame() {
    const s = this.s, S = this.shot, n = this.n, L = this.L, asp = s.cam.aspect, me = this.me, H = this.h, hm = me.rig.P[SI.head], hh = H.rig.P[SI.head], sd = s.side?.isConnected ? s.side.getBoundingClientRect() : null, free = sd && sd.left < innerWidth * .12 ? cl(sd.top / innerHeight, .35, 1) : 1, fit = (y0, y1, w, fov) => Math.max((y1 - y0) / (free * 2 * Math.tan(fov * PI / 360)), w / (2 * Math.tan(fov * PI / 360) * asp));
    if (this.mode === 'crowd') { const a = this.aim; const r = a ? Math.hypot(a.x, a.z) : 0, dx = this.far ? 10 : 7; if (a && r - dx > 7.5) { S.fov = asp < 1 ? 58 : 50; S.p.set(a.x / r, 0, a.z / r).multiplyScalar(r - dx); S.p.y = a.y + (this.far ? 2.0 : 3.4); S.t.copy(a); S.t.y = a.y + (this.far ? 1.1 : .9); /* de perto ficam as cadeiras do chão (bonecos inteiros, de braço erguido) e atrás a arquibancada (no celular, bonecos de longe: grudada neles a câmera mostrava tábuas) */ /* arena grande: a câmera voa para fora da grade, por cima das mesas e das cadeiras do chão, e chega perto da arquibancada */ } else if (a) { const u = V(a.x / r, 0, a.z / r), rc = Math.min(3.3, r - 3), d = r - rc; S.fov = cl(2 * Math.atan2(asp < 1 ? 4.4 : 3.3, d) * 180 / PI, 26, 52); S.p.copy(u).multiplyScalar(rc); S.p.y = 2.95; S.t.copy(a); S.t.y = a.y + (this.far ? 1.9 : 1.2); /* a câmera sobe acima da grade (nenhum poste na frente) e olha a arquibancada mais cheia */ } else { const far = this.A.A.small ? 7.5 : 12; S.fov = asp < 1 ? 58 : 46; S.p.copy(n).multiplyScalar(.6).addScaledVector(L, -1.5); S.p.y = 1.75; S.t.copy(n).multiplyScalar(far).addScaledVector(L, far * .45); S.t.y = this.A.A.small ? 1.6 : 3.4; } S.k = 9; return; }
    if (this.mode === 'rival' && this.rv) { const hr = this.rv.rig.P[SI.head], d = hm.clone().sub(hr).setY(0).normalize(), sd2 = V(d.z, 0, -d.x); S.fov = asp < 1 ? 40 : 30; S.p.copy(hr).addScaledVector(d, asp < 1 ? 2.8 : 2.0).addScaledVector(sd2, asp < 1 ? .6 : 1.15); /* na tela em pé a câmera fica mais de frente: o braço que aponta vem na direção dela e cabe no quadro estreito */ /* de três quartos, do lado esquerdo dele: o braço direito que aponta aparece inteiro */ S.p.y = hr.y + .02; S.t.copy(hr); S.t.y = hr.y - (asp < 1 ? .40 : .10); S.k = 6; return; } /* o osso da cabeça fica no queixo: o alvo logo abaixo deixa o cabelo dentro do quadro */
    if (this.mode === 'me') { const top = hm.y + .36 * me.k, y0 = hm.y - .50 * me.k, fov = asp < 1 ? 40 : 30, d = cl(fit(y0, top, 1.05 * me.k, fov), 1.5, 4.2), c = hm.clone().addScaledVector(L, .16); S.fov = fov; S.p.copy(c).addScaledVector(n, d).addScaledVector(L, .30); S.p.y = hm.y + .06; S.t.copy(c); S.t.y = (y0 + top) / 2; S.k = 5; (this.lensP ||= V()).copy(S.p); return; }
    const c = hm.clone().lerp(hh, .5), top = Math.max(hm.y + .37 * me.k, hh.y + .36), y0 = Math.min(hm.y, hh.y) - (asp < 1 ? .95 : .62), w = Math.hypot(hm.x - hh.x, hm.z - hh.z) + .95 * me.k, fov = asp < 1 ? 44 : 34, d = cl(fit(y0, top, w, fov), 2.2, 4.45); S.fov = fov; S.p.copy(c).addScaledVector(n, d).addScaledVector(L, asp < 1 ? -.45 : .10); /* em pé a câmera chega perto: ela vai um pouco para o lado do lutador, para o apresentador não ficar na frente e maior */ S.p.y = 1.46; S.t.copy(c); S.t.y = (y0 + top) / 2; S.k = 4; if (!this.lensP) { this.lensP = S.p.clone(); this.lt = this.t; } else this.lensP.copy(S.p);
  }
  /** desmonta tudo o que a entrevista criou: nada fica na cena nem na placa de vídeo */
  end() {
    if (this.dead) return; this.dead = 1; this.todo = []; const H = this.h; for (const m of [this.mic.m, this.cards]) { m.removeFromParent(); m.geometry.dispose(); } H.b.root.removeFromParent(); H.b.dispose(); if (this.rv && !this.rvOp) { this.rv.b.root.removeFromParent(); this.rv.b.dispose(); } this.rv = null; this.lit(0); for (const e of this.ex) e.dispose(); this.ex = []; if (this.c) this.c.b.root.visible = false; this.o.onEnd?.();
  }
}
