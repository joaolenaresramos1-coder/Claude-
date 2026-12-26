// Salvamento: opções e lutadores criados num bloco, cada carreira ou academia em outro. Guarda no navegador e, com conta, também nela.
import { Cloud } from './cloud.js';
const K = 'nagrade', DEF = { v: 1, opt: { q: 'auto', master: .8, music: .55, sfx: 1, voice: 1, lvl: 1, len: 1, cam: 'fp', hints: 1 }, made: [], slots: [], tut: 0, setup: {} };
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const Save = {
  d: null, bad: false, mem: {},
  load() { const s = get(K) || {}; this.d = { ...structuredClone(DEF), ...s, opt: { ...DEF.opt, ...s.opt } }; this.oj = JSON.stringify(this.d.opt); return this.d; },
  put() { const d = this.d, j = JSON.stringify(d.opt); d.t = Date.now(); if (j !== this.oj) { this.oj = j; d.ot = d.t; } this.bad = !put(K, d); if (Cloud.on) Cloud.soon('core'); return !this.bad; },
  /** grava um mundo (carreira ou academia) no espaço id */
  world(id, meta, data) { const s = this.d.slots.find(x => x.id === id); if (s) Object.assign(s, meta, { t: Date.now() }); else this.d.slots.unshift({ id, ...meta, t: Date.now() }); this.mem[id] = data; delete Cloud.far[id]; const ok = put(K + '.' + id, data); this.put(); if (Cloud.on) Cloud.soon(id); return ok || Cloud.on; },
  open(id) { return get(K + '.' + id) || this.mem[id] || null; },
  /** abre um mundo; se o mais novo estiver na conta, busca lá primeiro */
  async fetch(id) { if (Cloud.on && Cloud.far[id]) try { const o = await Cloud.pull(id); if (o) { this.mem[id] = o; put(K + '.' + id, o); return o; } } catch (e) { console.warn('conta', e?.code || e); } return this.open(id); },
  drop(id) { this.gone(id); Cloud.drop(id); delete Cloud.far[id]; this.d.slots = this.d.slots.filter(s => s.id !== id); delete this.mem[id]; try { localStorage.removeItem(K + '.' + id); } catch { /* sem armazenamento */ } this.put(); },
  gone(id) { (this.d.gone ||= {})[id] = Date.now(); },
  /** lutadores criados */
  keep(f) { f.ts = Date.now(); const i = this.d.made.findIndex(x => x.id === f.id); if (i >= 0) this.d.made[i] = f; else this.d.made.unshift(f); return this.put(); },
  lose(id) { this.gone(id); this.d.made = this.d.made.filter(x => x.id !== id); this.put(); }
};
