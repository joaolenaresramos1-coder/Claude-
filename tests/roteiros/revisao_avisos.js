// revisão da luta sem avisos escritos: joga lutas de verdade (os dois por conta do computador, sem mexer na vida de ninguém) em primeira pessoa,
// na câmera de TV, só assistindo e no córner, com a opção "Avisos na tela" ligada e desligada. Guarda TODO texto que entra na página durante a luta
// e imprime a lista inteira (para ler com os olhos, não só procurar palavra), conta os sons, partículas, paradas e vibrações por desfecho de golpe
// e tira foto no instante de cada tipo de desfecho. No fim imprime OK ou FALHA.
// uso: node tests/ui.mjs tests/roteiros/revisao_avisos.js pasta 1280 720     (celular deitado: 800 380 1)      SEG=40 muda os segundos de luta por jeito
const NO = ['acert', 'em cheio', 'contragolpe', 'bloque', '\\btrav', '\\berrou', 'esquiv', 'pegou', 'defendeu a queda', 'longe para', 'entrou limpo', 'pancada', '\\bsentiu', 'leu tudo', 'respondeu', 'machuca', 'na perna', 'na coxa', 'cobra lá', 'no corpo', 'dobrou', 'guarda firme', 'saiu na hora', 'no vazio'];
const SEG = +(typeof process !== 'undefined' && process.env.SEG) || 45; let er = 0; const falhas = []; p.on('pageerror', e => { er++; console.log('ERRO', e.message.slice(0, 300), (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
await start();
await ev(async NO => {
  const { SFX } = await import('/js/core/audio.js'), { Pad } = await import('/js/ui/pad.js'); window.C = null; window.TXT = new Map(); window.JEITO = '';
  const novo = () => ({ ev: {}, sfx: {}, fx: {}, stop: [], buzz: [], vib: [], seta: 0, queda: 0, regua: 0, quadros: 0, somT: [], ban: {} }); window.novo = novo; window.C = novo();
  // todo texto que entra na página, com a classe de onde entrou
  const onde = n => { const L = []; for (let e = n; e && e !== document.body && L.length < 4; e = e.parentElement) L.push(e.id ? '#' + e.id : '.' + ((e.getAttribute('class') || e.tagName).trim().split(/\s+/)[0])); return L.reverse().join(' '); };
  const guarda = (t, el) => { t = t.replace(/\s+/g, ' ').trim(); if (!t || /^[\d:.,%\s/-]+$/.test(t)) return; const k = onde(el) + ' | ' + t.replace(/\d+/g, '#').slice(0, 90), o = TXT.get(k) || TXT.set(k, { n: 0, j: new Set() }).get(k); o.n++; o.j.add(JEITO); };
  const varre = n => { if (n.nodeType === 3) return guarda(n.data, n.parentElement); if (n.nodeType !== 1 || n.tagName === 'SVG' || n.tagName === 'svg') return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); for (let x; (x = w.nextNode());) if (!x.parentElement.closest('svg')) guarda(x.data, x.parentElement); };
  new MutationObserver(L => { if (!JEITO) return; for (const r of L) { if (r.type === 'characterData') guarda(r.target.data, r.target.parentElement); else for (const n of r.addedNodes) varre(n); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
  for (const k of ['hit', 'block', 'check', 'whiff', 'whoosh', 'ooh', 'grip', 'thud', 'roar', 'ok', 'bad']) { const f = SFX[k]; if (typeof f !== 'function') continue; SFX[k] = function (...a) { C.sfx[k] = (C.sfx[k] || 0) + 1; if (/hit|block|check|whiff/.test(k)) C.somT.push([app.F?.t || 0, k]); return f.apply(this, a); }; }
  const bz = Pad.buzz; Pad.buzz = function (f, w, ms) { C.buzz.push([Math.round(f * 100), Math.round(w * 100), ms]); return bz.call(this, f, w, ms); }; try { const nv = navigator.vibrate?.bind(navigator); if (nv) Object.defineProperty(navigator, 'vibrate', { configurable: true, value: d => { C.vib.push(d); return true; } }); } catch { }
  window.RX = NO.map(s => new RegExp(s, 'iu'));
  window.liga = st => { for (const k of ['spray', 'puff']) { const f = st.fx[k]; if (!f || f.__v) continue; /* no código antigo não há puff */ st.fx[k] = function (...a) { C.fx[k] = (C.fx[k] || 0) + 1; C.fx[k + 'N'] = (C.fx[k + 'N'] || 0) + (k === 'spray' ? a[2] : a[2]); return f.apply(this, a); }; st.fx[k].__v = 1; } if (!st.__s) { st.__s = 1; let s = st.stop || 0; Object.defineProperty(st, 'stop', { configurable: true, get: () => s, set: v => { if (v > s + 1e-6 && v > .01) C.stop.push(Math.round(v * 1000)); s = v; } }); } };
}, NO);
/** começa uma luta de verdade. human 0 = eu jogo (o computador aperta por mim), -1 = assisto; coach 0 = córner */
const luta = async (nome, o, seed) => {
  await ev(async ([nome, o, seed]) => {
    window.__TEST = 0; app.sv.d.opt.q = .3; app.quality?.(); app.sv.d.opt.hints = o.hints; const { ready } = await import('/js/world/world.js'), { bout } = await import('/js/ui/bout.js'), { AI, planFor } = await import('/js/sim/ai.js'), R = app.ranked(seed % 2 ? 'mWel' : 'mLig'); window.JEITO = nome; window.ULT = { n: 0 };
    window.B = bout(app, { a: ready(R[1 + seed % 3]), b: ready(R[4 + seed % 2]), human: o.human, coach: o.coach ?? -1, cam: o.cam, arena: 'vegas', title: 'Na Grade', intro: false, seed, rounds: 3, orders: o.coach === 0 ? ['press'] : undefined,
      on: e => { if (!/^(hit|miss|shoot|stuff|tdMiss|td|deny|kd|rock|trans|subEsc|cut)$/.test(e.type)) return; const k = e.type + (e.why ? ':' + e.why : '') + (e.type === 'hit' || e.type === 'miss' ? (e.f === o.human ? ' meu' : e.o === o.human ? ' nele-em-mim' : '') : ''); C.ev[k] = (C.ev[k] || 0) + 1; if (e.type === 'hit' || e.type === 'miss') ULT = { n: ULT.n + 1, why: e.why, f: e.f, o: e.o, dm: e.dm, tgt: e.tgt }; },
      tick() { const h = document.querySelector('#hud'); if (!h) return; C.quadros++; if (h.querySelector('.fb i.wr')) C.seta++; if (h.querySelector('.fb b')) C.queda++; const r = h.querySelector('.rg'); if (r && !r.hidden) C.regua++; const b = h.querySelector('.ban b'); if (b) C.ban[b.textContent] = 1; } });
    window.AIs = { AI, planFor };
  }, [nome, o, seed]);
  await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 });
  await ev(([o, seed]) => { window.__TEST = 1; liga(app.st); const F = app.F; if (o.human === 0) F.ctl[0] = new AIs.AI(F, 0, AIs.planFor(F.f[0].def, [seed % 2 ? 'press' : 'td']), .8); }, [o, seed]);
};
const proib = () => ev(() => { const h = document.querySelector('#hud'); if (!h) return []; const c = h.cloneNode(true); c.querySelectorAll('.rg, .or, .tip').forEach(x => x.remove()); const t = c.textContent, bad = []; for (const r of RX) { const m = r.exec(t); if (m) bad.push(m[0] + ' em "' + t.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, ' ') + '"'); } return bad; });
const sair = async () => { await ev(() => { try { app.leaveBout(); } catch { } }); await wait(400); };
const JEITOS = [['fp_avisos', { human: 0, cam: 'fp', hints: 1 }], ['fp_sem_avisos', { human: 0, cam: 'fp', hints: 0 }], ['tv_avisos', { human: 0, cam: 'tv', hints: 1 }], ['tv_sem_avisos', { human: 0, cam: 'tv', hints: 0 }], ['assistir', { human: -1, cam: 'tv', hints: 1 }], ['corner', { human: -1, coach: 0, cam: 'tv', hints: 1 }]];
const SO = (typeof process !== 'undefined' && process.env.SO) || ''; const R = {};
for (const [nome, o] of JEITOS) {
  if (SO && !nome.includes(SO)) continue; await ev(() => { window.C = novo(); }); let t = 0, seed = 21, fotos = { hit: 0, block: 0, check: 0, slip: 0, range: 0, off: 0 }, lutas = 0;
  while (t < SEG && lutas < 6) {
    await luta(nome, o, seed++); lutas++; await fast(1.2); await wait(2100); /* a faixa do round sai pelo relógio de verdade */
    for (let i = 0; i < 60 && t < SEG; i++) {
      const n0 = await ev(() => ULT.n), d = await fast(2.5, `ULT.n>${n0}||app.F.res`); t += d; const u = await ev(() => ({ ...ULT, res: !!app.F.res, modo: app.F.mode }));
      const bad = await proib(); for (const b of bad) falhas.push(`${nome}: palavra proibida no placar: ${b}`);
      if (u.n > n0 && fotos[u.why] < (u.why === 'hit' ? 3 : 2)) { fotos[u.why]++; await ev(() => { app.sv.d.opt.q = 1; app.quality(); app.st.frame(.004); }); await shot(`${nome}_${u.why}_${fotos[u.why]}_${u.modo}${u.o === o.human ? '_levo' : u.f === o.human ? '_bato' : ''}`); await ev(() => { app.sv.d.opt.q = .3; app.quality(); }); }
      if (u.res) break; if (u.n === n0) await fast(.5);
    }
    await sair();
  }
  R[nome] = await ev(() => { const c = C, T = c.somT, perto = T.filter((x, i) => i && x[0] - T[i - 1][0] < .12).length; return { ev: c.ev, sfx: c.sfx, fx: c.fx, paradas: c.stop.length, paradaMs: c.stop.reduce((a, b) => a + b, 0), paradaMax: Math.max(0, ...c.stop), buzz: c.buzz.length, vib: c.vib.length, vibMs: c.vib.reduce((a, b) => a + (+b || 0), 0), seta: c.seta, queda: c.queda, regua: c.regua, quadros: c.quadros, faixas: Object.keys(c.ban), sonsColados: perto }; }); R[nome].seg = Math.round(t); R[nome].lutas = lutas;
  console.log('JEITO ' + nome, JSON.stringify(R[nome]));
}
// conferências: o que devia ficar e o que devia sumir, por jeito
const q = (c, m) => { if (!c) falhas.push(m); };
for (const [n, r] of Object.entries(R)) {
  const fp = n.startsWith('fp'), av = !n.includes('sem'); q(r.sfx.hit > 0, n + ': nenhum som de golpe limpo'); q((r.sfx.block || 0) + (r.sfx.check || 0) > 0, n + ': nenhum som de defesa'); q(r.sfx.whiff > 0, n + ': nenhum som de golpe no vazio');
  if (fp && av) { q(r.seta > 0, n + ': a seta vermelha não apareceu'); q(r.regua > 0, n + ': a régua não apareceu'); } if (!fp || !av) { q(!r.seta, n + ': seta apareceu sem dever'); q(!r.queda, n + ': aviso de queda apareceu sem dever'); q(!r.regua, n + ': régua apareceu sem dever'); }
}
const lista = await ev(() => [...TXT].map(([k, o]) => `${String(o.n).padStart(5)}x  ${k}   [${[...o.j].join(',')}]`).sort((a, b) => a.slice(8).localeCompare(b.slice(8))));
console.log('--- TODO TEXTO QUE ENTROU NA PÁGINA DURANTE AS LUTAS (' + lista.length + ') ---'); for (const l of lista) console.log(l);
const rx = NO.map(s => new RegExp(s, 'iu')); for (const l of lista) { if (/\.rg |\.or |\.tip |\.mnu|\.pan|modal|\.cmp|\.st /.test(l)) continue; for (const r of rx) if (r.test(l.split(' | ')[1] || '')) { falhas.push('texto suspeito: ' + l.trim()); break; } }
for (const f of [...new Set(falhas)]) console.log('FALHA', f); console.log(er || falhas.length ? `FALHA: ${new Set(falhas).size} achados, ${er} erros` : 'OK');
