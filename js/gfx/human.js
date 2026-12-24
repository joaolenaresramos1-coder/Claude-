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
/* pele: espalhamento sob a superfície aproximado + suor + hematoma/sangue por textura */
export function skinMaterial(map, nrm, spec, fx, o) {
  const m = new THREE.MeshPhysicalMaterial({ map, normalMap: nrm, normalScale: new THREE.Vector2(o.def, o.def), roughness: .62, metalness: 0, specularIntensity: .55, clearcoat: 0, clearcoatRoughness: .28 });
  m.userData.u = { uFx: { value: fx }, uSweat: { value: .25 }, uSpec: { value: spec }, uFlush: { value: 0 } };
  if (o.suit) { m.userData.u.uSC = { value: o.suit.c }; m.userData.u.uST = { value: o.suit.t }; m.customProgramCacheKey = () => o.suit.e; }
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    if (o.suit) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uFx; uniform sampler2D uSpec; uniform float uSweat, uFlush; float gBlood; float gSuit=0.; ${o.suit ? 'varying vec3 vRest; uniform vec3 uSC,uST;' : ''}
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec4 fx=texture2D(uFx,vMapUv); vec3 c=diffuseColor.rgb;
        c=mix(c,c*vec3(1.10,.80,.76),uFlush);
        c=mix(c,c*vec3(.93,.42,.44)+vec3(.035,0.,.006),fx.r*.85);
        c=mix(c,c*vec3(.42,.27,.44),fx.b*.8);
        gBlood=smoothstep(.12,.55,fx.g); c=mix(c,vec3(.17,.004,.006),gBlood*.93); diffuseColor.rgb=c; ${o.suit ? `float ax=abs(vRest.x),y=vRest.y; float se=${o.suit.e}; gSuit=smoothstep(-.0008,.0008,se); vec3 sc=mix(uST,uSC,smoothstep(.007,.0085,se)); diffuseColor.rgb=mix(diffuseColor.rgb,sc*(1.-gBlood*.6),gSuit);` : ''} }`)
      .replace('#include <roughnessmap_fragment>', `float sp=texture2D(uSpec,vMapUv).r; float roughnessFactor=roughness*(1.18-sp*.5);
        float bead=smoothstep(.55,1.,h21(floor(vMapUv*900.)))*uSweat; roughnessFactor=mix(roughnessFactor,.30,uSweat*.62+bead*.18); roughnessFactor=mix(roughnessFactor,.17,gBlood); roughnessFactor=mix(roughnessFactor,.6,gSuit);`).replace('#include <normal_fragment_maps>', `vec3 nGeo=normal;\n#include <normal_fragment_maps>\n normal=normalize(mix(normal,nGeo,gSuit*.9));`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(
      'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
      `float nlRaw=dot(geometryNormal,directLight.direction); vec3 wr=vec3(.34,.13,.08);
       vec3 wrap=clamp((vec3(nlRaw)+wr)/((1.+wr)*(1.+wr)),0.,1.); reflectedLight.directDiffuse += wrap*directLight.color*BRDF_Lambert( material.diffuseColor );`));
  };
  return m;
}
export const SKIN_FOR = { m: ['m_afr1', 'm_afr2', 'm_asian', 'm_cauc1', 'm_cauc2', 'm_cauc3', 'm_eur', 'm_ging', 'm_bronze', 'm_aksel'], f: ['f_afr', 'f_asian', 'f_cauc'] };
const cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
let tattooPainter = null; export const setTattooPainter = f => { tattooPainter = f; };
async function paintSkin(sp, S) {
  const c = cv(S), x = c.getContext('2d'); x.drawImage(await img(`skin_${sp.skin}.jpg`), 0, 0, S, S);
  if (sp.tone) { x.globalCompositeOperation = sp.tone < 0 ? 'multiply' : 'soft-light'; x.globalAlpha = Math.abs(sp.tone); x.fillStyle = sp.tone < 0 ? '#a0694a' : '#ffe0c8'; x.fillRect(0, 0, S, S); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  // pelos: máscara x ruído de fios
  const bm = await img('mask_beard.png'), sm = await img('mask_scalp.png'), M = 1024;
  const t = cv(M), tx = t.getContext('2d', { willReadFrequently: true }); tx.drawImage(bm, 0, 0, M, M); const b = tx.getImageData(0, 0, M, M).data;
  const t2 = cv(M), t2x = t2.getContext('2d', { willReadFrequently: true }); t2x.drawImage(sm, 0, 0, M, M); const sc = t2x.getImageData(0, 0, M, M).data;
  const out = new ImageData(M, M), o = out.data, col = new THREE.Color(sp.beardColor || sp.hairColor || '#1a120c'), hc = new THREE.Color(sp.hairColor || '#1a120c');
  const rgb = q => { const k = q.clone().convertLinearToSRGB(); return [k.r * 255, k.g * 255, k.b * 255]; }, C1 = rgb(col), C2 = rgb(hc);
  const kind = sp.beard || 'none', dens = { none: 0, stubble: .42, full: .93, goatee: .9, mustache: .9 }[kind] ?? 0, buzz = sp.hair === 'buzz' ? .62 : (sp.hair && sp.hair !== 'bald' ? .5 : 0);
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
async function hairMat(name, color) {
  const it = H.items[name], map = await tex(it.tex);
  const m = new THREE.MeshStandardMaterial({ map, roughness: .55, side: THREE.DoubleSide, alphaTest: .32, color: 0xffffff });
  const c = new THREE.Color(color || '#1a120c');
  m.onBeforeCompile = sh => { sh.uniforms.uC = { value: c }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uC;').replace('#include <map_fragment>', '#include <map_fragment>\n float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=uC*(.35+pow(lum,.6)*2.4);'); };
  m.customProgramCacheKey = () => 'hair'; return m;
}
const fabricCanvas = (sp, S = 512) => null;
/** cria o lutador completo */
export async function buildHuman(sp, opt = {}) {
  const P = shape(sp), { s, lo } = normalize(P, sp), S = opt.tex || 2048;
  const root = new THREE.Group(), body = { spec: sp, root, meshes: {}, bones: {}, rest: {} };
  // esqueleto: orientação de repouso identidade em todos os ossos
  const jp = i => new THREE.Vector3(P[(H.nv + i) * 3] * s, (P[(H.nv + i) * 3 + 1] - lo) * s, P[(H.nv + i) * 3 + 2] * s), bones = [];
  for (const b of H.bones) { const o = new THREE.Bone(); o.name = b.n; const h = jp(b.h), t = jp(b.t); body.rest[b.n] = { h, t }; if (b.p >= 0) { bones[b.p].add(o); o.position.copy(h).sub(body.rest[H.bones[b.p].n].h); } else { root.add(o); o.position.copy(h); } bones.push(o); body.bones[b.n] = o; }
  root.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); body.skeleton = sk;
  const add = (n, g, m, o = {}) => { const k = new THREE.SkinnedMesh(g, m); k.name = n; k.bind(sk, new THREE.Matrix4()); k.frustumCulled = false; k.castShadow = o.cast ?? true; k.receiveShadow = true; root.add(k); body.meshes[n] = k; return k; };
  // corpo
  const vi = arr('b_vi'), idx0 = arr('b_idx'), shorts = sp.g === 'f' ? null : (sp.shorts || 'trunks'), del = new Set();
  if (shorts) for (const i of arr(shorts + '_del') || []) del.add(i);
  let idx = idx0; if (del.size) { const q = []; for (let i = 0; i < idx0.length; i += 3) if (!(del.has(vi[idx0[i]]) && del.has(vi[idx0[i + 1]]) && del.has(vi[idx0[i + 2]]))) q.push(idx0[i], idx0[i + 1], idx0[i + 2]); idx = new Uint16Array(q); }
  let suit = null;
  if (sp.g === 'f') { // uniforme feminino: tecido de compressão no próprio corpo
    const y0 = k => P[(H.nv + H.bones.find(b => b.n === k).h) * 3 + 1], x0 = P[(H.nv + H.bones.find(b => b.n === 'upperarm_l').h) * 3], cl = y0('spine_03'), sy = y0('upperarm_l');
    const nb = Array.from({ length: H.nb }, () => new Set()); for (let i = 0; i < idx0.length; i += 3) for (let j = 0; j < 3; j++) { const u = vi[idx0[i + j]], w = vi[idx0[i + (j + 1) % 3]]; nb[u].add(w); nb[w].add(u); }
    const zone = []; for (let v = 0; v < H.nb; v++) { const y = P[v * 3 + 1]; if (y > cl - .7 && y < sy + .1 && Math.abs(P[v * 3]) < x0 * .92 && P[v * 3 + 2] > .3) zone.push(v); }
    for (let it = 0; it < 60; it++) { const C = P.slice(); for (const v of zone) for (let a = 0; a < 3; a++) { let m = 0; for (const w of nb[v]) m += C[w * 3 + a]; P[v * 3 + a] = C[v * 3 + a] * .4 + m / nb[v].size * .6; } }
    for (const v of zone) P[v * 3 + 2] += .1;
    const pel = body.rest.pelvis.h.y, kn = body.rest.calf_l.h.y, ax = body.rest.upperarm_l.h.x, ay = body.rest.upperarm_l.h.y, cy = body.rest.spine_03.h.y, f = q => q.toFixed(4);
    suit = { c: new THREE.Color(sp.shortsColor || '#16181d'), t: new THREE.Color(sp.shortsTrim || '#c9a227'), e: `max(min(min(${f(pel + .12)}-y, y-${f(pel - (pel - kn) * .5)}), ${f(ax * 1.35)}-ax), min(min(y-${f(cy - .055)}, ${f(ax * .94)}-ax), max(${f(ay - .03)}-y, ax-${f(ax * .5)})))` };
  }
  const N = normals(P, vi, idx0), bg = geo(P, vi, arr('b_uv'), idx, arr('b_si'), arr('b_sw'), N, s, lo);
  const morphP = {}; bg.morphAttributes.position = []; bg.morphTargetsRelative = true;
  for (const e of EXPR) { const D = new Float32Array(P.length); addT(D, 'x_' + e, 1); morphP[e] = D; const q = pick(D, vi); for (let i = 0; i < q.length; i++) q[i] *= s; const at = new THREE.BufferAttribute(q, 3); at.name = e; bg.morphAttributes.position.push(at); }
  const skinCanvas = await paintSkin(sp, S), map = new THREE.CanvasTexture(skinCanvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const fxC = cv(1024), fx = fxC.getContext('2d'); fx.fillStyle = '#000'; fx.fillRect(0, 0, 1024, 1024); const fxT = new THREE.CanvasTexture(fxC); body.fx = { ctx: fx, tex: fxT, size: 1024 };
  const mat = skinMaterial(map, await tex('skin_nrm.jpg', false), await tex('skin_spec.jpg', false), fxT, { suit, def: sp.g === 'f' ? .45 : .35 + (sp.muscle ?? .7) * .75 - Math.max(0, (sp.weight ?? .5) - .6) * .8 });
  body.skinMat = mat; add('body', bg, mat);
  body.uvOf = (v) => { const u = arr('b_uv'); return [u[v * 2], 1 - u[v * 2 + 1]]; };
  const cloth = async (name, m, o = {}) => {
    const O = fit(name, P), cvi = arr(name + '_vi'), cidx = arr(name + '_idx'), CN = normals(O, cvi, cidx); if (o.puff) for (let i = 0; i < O.length; i++) O[i] += CN[i] * o.puff;
    const g = geo(O, cvi, arr(name + '_uv'), cidx, arr(name + '_si'), arr(name + '_sw'), CN, s, lo);
    if (o.morph) { g.morphAttributes.position = []; g.morphTargetsRelative = true; const P2 = new Float32Array(P.length);
      for (const e of EXPR) { for (let i = 0; i < P.length; i++) P2[i] = P[i] + morphP[e][i]; const q = pick(fit(name, P2), cvi), z = pick(O, cvi); for (let i = 0; i < q.length; i++) q[i] = (q[i] - z[i]) * s; g.morphAttributes.position.push(new THREE.BufferAttribute(q, 3)); } }
    return add(o.as || name, g, m, o);
  };
  const eyeM = new THREE.MeshPhysicalMaterial({ map: await tex(`eye_${sp.eye || 'brown'}.webp`), roughness: .16, specularIntensity: .7, alphaTest: .5, color: '#d8d4d0' }); await cloth('eyes', eyeM, { cast: false });
  await cloth('teeth', new THREE.MeshStandardMaterial({ map: await tex(H.items.teeth.tex), roughness: .35, color: sp.guard || '#ffffff' }), { morph: true, cast: false });
  await cloth('lashes', new THREE.MeshStandardMaterial({ map: await tex(H.items.lashes.tex), alphaTest: .4, side: THREE.DoubleSide, color: '#111' }), { morph: true, cast: false });
  { const b = 'brow' + (sp.brow || '001'), m = await hairMat(b, sp.hairColor === undefined ? '#1a120c' : sp.browColor || sp.hairColor); m.alphaTest = .08; m.transparent = true; m.depthWrite = false; await cloth(b, m, { morph: true, cast: false, as: 'brow' }); }
  if (sp.hair && H.items['hair_' + sp.hair]) await cloth('hair_' + sp.hair, await hairMat('hair_' + sp.hair, sp.hairColor), { as: 'hair' });
  await cloth('gloves', new THREE.MeshPhysicalMaterial({ color: sp.gloves || '#15161a', roughness: .46, clearcoat: .25, clearcoatRoughness: .4, side: THREE.DoubleSide }), { puff: .035 });
  if (shorts) {
    const it = H.items[shorts], fm = new THREE.MeshPhysicalMaterial({ color: sp.shortsColor || '#16181d', normalMap: await tex(it.nrm, false), roughness: .72, sheen: .5, sheenRoughness: .5, side: THREE.DoubleSide });
    stripe(fm, sp.shortsTrim || '#c9a227'); await cloth(shorts, fm, { as: 'shorts' });
  }
  body.setExpr = o => { for (const n of ['body', 'teeth', 'lashes', 'brow']) { const I = body.meshes[n]?.morphTargetInfluences; if (I) EXPR.forEach((e, i) => { if (o[e] !== undefined) I[i] = o[e]; }); } };
  body.height = (sp.height ?? 178) / 100;
  body.dispose = () => { root.removeFromParent(); for (const k in body.meshes) { body.meshes[k].geometry.dispose(); body.meshes[k].material.dispose(); } map.dispose(); fxT.dispose(); sk.dispose(); };
  return body;
}
function stripe(m, trim) { // faixa lateral + cós na bermuda, pela posição em repouso
  const c = new THREE.Color(trim);
  m.onBeforeCompile = sh => { sh.uniforms.uT = { value: c }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRn;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest=position; vRn=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRn; uniform vec3 uT;').replace('#include <map_fragment>', '#include <map_fragment>\n float sd=smoothstep(.82,.85,sign(vRest.x)*normalize(vRn).x); diffuseColor.rgb=mix(diffuseColor.rgb,uT,sd);'); };
  m.customProgramCacheKey = () => 'shorts';
}
export const getH = () => H;
export { arr as harr };
