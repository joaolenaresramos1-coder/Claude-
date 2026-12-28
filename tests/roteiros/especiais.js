// treino dos botões "Golpes especiais": joga a lição inteira só com os botões (como quem joga) e confere que cada combinação solta o golpe certo:
// Corpo + chute de trás colado = joelhada; Gancho + Upper + soco da frente = soco giratório; Gancho + Corpo + chute de trás = chute giratório;
// passo rápido + direto = soco voador; passo rápido + Gancho + chute de trás, de perto = joelhada voadora. Tira foto de cada golpe no ar.
// uso: node tests/ui.mjs tests/roteiros/especiais.js pasta 1280 720
let er = 0; p.on('pageerror', e => { er++; console.log('ERRO', e.message.slice(0, 300)); });
await start();
await ev(() => { app.go('learn'); }); await wait(500); const tem = await ev(() => !!document.querySelector('[data-a="les:6"]')); if (!tem) console.log('FALHA a lição Golpes especiais não aparece na lista');
await click('[data-a="les:6"]'); await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 });
await ev(() => { window.__TEST = 1; const PL = [['kneeB', 2], ['spinF', 2], ['spinK', 2], ['super', 2], ['flyK', 1]], E = window.ESP = { hit: {}, thr: [], t: 0, fl: 0, PL }, t0 = app.tick, em = app.F.emit.bind(app.F); app.F.emit = (ty, o) => { if (ty === 'throw' && o.f === 0) E.thr.push(o.s); if (ty === 'hit' && o.f === 0) E.hit[o.s] = (E.hit[o.s] || 0) + 1; return em(ty, o); };
  app.tick = dt => { const F = app.F, inp = app.input; if (F && inp.on && F.mode === 'stand') { const me = F.f[0], d = F.dist(), press = a => { inp.hit[a] = 1; }, hold = a => { inp.d[a] = 1; }; for (const a of ['up', 'down', 'hook', 'upper', 'body']) inp.d[a] = 0; E.t += dt;
      const g = PL.find(([id, n]) => (E.hit[id] || 0) < n); E.g = g?.[0]; if (g && !me.act) { const id = g[0], vai = (r, tol = .08) => { if (d > r + tol) hold('up'); else if (d < r - tol) hold('down'); else return 1; return 0; };
        if (E.fl > 0) { if (id === 'flyK') hold('hook'); if ((E.fl -= dt) <= 0) press(id === 'super' ? 'p2' : 'k2'); }
        else if (id === 'kneeB') { hold('body'); if (d > F.gap + .08) hold('up'); else if (E.t > .9) { E.t = 0; press('k2'); } }
        else if (id === 'spinF') { hold('hook'); hold('upper'); if (vai(1.1) && E.t > .9) { E.t = 0; press('p1'); } }
        else if (id === 'spinK') { hold('hook'); hold('body'); if (vai(1.3) && E.t > .9) { E.t = 0; press('k2'); } }
        else if (vai(id === 'super' ? 2.2 : 1.85, .12) && E.t > 1.1 && !(me.dash > 0)) { E.t = 0; press('dbl_up'); E.fl = .1; } } }
    t0(dt); }; });
const meio = id => `(() => { const A = app.F.f[0].act; return A && A.k === 'str' && A.s === SIMX.STR.${id} && A.t * A.sp > A.s.hit - .04; })()`;
await ev(async () => { window.SIMX = await import('/js/sim/data.js'); });
for (const id of ['kneeB', 'spinF', 'spinK', 'super', 'flyK']) { await fast(40, meio(id)); await shot('esp_' + id); await fast(30, `(window.ESP.hit.${id} || 0) >= ${id === 'flyK' ? 1 : 2}`); }
await fast(6); const r = await ev(() => ({ hit: ESP.hit, thr: ESP.thr, tut: app.sv.d.tut, txt: [...document.querySelectorAll('.pop, .float, .cap')].map(e => e.textContent).join(' | ').slice(0, 200) }));
let falhas = 0; const ok = (c, t) => { console.log(c ? 'ok    ' : 'FALHA', t); if (!c) falhas++; };
for (const [id, n] of [['kneeB', 2], ['spinF', 2], ['spinK', 2], ['super', 2], ['flyK', 1]]) ok((r.hit[id] || 0) >= n, `${id}: ${r.hit[id] || 0} acertos pelos botões (pedia ${n})`);
ok(r.thr.every(s => ['kneeB', 'spinF', 'spinK', 'super', 'flyK'].includes(s)), 'só saíram os golpes pedidos: ' + [...new Set(r.thr)].join(', '));
ok(!!(r.tut & 64), 'a lição terminou e ficou marcada como feita');
console.log(er || falhas ? `FALHA: ${falhas} conferências, ${er} erros` : 'OK');
