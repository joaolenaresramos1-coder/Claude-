await start();
await ev(async () => { app.sv.d.opt.q = .3; app.quality?.(); const { ready } = await import('/js/world/world.js'); const R = app.ranked('mWel'); const { bout } = await import('/js/ui/bout.js'); window.B = bout(app, { a: ready(R[2]), b: ready(R[5]), human: 0, cam: 'fp', arena: 'vegas', title: 'Na Grade', intro: false, seed: 11, rounds: 3 }); });
await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 });
await ev(() => { window.__TEST = 1; const F = app.F; F.R.p0 = F.R.p; });
const F = () => 0;
// 1: golpe do rival chegando
await fast(3);
await ev(() => { const F = app.F; F.ctl[1] = { tick() {} }; F.f[1].act = F.f[1].q = null; F.f[0].stun = F.f[1].stun = 0; F.f[1].mv = { f: 0, s: 0 }; const f = F.f; f[0].x = 0; f[0].z = -.7; f[1].x = 0; f[1].z = .7; });
await fast(.4); await shot('h1');
await ev(() => { const F = app.F; F.f[1].stun = 0; F.f[1].act = null; F.strike(F.f[1], 'cross'); }); await fast(.15); await shot('h2');
await fast(.2); await shot('h3');
await fast(1); await ev(() => { const F = app.F; F.f[0].stun = 0; F.f[0].act = null; F.R.p = () => true; F.strike(F.f[0], 'cross'); }); await fast(.42); await shot('h4');
await fast(1); await ev(() => { const F = app.F; F.f[0].stun = 0; F.f[0].act = null; F.f[1].z = 2.4; F.R.p = F.R.p0; F.strike(F.f[0], 'lkR'); }); await fast(.5); await shot('h5');
await fast(1); await ev(() => { const F = app.F; F.f[1].z = F.f[0].z + 1.3; F.f[1].x = F.f[0].x; F.f[1].stun = 0; F.f[1].act = null; F.takedown(F.f[1]); }); await fast(.2); await shot('h6');
