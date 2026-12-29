// torcida de longe na qualidade de celular: no nocaute do jogo de verdade a casa comemora (uC sobe) e os bustos do fundo têm braço para erguer.
// uso: node tests/ui.mjs tests/roteiros/torcida.js pasta 800 380 1      ARENAS=vegas,rio,gym   Q=0.3
const AR = (process.env.ARENAS || 'vegas,gym').split(','), Q = +(process.env.Q || .3), T = m => console.log('torcida', m); let ruim = 0; const ok = (c, m) => { T((c ? 'OK   ' : 'FALHOU ') + m); if (!c) ruim++; }; p.on('pageerror', e => { console.log('ERRO', e.message.slice(0, 300)); ruim++; });
await start();
for (const ar of AR) { await ev(async ([ar, Q]) => { app.sv.d.opt.q = Q; app.quality(); const { ready } = await import('/js/world/world.js'), { bout } = await import('/js/ui/bout.js'), R = app.ranked('mLig'); bout(app, { a: ready(R[1]), b: ready(R[4]), human: 0, cam: 'fp', arena: ar, title: 'Na Grade', intro: false, entr: false, seed: 8, rounds: 3, lvl: 1 }); }, [ar, Q]);
  await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 }); await fast(1.5);
  const a = await ev(() => { const C = app.st.arena.cw, g = C.busts?.geometry; return { nb: C.busts ? C.busts.count : 0, n3: C.people.count, tri: g ? g.attributes.position.count / 3 : 0, bra: g ? [...g.attributes.aP.array].filter(x => x > 2.5).length / 3 : 0, uC: app.st.arena.u.uC.value }; });
  ok(a.nb > a.n3 * .8, `${ar} q${Q}: a casa é quase toda busto (${a.nb} bustos, ${a.n3} em 3D)`); ok(a.bra === 4 && a.tri === 18, `${ar}: cada busto tem ${a.tri} triângulos, ${a.bra} deles de braço`); await shot(`${ar}_luta`);
  await ev(() => { const F = app.F; F.finish(F.f[0], F.f[1], 'KO', null, 'direto'); }); let mx = 0; for (let i = 0; i < 6; i++) { await fast(.5); mx = Math.max(mx, await ev(() => app.st.arena.u.uC.value)); if (i === 3) await shot(`${ar}_nocaute`); }
  ok(mx > a.uC + .25 && mx > .6, `${ar}: no nocaute a casa comemora (uC ${a.uC.toFixed(2)} -> ${mx.toFixed(2)})`); await p.reload(); await start(); }
T(ruim ? `${ruim} FALHA(S)` : 'tudo certo: torcida de longe');
