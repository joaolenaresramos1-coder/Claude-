await start();
await ev(async () => { app.sv.d.opt.q = .3; app.quality?.(); const { ready } = await import('/js/world/world.js'); const R = app.ranked('mWel'); const { bout } = await import('/js/ui/bout.js'); window.B = bout(app, { a: ready(R[3]), b: ready(R[7]), human: 0, cam: 'fp', arena: 'vegas', title: 'Na Grade', intro: false, seed: 11, rounds: 3 }); });
await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 });
await ev(() => { window.__TEST = 1; app.F.ctl[1] = { tick() {} }; });
await fast(1.2); await ev(() => { const F = app.F; F.f[0].z = -.5; F.f[1].z = .5; F.R.p0 = F.R.p; F.R.p = () => true; F.clinch(F.f[0]); }); await fast(.32); await shot('g0'); await fast(.35); await shot('g1'); await fast(1.2); await shot('g2');
await ev(() => { const F = app.F; F.f[0].stun = 0; F.strike(F.f[0], 'cKnee'); }); await fast(.5); await shot('g3');
await ev(() => { const F = app.F; F.toGround(F.f[0], 'guard', 'trip'); }); await fast(1.0); await shot('g4'); await fast(1.6); await ev(() => { const F = app.F; F.f[0].stun = 0; F.f[0].act = null; F.strike(F.f[0], 'gPunch'); }); await fast(.42); await shot('g5');
await ev(() => { const F = app.F; F.toGround(F.f[1], 'mount'); }); await fast(1.6); await ev(() => { const F = app.F; F.f[1].stun = 0; F.f[1].act = null; F.strike(F.f[1], 'gElbow'); }); await fast(.45); await shot('g6');
await ev(() => { const F = app.F; F.toStand(); }); await fast(.8); await shot('g7'); await fast(1.4); await shot('g8');
