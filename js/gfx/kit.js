// Peças low poly: junta tudo num único desenho, com cor por face e brilho próprio nas luzes.
import * as THREE from 'three';
const C = new THREE.Color(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ONE = V(1, 1, 1);
export const canvasTex = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t; };
let MAT = null;
export const kitMat = () => { if (MAT) return MAT; const m = MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE;varying float vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=aE;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vE;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor*vE;'); }; m.customProgramCacheKey = () => 'kit'; return m; };
export class Kit {
  constructor(seed = 7) { this.P = []; this.N = []; this.C = []; this.E = []; this.s = seed; this.base = null; }
  rnd() { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }
  /** referencial local para as próximas peças: posição e giro em Y */
  at(x = 0, y = 0, z = 0, ry = 0, k = 1) { this.base = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(EU.set(0, ry, 0)), V(k, k, k)); return this; }
  off() { this.base = null; return this; }
  geo(g, c, o = {}) { g = g.index ? g.toNonIndexed() : g; if (o.x || o.y || o.z || o.rx || o.ry || o.rz || o.s) { const s = o.s || 1, sv = Array.isArray(s) ? V(...s) : V(s, s, s); g.applyMatrix4(M4.compose(V(o.x || 0, o.y || 0, o.z || 0), Q.setFromEuler(EU.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), sv)); } if (this.base && !o.abs) g.applyMatrix4(this.base); const p = g.attributes.position.array, e = o.e || 0, j = o.j ?? .035, a = V(), b = V(), n = V(); for (let i = 0; i < p.length; i += 9) { a.set(p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]); b.set(p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]); n.crossVectors(a, b); if (n.lengthSq() < 1e-14) continue; n.normalize(); C.set(typeof c === 'function' ? c(p, i, n) : c); const k = 1 + (this.rnd() - .5) * 2 * j; for (let t = 0; t < 9; t += 3) { this.P.push(p[i + t], p[i + t + 1], p[i + t + 2]); this.N.push(n.x, n.y, n.z); this.C.push(C.r * k, C.g * k, C.b * k); this.E.push(e); } } return this; }
  box(w, h, d, x, y, z, c, o = {}) { return this.geo(new THREE.BoxGeometry(w, h, d), c, { ...o, x, y, z }); }
  cyl(r1, r2, h, n, x, y, z, c, o = {}) { return this.geo(new THREE.CylinderGeometry(r1, r2, h, n, 1), c, { ...o, x, y, z }); }
  ball(r, d, x, y, z, c, o = {}) { return this.geo(new THREE.IcosahedronGeometry(r, d), c, { ...o, x, y, z }); }
  cone(r, h, n, x, y, z, c, o = {}) { return this.geo(new THREE.ConeGeometry(r, h, n), c, { ...o, x, y, z }); }
  quad(a, b, c, d, col, o = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3)); return this.geo(g, col, o); }
  /** barra entre dois pontos */
  bar(a, b, w, c, o = {}) { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(), n = o.n || 4, g = new THREE.CylinderGeometry(w / 1.414, w / 1.414, l, n, 1); if (n === 4) g.rotateY(Math.PI / 4); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); A.add(B).multiplyScalar(.5); return this.geo(g, c, { ...o, x: A.x, y: A.y, z: A.z }); }
  mesh(mat) { const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); f('position', this.P, 3); f('normal', this.N, 3); f('color', this.C, 3); f('aE', this.E, 1); const m = new THREE.Mesh(g, mat || kitMat()); m.receiveShadow = true; return m; }
}
export { ONE };
