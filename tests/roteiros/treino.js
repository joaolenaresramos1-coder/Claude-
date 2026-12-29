await start();
await ev(() => { app.go('learn'); }); await wait(500); await click('[data-a="les:0"]'); await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 }); await ev(() => { window.__TEST = 1; });
await fast(.6); await shot('r0'); await ev(() => { app.F.f[0].z = app.F.f[1].z - 1.4; }); await fast(.5); await shot('r1');
