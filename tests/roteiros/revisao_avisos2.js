// revisão da luta sem avisos, parte 2: casos montados à mão. Imprime o que mediu; quem lê decide.
// A) aviso de queda: onde cai na tela e se pisa em algum botão de toque ou na régua (serve para celular deitado e em pé)
// B) eu defendo a troca de posição do rival: linha do tempo do que o placar mostra nos 0,6 s seguintes (o rival fica 0,35 s atordoado: é a minha vez)
// C) opção de vibração desligada: o celular ainda vibra em algum momento?
// D) aulas do treino "Defesa" e "Defesa no chão": dá para passar de passo só com a barra e o som?
// uso: node tests/ui.mjs tests/roteiros/revisao_avisos2.js pasta 1280 720     (celular: 800 380 1 ou em pé 390 800 1)
let er = 0; p.on('pageerror', e => { er++; console.log('ERRO', e.message.slice(0, 300)); });
await start();
const luta = async () => {
  await ev(async () => {
    window.__TEST = 0; app.sv.d.opt.q = .3; app.quality?.(); app.sv.d.opt.hints = 1; const { ready } = await import('/js/world/world.js'), { bout } = await import('/js/ui/bout.js'), R = app.ranked('mWel'); window.EV = [];
    window.B = bout(app, { a: ready(R[2]), b: ready(R[5]), human: 0, cam: 'fp', arena: 'vegas', title: 'Na Grade', intro: false, seed: 11, rounds: 3, on: e => EV.push({ type: e.type, f: e.f, o: e.o, why: e.why, t: app.F.t }), tick(F) { for (const f of F.f) { for (const z in f.hp) f.hp[z] = Math.max(f.hp[z], 60); f.kdN = 0; } F.time = Math.min(F.time, 100); } });
    window.pe = (d = 1.2) => { const F = app.F, [a, b] = F.f; if (F.mode !== 'stand') F.toStand(); F.downI = -1; for (const f of F.f) { f.act = f.q = null; f.stun = 0; f.rock = 0; f.push = null; f.wantBlock = f.block = 0; f.wl = { x: 0, y: 0, b: 0 }; f.st = f.stM = 100; f.vx = f.vz = 0; f.mv = { f: 0, s: 0 }; } a.x = b.x = 0; a.z = -d / 2; b.z = d / 2; const n = app.input; n.d = {}; n.hit = {}; };
  });
  await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 }); await ev(() => { window.__TEST = 1; app.F.ctl[1] = { tick() { } }; }); await fast(1.2); await wait(2100);
};
const foto = async n => { await ev(() => { app.sv.d.opt.q = 1; app.quality(); app.st.frame(.004); }); await shot(n); await ev(() => { app.sv.d.opt.q = .3; app.quality(); }); };
const tam = await ev(() => innerWidth + 'x' + innerHeight);
// A) aviso de queda
await luta(); await ev(() => { pe(1.3); const F = app.F; F.takedown(F.f[1]); }); await fast(.12); await foto('A_queda_' + tam);
console.log('A', JSON.stringify(await ev(() => { const b = document.querySelector('#hud .fb b'); if (!b) return 'sem aviso de queda'; const r = b.getBoundingClientRect(), pisa = []; for (const e of document.querySelectorAll('#hud [data-h], #hud .rg, #hud .bug, #hud .fig')) { const q = e.getBoundingClientRect(); if (!q.width || getComputedStyle(e).visibility === 'hidden') continue; const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (w > 2 && h > 2) pisa.push(`${e.dataset.h || e.className} ${Math.round(w)}x${Math.round(h)}`); } return { texto: b.textContent, caixa: [r.left, r.top, r.right, r.bottom].map(Math.round), tela: [innerWidth, innerHeight], pisa }; })));
await fast(1.5);
// B) defendo a troca do rival e olho o placar quadro a quadro
await ev(() => { const F = app.F; pe(1); F.toGround(F.f[1], 'half'); }); await fast(1.8);
const B = await ev(async () => { const F = app.F, K = { W: 'up', A: 'left', S: 'down', D: 'right' }, o = F.opts(F.f[1]).find(x => x[1] !== 'stand'); F.posT = Math.max(F.posT, 1); for (const f of F.f) { f.act = f.q = null; f.stun = 0; } if (!F.move(F.f[1], o[0])) return 'a troca não começou'; const L = [], st = app.st; let den = -1, apertei = 0; for (let i = 0; i < 90; i++) { const g = document.querySelector('#hud .gr'), d = g.querySelector('.def'); if (d && !apertei && d.dataset.h) { app.input.hit[d.dataset.h] = 1; apertei = 1; } app.tick?.(1 / 40); st.frame(1 / 40); if (den < 0 && EV.some(e => e.type === 'deny')) den = i; if (den >= 0) L.push({ q: i - den, t: +((i - den) / 40).toFixed(3), tela: g.textContent.trim().replace(/\s+/g, ' ').slice(0, 50) || '(vazio)', opcoes: g.querySelectorAll('.os .o').length, def: d ? (d.className + (d.dataset.h ? ' botão' : ' sem botão') + ' op ' + getComputedStyle(d).opacity) : '', atordoado: +F.f[1].stun.toFixed(2), tr: !!F.tr }); if (den >= 0 && i - den > 24) break; } return L; });
if (typeof B === 'string') console.log('B', B); else { console.log('B quadro | s | rival atordoado | opções na tela | botão defenda | texto'); for (const l of B) console.log(`B ${String(l.q).padStart(2)} | ${l.t.toFixed(3)} | ${l.atordoado} | ${l.opcoes} | ${l.def || '-'} | ${l.tela}`); const sem = B.filter(l => !l.opcoes && l.atordoado > 0).length; console.log(`B resumo: ${sem} quadros (${(sem / 40).toFixed(2)} s) com o rival atordoado e sem as minhas opções na tela`); }
// C) vibração desligada
const C = await ev(async () => { const { Pad } = await import('/js/ui/pad.js'); const V = []; try { Object.defineProperty(navigator, 'vibrate', { configurable: true, value: d => { V.push(d); return true; } }); } catch (e) { return 'não deu para vigiar navigator.vibrate: ' + e.message; } const F = app.F, st = app.st, roda = s => { for (let i = 0; i < s * 40; i++) { app.tick?.(1 / 40); st.frame(1 / 40); } }, R = { hap: Pad.hap, dev: Pad.dev, vib0: Pad.o.vib }; pe(1.2); Pad.o.vib = 1; F.strike(F.f[1], 'cross'); roda(.9); R.ligada_golpe = V.splice(0); Pad.o.vib = 0; pe(1.2); F.strike(F.f[1], 'cross'); roda(.9); R.desligada_golpe = V.splice(0); pe(1); F.toGround(F.f[0], 'back'); roda(1.5); F.submit(F.f[0]); roda(.3); R.sub = !!F.sub; for (let i = 0; i < 6; i++) { app.input.hit.block = 1; document.querySelector('#hud').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); roda(.1); } R.desligada_finalizacao = V.splice(0); R.subPress = EV.filter(e => e.type === 'subPress').length; Pad.o.vib = R.vib0; return R; });
console.log('C', JSON.stringify(C));
await ev(() => { try { app.leaveBout(); } catch { } }); await wait(400);
// D) aulas
const aula = async (i, passos) => {
  await ev(() => { app.go('learn'); }); await wait(500); await click(`[data-a="les:${i}"]`); await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 });
  await ev(async () => { window.__TEST = 1; const { SFX } = await import('/js/core/audio.js'); if (!window.OKS) { window.OKS = [0]; const ok = SFX.ok; SFX.ok = function () { OKS[0]++; return ok.apply(this, arguments); }; } });
  for (const [nome, seg, aperta, f] of passos) {
    const a = await ev(() => ({ passo: document.querySelector('#hud .tip small')?.textContent || '', som: OKS[0] })); let visto = new Set(), t = 0, fez = 0;
    while (t < seg) { await ev(([aperta]) => { const n = app.input; n.d = {}; for (const k of aperta) n.d[k] = 1; }, [aperta]); if (f) await ev(f); t += await fast(.25, `(document.querySelector('#hud .tip small')?.textContent||'')!==${JSON.stringify(a.passo)}`); const s = await ev(() => ({ passo: document.querySelector('#hud .tip small')?.textContent || '', barra: Math.round(parseFloat(document.querySelector('#hud .tip i')?.style.width) || 0), hud: (() => { const c = document.querySelector('#hud').cloneNode(true); c.querySelectorAll('.tip, .rg, .bug, .fig, [data-h]:not(.def)').forEach(x => x.remove()); return c.textContent.trim().replace(/\s+/g, ' ').slice(0, 80); })() })); if (s.hud) visto.add(s.hud); if (s.barra > 0 && !fez) { fez = 1; await foto(`D_aula${i}_${nome}_${tam}`); } if (s.passo !== a.passo) { t = -1; break; } }
    const b = await ev(() => ({ passo: document.querySelector('#hud .tip small')?.textContent || '', som: OKS[0] })); console.log(`D aula ${i} ${nome.padEnd(22)} ${t < 0 ? 'passou' : 'NÃO PASSOU em ' + seg + ' s'} | ${a.passo} -> ${b.passo} | sons de acerto ${b.som - a.som} | texto fora da dica: ${[...visto].join(' / ') || 'nada'}`);
    if (t >= 0) break;
  }
  await ev(() => { try { app.leaveBout(); } catch { } }); await wait(400);
};
await aula(2, [['bloqueio', 25, ['block']], ['bloqueio_baixo', 25, ['block', 'body']], ['esquiva', 30, ['hl']], ['abaixa', 30, ['hd']]]);
await aula(4, [['travar_no_chao', 40, [], () => { const d = document.querySelector('#hud .gr .def'); if (d?.dataset.h) app.input.hit[d.dataset.h] = 1; }]]);
console.log(er ? `FALHA: ${er} erros` : 'FIM sem erro de página');
