// Cópia dos salvamentos na conta de quem joga (cada pessoa só enxerga a sua). Sem conta, o jogo segue só com o navegador.
const pack = async o => { const s = JSON.stringify(o); if (typeof CompressionStream === 'undefined') return 'J' + s; const b = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return 'Z' + btoa(t); };
const unpack = async z => z[0] === 'J' ? JSON.parse(z.slice(1)) : JSON.parse(await new Response(new Blob([Uint8Array.from(atob(z.slice(1)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
const PART = 180000, nap = ms => new Promise(o => setTimeout(o, ms)), late = (p, ms) => Promise.race([p, nap(ms).then(() => { throw { code: 'unavailable' }; })]);
/** junta o que está no aparelho com o que está na conta: por item, vale o mais novo; apagado não volta */
export function merge(a, b) {
  const gone = { ...a.gone }; for (const k in b.gone) gone[k] = Math.max(gone[k] || 0, b.gone[k]); const join = (x = [], y = [], t) => { const M = new Map(); for (const q of [...x, ...y]) { const o = M.get(q.id); if (!o || (q[t] || 0) > (o[t] || 0)) M.set(q.id, q); } return [...M.values()].filter(q => !((gone[q.id] || 0) >= (q[t] || 1))).sort((p, q) => (q[t] || 0) - (p[t] || 0)); };
  return { gone, made: join(a.made, b.made, 'ts'), slots: join(a.slots, b.slots, 't'), tut: (a.tut || 0) | (b.tut || 0), opt: (b.ot || 0) > (a.ot || 0) ? b.opt : a.opt, ot: Math.max(a.ot || 0, b.ot || 0) };
}
export const Cloud = {
  db: null, base: '', far: {}, tm: {}, sent: {}, q: Promise.resolve(),
  doc(n) { return this.db.doc(this.base + '/' + n); },
  async read(n) { for (let i = 0; ; i++) { try { const s = await late(this.doc(n).get(), 12000); if (!s.exists && s.metadata?.fromCache) throw { code: 'unavailable' }; return s.exists ? s.data() : null; } catch (e) { if (e?.code !== 'unavailable' || i >= 2) throw e; await nap(1500 + Math.random() * 2500); } } },
  async write(n, d) { for (let i = 0; ; i++) { try { return await this.doc(n).set(d); } catch (e) { if (e?.code !== 'unavailable' || i) throw e; await nap(1500 + Math.random() * 2500); } } },
  /** liga a conta, junta os dados e avisa a interface. sv: Save; done(mudou) */
  async start(sv, done) {
    try { const C = window.claude; if (!C?.use) return; const [db, user] = await Promise.all([C.use('db'), C.use('user')]), id = db && user && await user.id(); if (!id) return; this.db = db; this.base = 'data/users/' + id; this.sv = sv;
      const h = await this.read('core'), D = sv.d, far = h ? await unpack(h.z) : { made: [], slots: [], gone: {}, tut: 0 }, was = JSON.stringify([D.made, D.slots, D.opt, D.tut]), m = merge(D, far); for (const s of m.slots) { const c = far.slots.find(q => q.id === s.id), l = D.slots.find(q => q.id === s.id); if (c && (!l || c.t > l.t)) this.far[s.id] = c.t; else if (l && (!c || l.t > c.t)) this.soon(s.id); }
      if (h) this.sent.core = h.z; Object.assign(D, { gone: m.gone, made: m.made, slots: m.slots, tut: m.tut, opt: { ...D.opt, ...m.opt }, ot: m.ot }); this.on = sv.cloud = true; sv.oj = JSON.stringify(D.opt); sv.put(); done(was !== JSON.stringify([D.made, D.slots, D.opt, D.tut]));
      addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); });
    } catch (e) { this.stop(e); }
  },
  stop(e) { console.warn('conta', e?.code || e); this.on = false; if (this.sv) this.sv.cloud = false; },
  core() { const d = this.sv.d; return { made: d.made, slots: d.slots, gone: d.gone || {}, tut: d.tut, opt: d.opt, ot: d.ot || 0 }; },
  /** agenda a cópia: uma gravação por vez, só quando mudou */
  soon(n) { clearTimeout(this.tm[n]); this.tm[n] = setTimeout(() => { delete this.tm[n]; this.push(n); }, 2500); }, flush() { for (const n in this.tm) { clearTimeout(this.tm[n]); delete this.tm[n]; this.push(n); } },
  push(n) { return this.q = this.q.then(async () => { if (!this.on) return; try { const core = n === 'core', s = core ? null : this.sv.d.slots.find(q => q.id === n), o = core ? this.core() : this.sv.open(n); if (!core && (!s || !o || this.far[n])) return; const z = await pack(o); if (this.sent[n] === z) return; const t = core ? Date.now() : s.t, k = core ? 'core' : 'w-' + n, P = z.match(new RegExp(`[^]{1,${PART}}`, 'g')); for (let i = 1; i < P.length; i++) await this.write(k + '-' + i, { t, z: P[i] }); await this.write(k, { t, n: P.length, z: P[0] }); this.sent[n] = z; if (!core) this.soon('core'); } catch (e) { this.stop(e); } }); },
  /** traz um mundo salvo em outro aparelho */
  async pull(n) { const h = await this.read('w-' + n); if (!h) return null; let z = h.z; for (let i = 1; i < h.n; i++) { const p = await this.read(`w-${n}-${i}`); if (!p || p.t !== h.t) throw { code: 'unavailable' }; z += p.z; } const o = await unpack(z); delete this.far[n]; this.sent[n] = z; return o; },
  async drop(n) { if (!this.on) return; try { const h = await this.read('w-' + n); if (h) { for (let i = 1; i < h.n; i++) await this.doc(`w-${n}-${i}`).delete(); await this.doc('w-' + n).delete(); } } catch { /* a marca de apagado já impede a volta */ } }
};
