// Salvamento: opções e lutadores criados num bloco, cada carreira ou academia em outro. Guarda no navegador.
const K = 'nagrade', DEF = { v: 1, opt: { q: 'auto', master: .8, music: .55, sfx: 1, voice: 1, lvl: 1, len: 1, cam: 'fp', hints: 1 }, made: [], slots: [], tut: 0, setup: {} };
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const Save = {
  d: null, bad: false, mem: {},
  load() { const s = get(K) || {}; this.d = { ...structuredClone(DEF), ...s, opt: { ...DEF.opt, ...s.opt } }; return this.d; },
  put() { this.d.t = Date.now(); this.bad = !put(K, this.d); return !this.bad; },
  /** grava um mundo (carreira ou academia) no espaço id */
  world(id, meta, data) { const s = this.d.slots.find(x => x.id === id); if (s) Object.assign(s, meta, { t: Date.now() }); else this.d.slots.unshift({ id, ...meta, t: Date.now() }); this.mem[id] = data; const ok = put(K + '.' + id, data); this.put(); return ok; },
  open(id) { return get(K + '.' + id) || this.mem[id] || null; },
  drop(id) { this.d.slots = this.d.slots.filter(s => s.id !== id); delete this.mem[id]; try { localStorage.removeItem(K + '.' + id); } catch { /* sem armazenamento */ } this.put(); },
  /** lutadores criados */
  keep(f) { const i = this.d.made.findIndex(x => x.id === f.id); if (i >= 0) this.d.made[i] = f; else this.d.made.unshift(f); return this.put(); },
  lose(id) { this.d.made = this.d.made.filter(x => x.id !== id); this.put(); }
};
