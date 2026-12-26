// aba Cabelo do criador: escolhe cortes, degradê, "na pele" e risco, e tira foto de cada passo (a lista e o boneco)
// uso: node tests/ui.mjs tests/roteiros/cabelo.js pasta 1280 720     (no celular deitado: 800 380 1)
let er = 0; p.on('pageerror', e => { er++; console.log('ERRO', e.message.slice(0, 300), (e.stack || '').split('\n').slice(1, 3).join(' | ')); }); await start();
const tap = async a => { const ok = await ev(a => { const b = [...document.querySelectorAll('.scr [data-a]')].find(e => e.dataset.a === a); if (!b) return 0; b.scrollIntoView({ block: 'center' }); b.click(); return 1; }, a); if (!ok) { er++; console.log('NÃO ACHEI O BOTÃO', a); } await wait(350); }, look = () => ev(() => { const l = app.S.make.f.look; return `corte ${l.hair} · degradê ${l.fade || 0} · na pele ${l.fadeS ? 'sim' : 'não'} · risco ${l.razor || 0}`; });
const see = async (n, a) => { if (a) await ev(a => { [...document.querySelectorAll('.scr [data-a]')].find(e => e.dataset.a === a)?.scrollIntoView({ block: 'center' }); }, a); await wait(350); await shot(n); console.log(n.padEnd(16), await look()); };
await ev(() => app.go('make')); await wait(500); await ev(() => { const t = [...document.querySelectorAll('.scr [data-a^="tab"]')].find(e => /Cabelo/.test(e.textContent)); t?.click(); }); await wait(400);
await tap('hair:curto'); await tap('fade:0'); await tap('razor:0'); await see('cabelo1_curto', 'hair:curto');
await tap('hair:midfade'); await see('cabelo2_midfade', 'fade:2');            // o corte traz o degradê médio
await tap('pele'); await see('cabelo3_na_pele', 'pele');                      // degradê na pele
await tap('razor:1'); await see('cabelo4_risco', 'razor:1');
await tap('fade:0'); await see('cabelo5_risco_sem_degrade', 'razor:1');       // aviso: o risco pede degradê
await tap('hair:moicano'); await tap('razor:3'); await see('cabelo6_moicano_raio', 'razor:3');
await tap('hair:cacheado'); await tap('fade:3'); await tap('razor:0'); await see('cabelo7_cacheado_alto', 'fade:3');
await tap('hair:rabo'); await tap('fade:1'); await see('cabelo8_rabo', 'hair:rabo');
await tap('hair:raspado'); await tap('fade:2'); await see('cabelo9_raspado', 'fade:2');
console.log(er ? `${er} erros` : 'nenhum erro');
