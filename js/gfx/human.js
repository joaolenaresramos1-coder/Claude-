// Motor de corpo humano: mistura formas anatômicas (CC0 MakeHuman), veste roupas e cria a malha com esqueleto.
import * as THREE from 'three';
const TA = { float32: Float32Array, uint16: Uint16Array, int16: Int16Array, uint8: Uint8Array };
const A = 'assets/';
let H = null, BIN = null; const texCache = new Map(), imgCache = new Map();
export const EXPR = ['blink', 'jaw', 'brow', 'pain', 'smile', 'up', 'swellL', 'swellR'];

export async function loadHuman(onProg = () => {}) {
  if (H) return H;
  H = await (await fetch(A + 'human.json')).json();
  const r = await fetch(A + 'human.bin');
  if (r.body && r.body.getReader) {
    const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProg(n / 5.9e6); }
    const u = new Uint8Array(n); let o = 0; for (const p of parts) { u.set(p, o); o += p.length; } BIN = u.buffer;
  } else BIN = await r.arrayBuffer();
  return H;
}
const arr = n => { const a = H.arrays[n]; return a ? new TA[a[2]](BIN, a[0], a[1]) : null; };
export const img = src => { if (!imgCache.has(src)) imgCache.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = A + src; })); return imgCache.get(src); };
async function tex(src, srgb = true) {
  const k = src + srgb; if (!texCache.has(k)) texCache.set(k, img(src).then(i => { const t = new THREE.Texture(i); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }));
  return texCache.get(k);
}
function addT(P, name, w) {
  if (!w || !(name in H.targets)) return;
  const ix = arr('t_' + name + '_i'), d = arr('t_' + name + '_d'), s = H.targets[name] / 32767 * w;
  for (let i = 0, j = 0; i < ix.length; i++, j += 3) { const v = ix[i] * 3; P[v] += d[j] * s; P[v + 1] += d[j + 1] * s; P[v + 2] += d[j + 2] * s; }
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** posições dos vértices (metros, pé no chão) para uma ficha física */
export function shape(sp) {
  const P = new Float32Array(arr('base')), g = sp.g === 'f' ? 'female' : 'male';
  const e = sp.eth || [0, 0, 1], es = e[0] + e[1] + e[2] || 1;
  ['african', 'asian', 'caucasian'].forEach((r, i) => addT(P, `${g}_${r}`, e[i] / es));
  const m = clamp(sp.muscle ?? .7, 0, 1), w = clamp(sp.weight ?? .5, 0, 1);
  const hN = clamp(((sp.height ?? 178) - (g === 'male' ? 150 : 142)) / 62, 0, 1);
  const wW = w < .5 ? { min: 1 - w * 2, average: w * 2 } : { average: 2 - w * 2, max: w * 2 - 1 };
  for (const [mk, mw] of [['average', 1 - m], ['max', m]]) {
    for (const k in wW) addT(P, `${g}_${mk}M_${k}W`, mw * wW[k]);
    addT(P, `${g}_${mk}M_${hN < .5 ? 'min' : 'max'}H`, mw * Math.abs(hN * 2 - 1));
  }
  for (const k in sp.f || {}) { const v = sp.f[k]; if (k.startsWith('hs_')) addT(P, k, v); else addT(P, k + (v < 0 ? '-' : '+'), Math.abs(v)); }
  return P;
}
function normalize(P, sp) { // escala p/ altura exata e põe o pé no zero
  let lo = 1e9, hi = -1e9; for (let i = 0; i < H.nb; i++) { const y = P[i * 3 + 1]; if (y < lo) lo = y; if (y > hi) hi = y; }
  const s = (sp.height ?? 178) / 100 / (hi - lo); return { s, lo };
}
function fit(name, P) {
  const it = H.items[name], ref = arr(name + '_ref'), bar = arr(name + '_bar'), off = arr(name + '_off'), n = ref.length / 3, O = new Float32Array(n * 3);
  const sc = [0, 1, 2].map(a => { const k = it.scale['xyz'[a]]; return k ? Math.abs(P[k[0] * 3 + a] - P[k[1] * 3 + a]) / k[2] : 1; });
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { let v = off[i * 3 + a] * sc[a]; for (let j = 0; j < 3; j++) v += bar[i * 3 + j] * P[ref[i * 3 + j] * 3 + a]; O[i * 3 + a] = v; }
  return O;
}
const pick = (O, vi) => { const R = new Float32Array(vi.length * 3); for (let i = 0; i < vi.length; i++) { const v = vi[i] * 3; R[i * 3] = O[v]; R[i * 3 + 1] = O[v + 1]; R[i * 3 + 2] = O[v + 2]; } return R; };
function normals(P, vi, idx) { // suaves por vértice original (sem costura de uv)
  const N = new Float32Array(P.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = vi[idx[i]] * 3, b = vi[idx[i + 1]] * 3, c = vi[idx[i + 2]] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return N;
}
function geo(P, vi, uv, idx, si, sw, N, s, lo) {
  const g = new THREE.BufferGeometry(), p = pick(P, vi);
  for (let i = 0; i < p.length; i += 3) { p[i] *= s; p[i + 1] = (p[i + 1] - lo) * s; p[i + 2] *= s; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(pick(N, vi), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
/* pele low poly: uma cor chapada por faceta (amostra a pele no centro da face) + hematoma e sangue por faceta */
export function skinMaterial(map, fx, o) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: .62, metalness: 0, flatShading: true });
  m.userData.u = { uFx: { value: fx }, uSweat: { value: 0 }, uFlush: { value: 0 } }; if (o.suit) { m.userData.u.uSC = { value: o.suit.c }; m.userData.u.uST = { value: o.suit.t }; } m.customProgramCacheKey = () => 'skin' + (o.suit ? o.suit.e : '');
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cuv; flat varying vec2 vC; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vC=cuv; vRest=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uFx; uniform float uSweat, uFlush; flat varying vec2 vC; varying vec3 vRest; float gBlood, gSuit=0.; ${o.suit ? 'uniform vec3 uSC,uST;' : ''}`)
      .replace('#include <map_fragment>', `{ vec3 c=textureLod(map,vC,1.6).rgb; vec4 fx=textureLod(uFx,vC,1.); c=mix(c,c*vec3(1.08,.82,.78),uFlush);
        c=mix(c,c*vec3(.95,.45,.46),fx.r*.8); c=mix(c,c*vec3(.45,.3,.48),fx.b*.8); vec4 fb=texture2D(uFx,vMapUv); gBlood=smoothstep(.25,.5,max(fx.g,fb.g*.95)); c=mix(c,vec3(.27,.008,.012),gBlood*.92); diffuseColor.rgb=c;
        ${o.suit ? `float ax=abs(vRest.x),y=vRest.y; float se=${o.suit.e}; gSuit=step(0.,se); diffuseColor.rgb=mix(diffuseColor.rgb,mix(uST,uSC,step(.012,se)),gSuit);` : ''} }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.34,uSweat); roughnessFactor=mix(roughnessFactor,.2,gBlood); roughnessFactor=mix(roughnessFactor,.7,gSuit);');
  };
  return m;
}
export const SKIN_FOR = { m: ['m_afr1', 'm_afr2', 'm_asian', 'm_cauc1', 'm_cauc2', 'm_cauc3', 'm_eur', 'm_ging', 'm_bronze', 'm_aksel'], f: ['f_afr', 'f_asian', 'f_cauc'] };
const cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
let tattooPainter = null; export const setTattooPainter = f => { tattooPainter = f; };
async function paintSkin(sp, S) {
  const c = cv(S), x = c.getContext('2d'); x.drawImage(await img(`skin_${sp.skin}.jpg`), 0, 0, S, S);
  if (sp.tone) { x.globalCompositeOperation = sp.tone < 0 ? 'multiply' : 'soft-light'; x.globalAlpha = Math.abs(sp.tone); x.fillStyle = sp.tone < 0 ? '#a0694a' : '#ffe0c8'; x.fillRect(0, 0, S, S); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  { x.globalCompositeOperation = 'multiply'; x.globalAlpha = sp.g === 'f' ? .35 : clamp(.35 + (sp.muscle ?? .7) * .65 - Math.max(0, (sp.weight ?? .5) - .55), .2, 1); x.drawImage(await img('muscle.jpg'), 0, 0, S, S); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  // pelos: máscara x ruído de fios
  const bm = await img('mask_beard.png'), sm = await img('mask_scalp.png'), M = 512;
  const t = cv(M), tx = t.getContext('2d', { willReadFrequently: true }); tx.drawImage(bm, 0, 0, M, M); const b = tx.getImageData(0, 0, M, M).data;
  const t2 = cv(M), t2x = t2.getContext('2d', { willReadFrequently: true }); t2x.drawImage(sm, 0, 0, M, M); const sc = t2x.getImageData(0, 0, M, M).data;
  const out = new ImageData(M, M), o = out.data, col = new THREE.Color(sp.beardColor || sp.hairColor || '#1a120c'), hc = new THREE.Color(sp.hairColor || '#1a120c');
  const rgb = q => { const k = q.clone().convertLinearToSRGB(); return [k.r * 255, k.g * 255, k.b * 255]; }, C1 = rgb(col), C2 = rgb(hc);
  const kind = sp.beard || 'none', dens = { none: 0, stubble: .5, full: .9, big: .9, goatee: .9, mustache: .9 }[kind] ?? 0, buzz = sp.hair === 'buzz' ? .62 : (sp.hair && sp.hair !== 'bald' ? .5 : 0);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < M * M; i++) {
    const j = i * 4; let a = kind === 'goatee' ? Math.max(b[j + 1], b[j + 2]) : kind === 'mustache' ? b[j + 1] : Math.max(b[j], kind === 'none' ? 0 : b[j + 1]);
    a = a / 255 * dens; const h = sc[j] / 255 * buzz, r = rnd(); let k = 0, C = C1;
    if (a > 0) k = a * (kind === 'stubble' ? .35 + r * .75 : .6 + r * .5); if (h > k) { k = h * (.55 + r * .6); C = C2; }
    o[j] = C[0]; o[j + 1] = C[1]; o[j + 2] = C[2]; o[j + 3] = Math.min(255, k * 255);
  }
  tx.putImageData(out, 0, 0); x.drawImage(t, 0, 0, S, S);
  if (tattooPainter && sp.tattoo?.length) await tattooPainter(x, S, sp);
  return c;
}
const flat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, flatShading: true, side: THREE.DoubleSide, ...o });
/** separa triângulos (faceta = 3 vértices próprios) */
function facet(P, tris, uvOf, siOf, swOf, s, lo, extra) {
  const n = tris.length, p = new Float32Array(n * 3), uv = new Float32Array(n * 2), cu = new Float32Array(n * 2), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  for (let i = 0; i < n; i += 3) { let cx = 0, cy = 0; for (let j = 0; j < 3; j++) { const k = tris[i + j], u = uvOf(k), q = P(k), e = i + j; p[e * 3] = q[0] * s; p[e * 3 + 1] = (q[1] - lo) * s; p[e * 3 + 2] = q[2] * s; uv[e * 2] = u[0]; uv[e * 2 + 1] = u[1]; cx += u[0] / 3; cy += u[1] / 3; for (let a = 0; a < 4; a++) { si[e * 4 + a] = siOf(k, a); sw[e * 4 + a] = swOf(k, a); } } for (let j = 0; j < 3; j++) { cu[(i + j) * 2] = cx; cu[(i + j) * 2 + 1] = cy; } }
  const g = new THREE.BufferGeometry(), A = (n, a, k, z) => g.setAttribute(n, new THREE.BufferAttribute(a, k, z)); A('position', p, 3); A('uv', uv, 2); A('cuv', cu, 2); A('skinIndex', si, 4); A('skinWeight', sw, 4, true); g.computeVertexNormals(); return g;
}
export const HAIRS = { bald: 'Careca', buzz: 'Raspado', short: 'Curto', fade: 'Degradê', flat: 'Topete', mohawk: 'Moicano', curly: 'Cacheado', afro: 'Black power', long: 'Comprido', slick: 'Para trás', pony: 'Rabo de cavalo', braids: 'Tranças', bun: 'Coque' };
export const BEARDS = { none: 'Sem barba', stubble: 'Por fazer', full: 'Cheia', big: 'Barbão', goatee: 'Cavanhaque', mustache: 'Bigode' };
/** cria o lutador completo */
export async function buildHuman(sp, opt = {}) {
  if (sp.g === 'f') sp = { ...sp, brow: sp.brow && sp.brow !== '001' ? sp.brow : '006', f: { eyeSize: .45, upperLip: .5, lowerLip: .5, chinWidth: -.4, jaw: -.3, browOut: -.4, neckW: -.35, ...(sp.f || {}) } };
  const P = shape(sp), { s, lo } = normalize(P, sp), S = opt.tex || 2048;
  const root = new THREE.Group(), body = { spec: sp, root, meshes: {}, bones: {}, rest: {} };
  // esqueleto: orientação de repouso identidade em todos os ossos
  const jp = i => new THREE.Vector3(P[(H.nv + i) * 3] * s, (P[(H.nv + i) * 3 + 1] - lo) * s, P[(H.nv + i) * 3 + 2] * s), bones = [];
  for (const b of H.bones) { const o = new THREE.Bone(); o.name = b.n; const h = jp(b.h), t = jp(b.t); body.rest[b.n] = { h, t }; if (b.p >= 0) { bones[b.p].add(o); o.position.copy(h).sub(body.rest[H.bones[b.p].n].h); } else { root.add(o); o.position.copy(h); } bones.push(o); body.bones[b.n] = o; }
  root.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); body.skeleton = sk;
  const add = (n, g, m, o = {}) => { const k = new THREE.SkinnedMesh(g, m); k.name = n; k.bind(sk, new THREE.Matrix4()); k.frustumCulled = false; k.castShadow = o.cast ?? true; k.receiveShadow = true; root.add(k); body.meshes[n] = k; return k; };
  // ---- corpo low poly (proxy anatômico que acompanha todas as formas) ----
  const L = sp.g === 'f' ? 'low_f' : 'low_m', vi = arr(L + '_vi'), idx = arr(L + '_idx'), uvA = arr(L + '_uv'), SIa = arr(L + '_si'), SWa = arr(L + '_sw'), ref = arr(L + '_ref'), bar = arr(L + '_bar'), nV = ref.length / 3;
  const bi = n => H.bones.findIndex(b => b.n === n), jy = n => P[(H.nv + H.bones[bi(n)].h) * 3 + 1], jx = n => P[(H.nv + H.bones[bi(n)].h) * 3];
  const O = fit(L, P), shorts = sp.g === 'f' ? null : (sp.shorts || 'trunks'); let suit = null;
  const nbr = Array.from({ length: nV }, () => new Set()); for (let i = 0; i < idx.length; i += 3) for (let j = 0; j < 3; j++) { const a = vi[idx[i + j]], b = vi[idx[i + (j + 1) % 3]]; nbr[a].add(b); nbr[b].add(a); }
  if (sp.g === 'f') { // uniforme de compressão: tecido no próprio corpo
    const cl = jy('spine_03'), sy = jy('upperarm_l'), x0 = jx('upperarm_l'), zone = []; for (let v = 0; v < nV; v++) if (O[v * 3 + 1] > cl - .6 && O[v * 3 + 1] < sy && Math.abs(O[v * 3]) < x0 * .9 && O[v * 3 + 2] > .3) zone.push(v);
    for (let it = 0; it < 5; it++) { const C = O.slice(); for (const v of zone) for (let a = 0; a < 3; a++) { let m = 0; for (const w of nbr[v]) m += C[w * 3 + a]; O[v * 3 + a] = C[v * 3 + a] * .5 + m / nbr[v].size * .5; } } for (const v of zone) O[v * 3 + 2] += .08;
    const pel = body.rest.pelvis.h.y, kn = body.rest.calf_l.h.y, ax = body.rest.upperarm_l.h.x, ay = body.rest.upperarm_l.h.y, cy = body.rest.spine_03.h.y, f = q => q.toFixed(4);
    suit = { c: new THREE.Color(sp.shortsColor || '#16181d'), t: new THREE.Color(sp.shortsTrim || '#c9a227'), e: `max(min(min(${f(pel + .12)}-y, y-${f(pel - (pel - kn) * .5)}), ${f(ax * 1.35)}-ax), min(min(y-${f(cy - .055)}, ${f(ax * .94)}-ax), max(${f(ay - .03)}-y, ax-${f(ax * .5)})))` };
  }
  const NN = normals(O, vi, idx), at = (o, i) => { const v = vi[i] * 3; return [o[v], o[v + 1], o[v + 2]]; }, uvOf = i => [uvA[i * 2], uvA[i * 2 + 1]], siOf = (i, a) => SIa[i * 4 + a], swOf = (i, a) => SWa[i * 4 + a];
  const del = new Set(shorts ? arr(shorts + '_del') || [] : []), hid = v => del.has(ref[v * 3]) && del.has(ref[v * 3 + 1]) && del.has(ref[v * 3 + 2]), tris = []; for (let i = 0; i < idx.length; i += 3) if (!(hid(vi[idx[i]]) && hid(vi[idx[i + 1]]) && hid(vi[idx[i + 2]]))) tris.push(idx[i], idx[i + 1], idx[i + 2]);
  const bg = facet(i => at(O, i), tris, uvOf, siOf, swOf, s, lo), morphP = {}; bg.morphAttributes.position = []; bg.morphTargetsRelative = true;
  for (const e of EXPR) { const D = new Float32Array(P.length); addT(D, 'x_' + e, 1); morphP[e] = D; const q = new Float32Array(tris.length * 3); for (let i = 0; i < tris.length; i++) { const v = vi[tris[i]] * 3; for (let a = 0; a < 3; a++) q[i * 3 + a] = (bar[v] * D[ref[v] * 3 + a] + bar[v + 1] * D[ref[v + 1] * 3 + a] + bar[v + 2] * D[ref[v + 2] * 3 + a]) * s; } bg.morphAttributes.position.push(new THREE.BufferAttribute(q, 3)); }
  const skinCanvas = await paintSkin(sp, 512), map = new THREE.CanvasTexture(skinCanvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const fxC = cv(256), fx = fxC.getContext('2d'); fx.fillStyle = '#000'; fx.fillRect(0, 0, 256, 256); const fxT = new THREE.CanvasTexture(fxC); body.fx = { ctx: fx, tex: fxT, size: 256 };
  const mat = skinMaterial(map, fxT, { suit }); body.skinMat = mat; add('body', bg, mat); body.skinCanvas = skinCanvas;
  // ponto da pele mais próximo (para marcar hematoma/sangue): x,y,z em repouso
  body.uvAt = (x, y, z) => { let b = 0, bd = 1e9; const q = bg.attributes.position.array; for (let i = 0; i < q.length; i += 3) { const d = (q[i] - x) ** 2 + (q[i + 1] - y) ** 2 + (q[i + 2] - z) ** 2; if (d < bd) { bd = d; b = i / 3; } } return [bg.attributes.uv.getX(b), 1 - bg.attributes.uv.getY(b)]; };
  // casca extrudada sobre facetas escolhidas (cabelo, barba, luva)
  const shell = (name, keep, thick, m, up = 0) => { const q = []; for (let i = 0; i < idx.length; i += 3) if (keep(idx[i], idx[i + 1], idx[i + 2])) q.push(idx[i], idx[i + 1], idx[i + 2]); if (!q.length) return; const inn = new Map(); for (let i = 0; i < idx.length; i += 3) { const k = keep(idx[i], idx[i + 1], idx[i + 2]); for (let j = 0; j < 3; j++) { const v = vi[idx[i + j]]; inn.set(v, (inn.get(v) ?? true) && k); } } const T = new Map();
    const pos = i => { const v = vi[i]; if (!T.has(v)) { const t = thick(at(O, i), v, inn.get(v)), o = v * 3; T.set(v, [O[o] + NN[o] * t, O[o + 1] + NN[o + 1] * t + (inn.get(v) ? up * t : 0), O[o + 2] + NN[o + 2] * t]); } return T.get(v); }; const g = facet(pos, q, uvOf, siOf, swOf, s, lo); return add(name, g, m); };
  const rnd = v => { const x = Math.sin(v * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, head = body.rest.head.h, hdY = P[(H.nv + H.bones[bi('head')].h) * 3 + 1], hdZ = P[(H.nv + H.bones[bi('head')].h) * 3 + 2];
  const smp = async f => { const c = cv(256), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(await img(f), 0, 0, 256, 256); const d = x.getImageData(0, 0, 256, 256).data; return i => { const k = (Math.min(255, Math.floor((1 - uvA[i * 2 + 1]) * 256)) * 256 + Math.min(255, Math.floor(uvA[i * 2] * 256))) * 4; return [d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]; }; };
  const hs = sp.hair || 'buzz', hc = sp.hairColor || '#1a120c'; if (!['bald', 'buzz'].includes(hs)) {
    const M = await smp('mask_scalp.png'), keep = (a, b, c) => M(a)[0] + M(b)[0] + M(c)[0] > (sp.g === 'f' ? 1.0 : 1.4), top = Math.max(...Array.from({ length: nV }, (_, v) => O[v * 3 + 1])), hh = top - hdY; const K = { short: .16, fade: .17, flat: .17, mohawk: .42, curly: .3, afro: .46, long: .2, slick: .17, pony: .17, braids: .16, bun: .17 }[hs];
    shell('hair', keep, (p, v, inn) => { const y = (p[1] - hdY) / hh, x = Math.abs(p[0]) / .75, t = clamp((y - .62) / .3, 0, 1); let k = K * (.8 + rnd(v) * .45); if (hs === 'fade') k *= .12 + t * 1.1; else if (hs === 'flat') k *= .15 + t * (1.1 + (p[2] > hdZ + .3 ? .7 : 0)); else if (hs === 'mohawk') k = x < .3 ? K * (.5 + t * .9) * (.85 + rnd(v) * .3) : .02; else if (hs === 'curly') k = K * (.35 + rnd(v) * 1.1); else if (hs === 'slick') k *= .5 + t * .7; return inn ? k : k * (hs === 'afro' ? .5 : sp.g === 'f' ? .6 : .3) + .02; }, flat(hc, { roughness: .8 }), hs === 'flat' ? .7 : hs === 'afro' ? .35 : 0);
    const cone = (pts, r0, r1) => { const g = []; const sd = 6; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], ra = lerpN(r0, r1, i / (pts.length - 1)) * (i % 2 ? 1 : .78), rb = lerpN(r0, r1, (i + 1) / (pts.length - 1)) * (i % 2 ? .78 : 1); for (let j = 0; j < sd; j++) { const A1 = j / sd * 6.283, A2 = (j + 1) / sd * 6.283, q = (c, r, an) => [c[0] + Math.cos(an) * r, c[1], c[2] + Math.sin(an) * r]; const w = [q(a, ra, A1), q(a, ra, A2), q(b, rb, A1), q(b, rb, A2)]; g.push(...w[0], ...w[2], ...w[1], ...w[1], ...w[2], ...w[3]); } } return g; }, lerpN = (a, b, t) => a + (b - a) * t;
    const hang = (g) => { const n = g.length / 3, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const y = g[i * 3 + 1], hd = clamp((y - (head.y - .10)) / .1, 0, 1); si[i * 4] = bi('head'); si[i * 4 + 1] = bi('spine_03'); sw[i * 4] = Math.round(hd * 255); sw[i * 4 + 1] = 255 - sw[i * 4]; } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(g), 3)); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); G.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); G.computeVertexNormals(); add('hair2', G, flat(hc, { roughness: .8 })); };
    const hy = head.y, hz = head.z, sc2 = body.height || (sp.height ?? 178) / 178, bk = hz - .105 * sc2;
    if (hs === 'pony') hang(cone([[0, hy + .12, bk + .02], [0, hy + .11, bk - .05], [0, hy + .04, bk - .085], [0, hy - .04, bk - .09], [0, hy - .12, bk - .085], [0, hy - .19, bk - .075]], .032, .008)); if (hs === 'bun') hang(cone([[0, hy + .17, bk], [0, hy + .155, bk - .02], [0, hy + .12, bk - .03], [0, hy + .085, bk - .02], [0, hy + .07, bk]], .045, .03));
    if (hs === 'braids') hang([1, -1].flatMap(k => cone(Array.from({ length: 11 }, (_, i) => [k * (.055 + .012 * Math.sin(i * .5)), hy + .06 - i * .028, bk + .015 - Math.min(i, 3) * .012]), .021, .01))); if (hs === 'long') hang([-3, -2, -1, 0, 1, 2, 3].flatMap(k => cone(Array.from({ length: 7 }, (_, i) => [k * .026, hy + .10 - i * .038, bk + .012 + Math.abs(k) * .018 - i * .002]), .034, .014)));
  }
  if (['full', 'big', 'goatee'].includes(sp.beard)) { const M = await smp('mask_beard.png'), ch = i => { const m = M(i); return sp.beard === 'goatee' ? Math.max(m[1], m[2]) : m[0]; }; shell('beard', (a, b, c) => ch(a) + ch(b) + ch(c) > 1.7, (p, v, inn) => (inn ? (sp.beard === 'big' ? .3 : .12) * (.8 + rnd(v) * .5) : .025), flat(sp.beardColor || hc, { roughness: .85 })); }
  { // luva de MMA: mão e primeira falange, com punho reforçado
    const W = (i, t) => { let w = 0; for (let a = 0; a < 4; a++) if (t(H.bones[SIa[i * 4 + a]].n)) w += SWa[i * 4 + a]; return w / 255; }, hx = Math.abs(jx('hand_l')), wrist = i => { const p = at(O, i), sd = p[0] > 0 ? 'l' : 'r', a = bi('lowerarm_' + sd), h = H.bones[a].h, t = H.bones[a].t, A = (H.nv + h) * 3, B = (H.nv + t) * 3; let d = 0, l = 0; for (let k = 0; k < 3; k++) { const e = P[B + k] - P[A + k]; d += (p[k] - P[A + k]) * e; l += e * e; } return d / l; };
    const isG = i => W(i, n => /hand|_01_[lr]$/.test(n) && !/spine|clav/.test(n)) > .5 || (W(i, n => /lowerarm/.test(n)) > .4 && wrist(i) > .82); const knuck = i => W(i, n => /(index|middle|ring|pinky)_01/.test(n)); shell('gloves', (a, b, c) => isG(a) && isG(b) && isG(c), (p, v, inn) => .045 + (inn ? .03 : 0), flat(sp.gloves || '#17181c', { roughness: .5 }));
  }
  const cloth = async (name, m, o = {}) => { const O = fit(name, P), cvi = arr(name + '_vi'), cidx = arr(name + '_idx'), CN = normals(O, cvi, cidx); if (o.puff) for (let i = 0; i < O.length; i++) O[i] += CN[i] * o.puff; const g = geo(O, cvi, arr(name + '_uv'), cidx, arr(name + '_si'), arr(name + '_sw'), CN, s, lo);
    if (o.morph) { g.morphAttributes.position = []; g.morphTargetsRelative = true; const P2 = new Float32Array(P.length); for (const e of EXPR) { for (let i = 0; i < P.length; i++) P2[i] = P[i] + morphP[e][i]; const q = pick(fit(name, P2), cvi), z = pick(O, cvi); for (let i = 0; i < q.length; i++) q[i] = (q[i] - z[i]) * s; g.morphAttributes.position.push(new THREE.BufferAttribute(q, 3)); } } return add(o.as || name, g, m, o); };
  await cloth('eyes', new THREE.MeshStandardMaterial({ map: await tex(`eye_${sp.eye || 'brown'}.webp`), roughness: .3, alphaTest: .5, color: '#e6e2de' }), { cast: false });
  await cloth('teeth', new THREE.MeshStandardMaterial({ map: await tex(H.items.teeth.tex), roughness: .4, color: sp.guard || '#ffffff' }), { morph: true, cast: false });
  { const b = 'brow' + (H.items['brow' + sp.brow] ? sp.brow : '001'); const m = new THREE.MeshStandardMaterial({ map: await tex(H.items[b].tex), alphaTest: .3, roughness: .9, side: THREE.DoubleSide }), c = new THREE.Color(sp.browColor || hc); m.onBeforeCompile = sh => { sh.uniforms.uC = { value: c }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uC;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb=uC;'); }; m.customProgramCacheKey = () => 'brow'; await cloth(b, m, { morph: true, cast: false, as: 'brow' }); }
  if (shorts) { const fm = flat(sp.shortsColor || '#16181d', { roughness: .8 }); stripe(fm, sp.shortsTrim || '#c9a227'); await cloth(shorts, fm, { as: 'shorts', puff: .02 }); }
  body.setExpr = o => { for (const n of ['body', 'teeth', 'brow']) { const I = body.meshes[n]?.morphTargetInfluences; if (I) EXPR.forEach((e, i) => { if (o[e] !== undefined) I[i] = o[e]; }); } };
  body.height = (sp.height ?? 178) / 100;
  body.dispose = () => { root.removeFromParent(); for (const k in body.meshes) { body.meshes[k].geometry.dispose(); body.meshes[k].material.dispose(); } map.dispose(); fxT.dispose(); sk.dispose(); };
  return body;
}
function stripe(m, trim) { // faixa lateral + cós na bermuda, pela posição em repouso
  const c = new THREE.Color(trim);
  m.onBeforeCompile = sh => { sh.uniforms.uT = { value: c }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRn;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest=position; vRn=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRn; uniform vec3 uT;').replace('#include <map_fragment>', '#include <map_fragment>\n float sd=step(.86,sign(vRest.x)*normalize(vRn).x); diffuseColor.rgb=mix(diffuseColor.rgb,uT,sd);'); };
  m.customProgramCacheKey = () => 'shorts';
}
export const getH = () => H;
export { arr as harr };
