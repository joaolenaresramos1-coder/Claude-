// revisão das entradas dentro do jogo de verdade (com as telas por cima): quem joga é o pior cartel (córner azul), arena grande, entrada inteira.
// uso: [ARENA=vegas] [IA=5 IB=1] [Q=0.3] node tests/ui.mjs tests/roteiros/revisao_show.js pasta 800 380 1
// fotos: faixa do nome na entrada, primeira pessoa com visão de túnel (o botão de pular tem de aparecer), apresentação dos dois, centro, começo da luta com o placar. Imprime córner de cada um e a cor que as telas pintaram.
const AR = process.env.ARENA || 'vegas', IA = +(process.env.IA ?? 5), IB = +(process.env.IB ?? 1), Q = +(process.env.Q ?? 0.3), T = m => console.log(m); p.on('pageerror', e => console.log('ERRO', e.message.slice(0, 300)));
await start(); await ev(async ([AR, IA, IB, Q]) => { app.sv.d.opt.q = Q; app.quality?.(); const { ready } = await import('/js/world/world.js'), { bout } = await import('/js/ui/bout.js'), R = app.ranked('mWel'); bout(app, { a: ready(R[IA]), b: ready(R[IB]), human: 0, cam: 'fp', arena: AR, title: 'Na Grade 12', intro: true, entr: true, seed: 8, rounds: 3, lvl: 1 }); }, [AR, IA, IB, Q]);
await p.waitForFunction('app.st.mode==="match" && app.st.ph==="entr"', null, { timeout: 90000 });
T('vermelho = lutador ' + await ev(() => app.st.red) + ' | córner: ' + await ev(() => app.F.f.map(f => f.def.name + ' ' + f.def.corner + ' ' + (f.def.rec || (f.def.w + '-' + f.def.l))).join(' / ')) + ' | ordem: ' + await ev(() => JSON.stringify(app.st.seq)));
const cor = () => ev(() => { const g = s => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor : '-'; }, sk = document.querySelector('.skip'), r = sk?.getBoundingClientRect(); return 'faixa ' + g('.lt h2') + ' | placar a ' + g('.bug .a') + ' b ' + g('.bug .b') + ' | pular ' + (sk ? Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' "' + sk.innerText.trim() + '"' : 'NÃO EXISTE') + ' | túnel ' + (app.st.fx.tun?.visible ? app.st.fx.tun.material.uniforms.k.value.toFixed(2) : 0); });
const at = async (n, cond, more = 0.4) => { const t = await fast(60, cond); if (more) await fast(more); await shot(n); T(n + ' (' + t + ' s): fase ' + await ev(() => app.st.ph + (app.st.en ? ' lutador ' + app.st.en.i + ' cena ' + app.st.en.ph : ' ' + app.st.ist)) + ' | ' + await cor()); };
const me = 0; // quem joga
await at('s1_nome_primeiro', 'app.st.en && app.st.en.ph>=1', 0.6);
await at('s2_caminhada', `app.st.en && app.st.en.i===${me} && app.st.en.ph>=2`, 0.9);
await at('s3_primeira_pessoa', `app.st.en && app.st.en.i===${me} && app.st.en.ph>=4`, 0.3);
await fast(0.6); await shot('s3b_primeira_pessoa'); T('s3b: ' + await ev(() => 'cena ' + app.st.en?.ph) + ' | ' + await cor()); await fast(0.6); await shot('s3c_primeira_pessoa'); T('s3c: ' + await ev(() => 'cena ' + app.st.en?.ph) + ' | ' + await cor());
await at('s4_parada', `app.st.en && app.st.en.i===${me} && app.st.en.ph>=6`, 0.5);
await at('s5_segundo_nome', `app.st.en && app.st.en.i===${1 - me} && app.st.en.ph>=1 || app.st.ph!=="entr"`, 0.6);
await at('s6_apresenta_1', 'app.st.ph==="intro" && app.st.ist>=0', 1.5);
await at('s7_apresenta_2', 'app.st.ph==="intro" && app.st.ist>=1', 1.5);
await at('s8_centro', 'app.st.ph==="intro" && app.st.ist>=2', 1.2);
await at('s9_toque', 'app.st.ph==="intro" && app.st.ist>=3', 0.8);
await at('s10_luta', 'app.st.ph==="fight"', 1.0);
T('no começo da luta: lutador 0 em z ' + await ev(() => app.F.f[0].z.toFixed(2) + ', lutador 1 em z ' + app.F.f[1].z.toFixed(2)));
