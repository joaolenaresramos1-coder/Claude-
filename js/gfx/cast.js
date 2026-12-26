// Figurantes da entrada: a equipe atrás do lutador (balde e toalha; bandeira ou cinturão erguido), o cinegrafista que anda de costas na frente dele, a torcida debruçada na grade do corredor e o pano da bandeira nos ombros de quem entra com ela.
// Bonecos de poucos triângulos, cor chapada, sem rosto, todos com o material comum das peças (nenhum programa de vídeo novo). Só são desenhados durante a entrada: na luta ficam escondidos.
import * as THREE from 'three'; import { Kit, kitMat } from './kit.js'; import { LOW, AP } from './arena.js'; import { SI } from './pose.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, SKIN = ['#e8b78f', '#b9784e', '#844d2f', '#dba27a', '#54301f'], HAIR = ['#17120f', '#2b1c14', '#5d3d27', '#8e8c8a'], TH = .44, SH = .46, HIP = .9;
/** peça solta que gira em volta da ponta de cima (ombro, quadril, joelho) */
const part = f => { const k = new Kit(3); f(k); const m = k.mesh(); m.receiveShadow = false; return m; };
/** boneco que anda. kind: 'balde' (balde numa mão e toalha no ombro), 'pano' (bandeira ou cinturão erguido com as duas mãos), 'camera' (cinegrafista de boné, câmera no ombro). Tronco, cabeça e o que não mexe num desenho só; pernas em coxa e canela; braços soltos só em quem balança os braços */
class Extra {
  constructor(g, o) {
    const sh = o.shirt, pa = o.pants || '#1b1c21', sk = o.skin, hr = o.hair || '#17120f', kind = this.kind = o.kind, K = this.K = (o.h || 1.74) / 1.72, root = this.g = new THREE.Group(), all = this.all = []; root.scale.setScalar(K); root.visible = false; g.add(root);
    const arm = (k, s, a, b, sp = 0) => { /* braço parado: do ombro ao cotovelo (a) e à mão (b), em metros a partir do ombro */ const S = [s * (.25 + sp), 1.40, 0], E = [S[0] + a[0], S[1] + a[1], S[2] + a[2]], H = [S[0] + b[0], S[1] + b[1], S[2] + b[2]]; k.bar(S, E, .105, sh, { n: 5 }).bar(E, H, .085, sk, { n: 5 }).ball(.05, 0, H[0], H[1], H[2], sk); return H; };
    const body = part(k => {
      k.cyl(.215, .17, .50, 6, 0, 1.20, 0, sh, { s: [1, 1, .64] }).cyl(.17, .165, .17, 6, 0, .90, 0, pa, { s: [1, 1, .66] }).cyl(.05, .055, .09, 5, 0, 1.48, 0, sk).ball(.105, 0, 0, 1.60, .01, sk, { s: [.92, 1.14, 1] });
      if (kind === 'camera') k.ball(.113, 0, 0, 1.64, -.012, '#15161a', { s: [.98, .78, 1.02] }).box(.15, .02, .11, 0, 1.635, .135, '#15161a'); else k.ball(.112, 0, 0, 1.635, -.02, hr, { s: [.96, .82, 1] });
      if (kind === 'pano') { // os dois braços para cima, um pouco abertos, e o pano esticado entre as mãos
        const y = 1.40 + .50, z = .17, x = .44; for (const s of [-1, 1]) arm(k, s, [s * .09, .25, .09], [s * .19, .50, z]);
        if (o.belt) k.box(.92, .11, .02, 0, y + .01, z + .04, '#17181c').box(.26, .17, .03, 0, y + .01, z + .055, '#e2b340', { e: .25 }).box(.12, .12, .03, -.3, y + .01, z + .055, '#c99a2c', { e: .2 }).box(.12, .12, .03, .3, y + .01, z + .055, '#c99a2c', { e: .2 });
        else for (let i = 0; i < 4; i++) { const x0 = -x + i * x / 2, x1 = x0 + x / 2, d = j => Math.sin((i + j) * 1.3) * .035; k.quad([x0, y + .02, z + .04 + d(0)], [x1, y + .02, z + .04 + d(1)], [x1, y - .27, z + .05 + d(1) * 1.6], [x0, y - .27, z + .05 + d(0) * 1.6], o.c1, { j: .03 }).quad([x0, y - .27, z + .05 + d(0) * 1.6], [x1, y - .27, z + .05 + d(1) * 1.6], [x1, y - .56, z + .07 + d(1) * 2.2], [x0, y - .56, z + .07 + d(0) * 2.2], o.c2, { j: .03 }); }
      } else if (kind === 'camera') { // câmera no ombro direito, a mão esquerda segura a lente
        arm(k, -1, [-.05, -.10, .22], [.03, .10, .30]); arm(k, 1, [.02, -.20, .20], [-.20, -.02, .38]); k.box(.15, .17, .36, -.19, 1.57, .10, '#5a5f6b').cyl(.06, .07, .16, 6, -.19, 1.57, .34, '#17181c', { rx: PI / 2 }).box(.05, .05, .12, -.19, 1.68, .06, '#8a8f9a').box(.03, .03, .02, -.13, 1.64, .285, '#ff3b30', { e: 2 });
      } else if (kind === 'balde') k.box(.13, .03, .24, .2, 1.465, 0, '#f1efe8').box(.13, .2, .03, .2, 1.37, .12, '#f1efe8'); // toalha no ombro
    }); body.position.y = 0; root.add(body); all.push(body);
    this.leg = [-1, 1].map(s => { const h = new THREE.Group(), kn = new THREE.Group(); h.position.set(s * .095, HIP, 0); kn.position.y = -TH; const th = part(k => k.cyl(.078, .06, TH, 5, 0, -TH / 2, 0, pa)), sn = part(k => k.cyl(.058, .046, SH - .05, 5, 0, -(SH - .05) / 2, 0, pa).box(.09, .065, .23, 0, -SH + .033, .05, '#0f1013')); h.add(th); h.add(kn); kn.add(sn); root.add(h); all.push(th, sn); return { h, kn }; });
    this.arm = []; if (kind === 'balde' || kind === 'livre') this.arm = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .25, 1.40, 0); const m = part(k => { k.bar([0, 0, 0], [s * .02, -.29, -.01], .105, sh, { n: 5 }).bar([s * .02, -.29, -.01], [s * .02, -.56, .05], .085, sk, { n: 5 }).ball(.05, 0, s * .02, -.60, .055, sk); if (kind === 'balde' && s < 0) k.cyl(.125, .095, .23, 7, s * .02, -.83, .055, '#e9e6dd').bar([s * .02 - .11, -.72, .055], [s * .02, -.62, .055], .02, '#9a9da6').bar([s * .02 + .11, -.72, .055], [s * .02, -.62, .055], .02, '#9a9da6'); }); a.add(m); root.add(a); all.push(m); return a; });
    this.ph = 0; this.amp = 0; this.p = null;
  }
  /** leva o boneco para p olhando no rumo yaw; o passo anda com a distância percorrida (para trás, o ciclo roda ao contrário), então o pé não patina */
  move(p, yaw, dt) {
    const g = this.g, K = this.K; let d = 0; if (this.p && g.visible) { const dx = p.x - this.p.x, dz = p.z - this.p.z; d = dx * Math.sin(yaw) + dz * Math.cos(yaw); if (Math.abs(d) > .5) d = 0; /* corte: muda de lugar sem dar passo */ } (this.p ||= V()).copy(p); g.visible = true; g.rotation.y = yaw;
    this.ph += d / (1.32 * K) * 2 * PI; const mv = Math.min(1, Math.abs(d) / Math.max(1e-4, dt) / .7); this.amp += (mv - this.amp) * Math.min(1, dt * 7); const A = .40 * this.amp; let ext = 0;
    this.leg.forEach((l, i) => { const f = this.ph + i * PI, a = -A * Math.sin(f), kn = (.10 + .85 * Math.max(0, Math.cos(f)) ** 2) * this.amp; l.h.rotation.x = a; l.kn.rotation.x = kn; ext = Math.max(ext, TH * Math.cos(a) + SH * Math.cos(a + kn)); /* a perna mais esticada é a que apoia: o quadril desce até ela tocar o chão */ });
    g.position.set(p.x, p.y - (TH + SH - ext) * K, p.z);
    this.arm.forEach((a, i) => { const f = this.ph + (1 - i) * PI; a.rotation.x = (this.kind === 'balde' && i === 0 ? -.10 : -.36) * this.amp * Math.sin(f); });
  }
  hide() { this.g.visible = false; this.amp = 0; }
  dispose() { this.g.removeFromParent(); for (const m of this.all) m.geometry.dispose(); }
}
/** pano da bandeira nos ombros de quem entra: uma capa nas costas e duas pontas que descem dos ombros até as mãos. Acompanha o esqueleto a cada quadro (20 pontos) */
class Cape {
  constructor(g) { const n = 8 * 6, geo = this.geo = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3], ['aE', 1]]) geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s)); const m = this.m = new THREE.Mesh(geo, kitMat()); m.frustumCulled = false; m.visible = false; g.add(m); this.c = [new THREE.Color(), new THREE.Color()]; }
  color(c1, c2) { this.c[0].set(c1); this.c[1].set(c2); const C = this.geo.attributes.color; for (let q = 0; q < 8; q++) for (let j = 0; j < 6; j++) { const c = this.c[q % 2]; C.setXYZ(q * 6 + j, c.r, c.g, c.b); } C.needsUpdate = true; }
  /** v: corpo que anda (roupa de entrada); t: tempo, para o pano balançar */
  update(v, t) {
    const r = v.rig, K = v.k, P = this.geo.attributes.position, up = r.P[SI.neck_01].clone().sub(r.P[SI.spine_02]).normalize(), sl = r.P[SI.upperarm_l], sr = r.P[SI.upperarm_r], lf = sl.clone().sub(sr).normalize(), bk = lf.clone().cross(up).normalize().negate() /* para trás do tronco */; if (bk.dot(V(Math.sin(v.show.yaw), 0, Math.cos(v.show.yaw))) > 0) bk.negate();
    const top = (p, s) => p.clone().addScaledVector(up, .085 * K).addScaledVector(bk, .045 * K).addScaledVector(lf, s * .035 * K), L = top(sl, 1), R = top(sr, -1), M = r.P[SI.neck_01].clone().addScaledVector(bk, .125 * K).addScaledVector(up, -.01 * K), sw = Math.sin(t * 2.6) * .03 * K, low = (p, s, d, o) => p.clone().addScaledVector(up, -d * K).addScaledVector(bk, o * K + Math.abs(sw) * .6).addScaledVector(lf, s * .03 * K + sw), l1 = low(L, 1, .36, .12), m1 = low(M, 0, .36, .09), r1 = low(R, -1, .36, .12), l2 = low(L, 1, .72, .15), m2 = low(M, 0, .72, .13), r2 = low(R, -1, .72, .15);
    const hand = q => r.tip(SI['hand_' + q], V()).lerp(r.P[SI['hand_' + q]], .45), hl = hand('l'), hr = hand('r'), w = .06 * K, fr = bk.clone().negate(), sL = L.clone().addScaledVector(fr, .10 * K).addScaledVector(up, -.04 * K), sR = R.clone().addScaledVector(fr, .10 * K).addScaledVector(up, -.04 * K); let n = 0; const quad = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) P.setXYZ(n++, p.x, p.y, p.z); }, off = (p, s) => p.clone().addScaledVector(lf, s * w);
    quad(L, M, m1, l1); quad(l1, m1, m2, l2); quad(M, R, r1, m1); quad(m1, r1, r2, m2); /* capa: faixa de cima (c1) e de baixo (c2) */ quad(off(L, 1), off(L, -1), off(sL, -1), off(sL, 1)); quad(off(sL, 1), off(sL, -1), off(hl, -.7), off(hl, .7)); quad(off(R, 1), off(R, -1), off(sR, -1), off(sR, 1)); quad(off(sR, 1), off(sR, -1), off(hr, -.7), off(hr, .7)); /* as pontas: por cima do ombro e até a mão */
    P.needsUpdate = true; this.geo.computeVertexNormals(); this.m.visible = true;
  }
}
/** elenco de uma arena: torcida da grade (feita uma vez), e os bonecos de cada entrada */
export class Cast {
  static of(A) { return A.cast ||= new Cast(A); }
  constructor(A) { this.A = A; this.ex = {}; this.cape = new Cape(A.g); this.fans = this.rail(A); }
  /** torcida debruçada na grade do corredor, esticando o braço: tudo num desenho só, parado */
  rail(A) {
    const D = A.A, k = new Kit(23), R = () => k.rnd(), tops = ['#2b3244', '#8c1f2b', '#e8e3d6', '#1f5a86', '#3a3d47', '#b5822a', '#2c6b4a', '#17181c', D.c1, D.c2], r0 = AP + 5.0, r1 = D.stage - (D.small ? 2.2 : 3.4), st = D.small ? 1.25 : .66;
    for (const s of [-1, 1]) for (let r = r0 + R() * .3; r < r1; r += st * (.8 + R() * .5)) { if (R() < (D.small ? .2 : .14) || Math.abs(r - 9.2) < .45 || Math.abs(r - (D.stage - 2.2)) < .45 || (D.small && Math.abs(r - 12.4) < .5)) continue; /* vão, ou lugar do segurança */
      const p = A.at(r, s * (2.30 + R() * .08)), h = .9 + R() * .14, sh = tops[R() * tops.length | 0], sk = SKIN[R() * SKIN.length | 0], q = R() < .5 ? -1 : 1, two = R() < .3, reach = .50 + R() * .16, ry = Math.atan2(A.at(r, 0).x - p.x, A.at(r, 0).z - p.z) + (R() - .5) * .3; k.at(p.x, LOW, p.z, ry, h);
      k.cyl(.215, .17, .50, 6, 0, 1.19, .05, sh, { s: [1, 1, .64], rx: .16 }).box(.34, .92, .22, 0, .46, -.02, R() < .5 ? '#1b1c21' : '#27324a').ball(.105, 0, 0, 1.585, .10, sk, { s: [.92, 1.14, 1] }).ball(.112, 0, 0, 1.62, .075, HAIR[R() * HAIR.length | 0], { s: [.96, .82, 1] });
      for (const a of two ? [-1, 1] : [q]) { const S = [a * .24, 1.39, .09], H = [a * (.14 + R() * .1), 1.13 + R() * .16, .09 + reach], E = [(S[0] + H[0]) / 2 + a * .05, (S[1] + H[1]) / 2 - .09, (S[2] + H[2]) / 2]; k.bar(S, E, .10, sh, { n: 5 }).bar(E, H, .08, sk, { n: 5 }).box(.085, .03, .13, H[0], H[1], H[2] + .05, sk); } if (!two) { const a = -q; k.bar([a * .24, 1.39, .09], [a * .27, 1.10, .22], .10, sh, { n: 5 }).bar([a * .27, 1.10, .22], [a * .16, .98, .40], .08, sk, { n: 5 }); } /* o outro braço apoia na grade */
    } k.off(); const m = k.mesh(); m.visible = false; m.receiveShadow = false; A.g.add(m); return m;
  }
  /** monta a equipe de uma entrada. o: { crew: quantos além do treinador (0 a 2), cam: tem cinegrafista, shirt: cor do córner, c1, c2: cores do lutador, belt: é o campeão (leva o cinturão em vez da bandeira), flag: quem entra usa a bandeira nos ombros } */
  begin(o) { this.end(); const g = this.A.g; if (o.crew > 0) this.ex.balde = new Extra(g, { kind: 'balde', shirt: o.shirt, skin: SKIN[1], hair: HAIR[0], h: 1.76 }); if (o.crew > 1) this.ex.pano = new Extra(g, { kind: 'pano', shirt: o.shirt, skin: SKIN[3], hair: HAIR[2], h: 1.70, c1: o.c1, c2: o.c2, belt: o.belt }); if (o.cam) this.ex.cam = new Extra(g, { kind: 'camera', shirt: '#3b4252', pants: '#22252d', skin: SKIN[0], h: 1.75 }); this.fans.visible = true; if (o.flag) this.cape.color(o.c1, o.c2); this.flag = !!o.flag; }
  end() { for (const k in this.ex) this.ex[k].dispose(); this.ex = {}; this.fans.visible = false; this.cape.m.visible = false; }
}
