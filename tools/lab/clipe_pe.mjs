// Conserta nos clipes a perna que a captura gravou do avesso. Quando o joelho passa de 90 graus (calcanhar no bumbum na corrida, corpo encolhido no mortal, agachado da dança)
// o arquivo de origem trouxe o joelho espelhado (118 virou 62) e o pé de sola para cima. Aqui o joelho volta a passar de 90 e o pé volta ao lugar; os quadros da virada são costurados com os vizinhos.
// Só mexe em canela e pé, e só nos quadros com o pé do avesso. Pode rodar de novo à vontade: em clipe já certo não muda nada (rode outra vez se assets/clips.b64.json for trocado).
// uso: node --import ./tools/pose/hook.mjs tools/lab/clipe_pe.mjs [ver] [clipe ...]   ("ver" só mostra; sem clipe: w_corre mortal estrela estrela2 d_salsa d_russa2)
import fs from 'fs'; import * as THREE from 'three'; import { SI, NS } from '../../js/gfx/pose.js';
const D = 180 / Math.PI, Qn = (x, y, z, a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z), a / D), A = process.argv.slice(2), ver = A[0] === 'ver'; if (ver) A.shift(); const L = A.length ? A : ['w_corre', 'mortal', 'estrela', 'estrela2', 'd_salsa', 'd_russa2'];
const C = JSON.parse(fs.readFileSync('assets/clips.json')).clips, B = Buffer.from(JSON.parse(fs.readFileSync('assets/clips.b64.json', 'utf8')), 'base64'), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length); let ch = 0;
for (const n of L) {
  const c = C[n], q = new Int16Array(buf, c.o, c.n * NS * 4), get = (f, k) => new THREE.Quaternion(...q.subarray((f * NS + k) * 4, (f * NS + k) * 4 + 4)).normalize(), N = c.n;
  for (const s of 'lr') {
    const T = SI['thigh_' + s], K = T + 1, F = T + 2, neu = Qn(0, 0, 1, s === 'l' ? -20 : 20), R = []; let bad = 0;
    for (let f = 0; f < N; f++) { // qual das quatro leituras do pé fica mais perto do pé de gente
      const t = get(f, T), k = t.clone().invert().multiply(get(f, K)), x = 2 * Math.atan2(k.x, k.w) * D, r = get(f, K).invert().multiply(get(f, F)); let b = null; for (const [fx, fz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const v = r.clone(); if (fx) v.premultiply(Qn(1, 0, 0, 180)); if (fz) v.multiply(Qn(0, 0, 1, 180)); const a = v.angleTo(neu) * D - (fx || fz ? 0 : 12); if (!b || a < b.a) b = { a, fx, fz, v }; }
      const w = ((x + 180) % 360 + 360) % 360 - 180; R.push({ t, k: b.fx ? 180 - w : w, v: b.v, ok: b.a < 58, fl: b.fx || b.fz, a: b.a, w }); }
    if (!R.some(r => r.fl)) continue; const near = i => R[i]?.fl || R[i - 1]?.fl || R[i + 1]?.fl; for (let f = 0; f < N; f++) if (!R[f].ok && near(f)) { bad++; let a = f, b = f; while (a >= 0 && !R[a].ok) a--; while (b < N && !R[b].ok) b++; const A0 = R[Math.max(0, a)], B0 = R[Math.min(N - 1, b)]; const u = a < 0 ? 1 : b >= N ? 0 : (f - a) / (b - a); R[f].v = A0.v.clone().slerp(B0.v, u); R[f].k = (a < 0 ? B0.k : b >= N ? A0.k : A0.k + (B0.k - A0.k) * u); R[f].fl = 1; }
    let o = '', pr = null; for (let f = 0; f < N; f++) if (R[f].fl) { const kq = R[f].t.clone().multiply(Qn(1, 0, 0, R[f].k)), fq = kq.clone().multiply(R[f].v); for (const [i, Q] of [[K, kq], [F, fq]]) { const p = (f * NS + i) * 4, old = new THREE.Quaternion(...q.subarray(p, p + 4)), pv = f ? get(f - 1, i) : old; if (Q.dot(pv) < 0) Q.set(-Q.x, -Q.y, -Q.z, -Q.w); if (!ver) [Q.x, Q.y, Q.z, Q.w].forEach((v, j) => q[p + j] = Math.round(v * 32767)); } ch++; o += ` ${f}:${R[f].w.toFixed(0)}>${R[f].k.toFixed(0)}`; } void pr;
    console.log(`${n} perna ${s}: ${R.filter(r => r.fl).length} de ${N} quadros (${bad} costurados) joelho${o}`);
  }
}
if (!ver && ch) fs.writeFileSync('assets/clips.b64.json', JSON.stringify(Buffer.from(buf).toString('base64'))); console.log(ver ? 'só olhei' : ch + ' quadros gravados');
