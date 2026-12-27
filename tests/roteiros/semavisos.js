// confere que o placar não escreve mais o resultado de cada golpe. Joga um trecho em primeira pessoa, outro na câmera de TV e outro só assistindo,
// com golpe acertando, bloqueado, travado, esquivado e errando, queda defendida e troca de posição defendida, e depois deixa a luta correr solta.
// A queda defendida e a passagem barrada também não têm legenda: confere que não aparece e que cada uma responde com o seu som (baque e pegada).
// A cada passo procura as palavras proibidas em tudo o que entrou no placar (#hud) desde o passo anterior e no que está nele agora: avisos, faixas e legenda.
// No fim entra numa aula do treino e confere que o acerto continua contando na barra do passo e no som, sem palavra.
// A régua de distância fica de fora da busca: "Longe" ali é distância, não resultado. No fim imprime OK ou a lista do que apareceu.
// uso: node tests/ui.mjs tests/roteiros/semavisos.js pasta 1280 720     (no celular deitado: 800 380 1)
const NO = ['acertou', 'em cheio', 'contragolpe!', 'bloqueou', '\\btravou\\b', '\\berrou\\b', '\\blonge\\b', 'esquivou', 'pegou n[oa] ', 'defendeu a queda', 'segura em pé', 'não deixou passar', 'defesa firme', 'entrou limpo', 'que pancada', '\\bsentiu\\b', 'leu tudo', 'esperou e respondeu', 'machuca a perna', 'mais um na perna', 'estala na coxa', 'cobra lá na frente', 'investe no corpo', 'dobrou com o golpe', 'guarda firme', 'bonita esquiva', 'saiu na hora certa', 'passou no vazio'];
const ruim = [], falta = []; let er = 0, passos = 0; p.on('pageerror', e => { er++; console.log('ERRO', e.message.slice(0, 300), (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
await start();
/** começa uma luta e liga o vigia: guarda todo texto que entra no placar, toda fala do locutor e todo evento do motor */
const luta = async (human, cam) => {
  await ev(async ([human, cam, NO]) => {
    window.__TEST = 0; app.sv.d.opt.q = .3; app.quality?.(); app.sv.d.opt.hints = 1; const { ready } = await import('/js/world/world.js'), { bout } = await import('/js/ui/bout.js'), { AI, planFor } = await import('/js/sim/ai.js'), R = app.ranked('mWel'); window.EV = []; window.SOLTA = 0;
    window.B = bout(app, { a: ready(R[2]), b: ready(R[5]), human, cam, len: 1, arena: 'vegas', title: 'Na Grade', intro: false, seed: 11, rounds: 3, on: e => EV.push(e), tick(F) { if (!window.SOLTA) return; /* luta solta: ninguém cai de vez nem o round acaba, para o trecho durar */ for (const f of F.f) { for (const z in f.hp) f.hp[z] = Math.max(f.hp[z], 55); f.kdN = 0; f.unans = 0; } if (F.sub) F.sub.p = Math.min(F.sub.p, 90); F.time = Math.min(F.time, 150); } });
    if (window.VISTO) return; { const { SFX } = await import('/js/core/audio.js'); window.SOM = []; for (const k of ['thud', 'grip']) { const f = SFX[k]; SFX[k] = function () { SOM.push(k); return f.apply(this, arguments); }; } } window.VISTO = []; window.FALA = []; window.FORA = '.rg'; /* o que fica de fora da busca */ const hud = document.querySelector('#hud'), semRg = n => { const c = n.cloneNode(true); c.querySelectorAll(FORA).forEach(x => x.remove()); return c; };
    const txt = n => n.nodeType === 3 ? n.data : n.nodeType !== 1 || n.matches(FORA) ? '' : semRg(n).outerHTML;
    new MutationObserver(L => { for (const r of L) { if ((r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest(FORA)) continue; const t = r.type === 'characterData' ? r.target.data : [...r.addedNodes].map(n => { const h = txt(n); return h && n.nodeType === 1 ? `<div class="${r.target.getAttribute('class') || ''}">${h}</div>` : h; /* com a classe de quem recebeu, para saber que texto é */ }).join(' '); if (t.trim()) VISTO.push(t); } }).observe(hud, { childList: true, subtree: true, characterData: true });
    const say = app.voice.say; app.voice.say = function (t, o) { FALA.push(t); return say.call(this, t, o); }; const RX = NO.map(s => new RegExp(s, 'iu')), puro = document.createElement('div');
    /** o que apareceu desde a última conferência: palavras proibidas, textos vistos, falas e eventos */
    window.conf = () => { const all = [...VISTO.splice(0), semRg(hud).innerHTML], bad = new Set(), viu = new Set(); for (const t of all) { for (const r of RX) { const m = r.exec(t); if (m) bad.add(m[0]); } puro.innerHTML = t.replace(/<svg[\s\S]*?<\/svg>/g, ''); for (const e of puro.querySelectorAll('.ban b, .ban small, .say, .fb b, .gr h3, .def, .tip')) { const s = e.textContent.trim().replace(/\s+/g, ' '); if (s) viu.add(s.slice(0, 60)); } if (!/</.test(t) && t.trim()) viu.add(t.trim().slice(0, 60)); } return { bad: [...bad], viu: [...viu], fala: FALA.splice(0), som: SOM.splice(0), ev: EV.splice(0).map(e => ({ type: e.type, f: e.f, o: e.o, why: e.why, cnt: !!e.cnt, dm: e.dm && Math.round(e.dm * 10) / 10 })) }; };
    const K = { W: 'up', A: 'left', S: 'down', D: 'right' }; window.T = {
      AI, planFor,
      /** os dois em pé, inteiros e parados, frente a frente a d metros; larga todos os botões */
      pe(d = 1.2) { const F = app.F, [a, b] = F.f; if (F.mode !== 'stand') F.toStand(); F.downI = -1; F.R.p0 ||= F.R.p; F.R.p = F.R.p0; F.ds0 ||= F.ds; F.ds = F.ds0; for (const f of F.f) { f.act = f.q = null; f.stun = 0; f.rock = 0; f.push = null; f.wantBlock = f.block = 0; f.wl = { x: 0, y: 0, b: 0 }; f.lean = { x: 0, y: 0, b: 0 }; f.hp = { head: 100, body: 100, legL: 100, legR: 100 }; f.mx = { head: 100, body: 100, legL: 100, legR: 100 }; f.st = f.stM = 100; f.vx = f.vz = 0; f.mv = { f: 0, s: 0 }; f.kdN = 0; f.unans = 0; f.spr = false; f.sprT = 0; f.dash = f.dashT = 0; f.a.chin = 100; } a.x = b.x = 0; a.z = -d / 2; b.z = d / 2; F.time = 0; const n = app.input; n.d = {}; n.hit = {}; },
      /** o lutador i solta o golpe; off 0 = sai certo, 1 = sai torto */
      bate(i, id, off = 0) { const F = app.F, f = F.f[i]; if (!F.strike(f, id)) throw new Error('o golpe ' + id + ' não saiu'); if (F.mode === 'stand') f.act.off = off; },
      /** agarrados: pos é a posição e top quem domina */
      agarra(pos, top) { const F = app.F; T.pe(1); if (pos === 'clinch') { F.mode = 'grap'; F.pos = pos; F.top = top; F.tr = F.sub = F.G = null; F.posT = 0; F.sep(.62); F.emit('pos', { pos, top }); } else F.toGround(F.f[top], pos); },
      /** o lutador i tenta trocar de posição pela primeira opção que não seja levantar; devolve o botão que defende */
      troca(i) { const F = app.F; for (const f of F.f) { f.act = f.q = null; f.stun = 0; } F.posT = Math.max(F.posT, 1); const o = F.opts(F.f[i]).find(x => x[1] !== 'stand'); if (!o) throw new Error('sem troca de posição em ' + F.pos); if (i) { if (!F.move(F.f[i], o[0])) throw new Error('a troca não começou: ' + JSON.stringify({ modo: F.mode, pos: F.pos, top: F.top, drop: !!F.drop, tr: !!F.tr, sub: !!F.sub, res: !!F.res, o })); } else app.input.hit[K[o[0]]] = 1; return K[o[0]]; }
    };
  }, [human, cam, NO]);
  await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 }); await ev(() => { window.__TEST = 1; app.F.ctl[1] = { tick() { } }; /* o rival só faz o que o passo mandar */ }); await fast(1.2); await wait(2100); /* a faixa "Round 1" sai pelo relógio de verdade: espera, para a foto mostrar só a luta */ await ev(() => { conf(); });
};
/** um passo: faz, espera, e confere os eventos que tinham de sair e as palavras que não podem aparecer */
const passo = async (cam, nome, fases, quer = []) => {
  for (const [f, s, n] of fases) { await ev(f); await fast(s); if (n) await foto(n); } const r = await ev(() => conf()); passos++;
  const sem = quer.filter(q => !r.ev.some(e => Object.keys(q).every(k => e[k] === q[k]))); for (const q of sem) falta.push(`${cam}: ${nome}: faltou o evento ${JSON.stringify(q)}`); for (const [t, s] of [['stuff', 'thud'], ['deny', 'grip']]) { const n = r.som.filter(x => x === s).length; if (quer.some(q => q.type === t) && n !== 1) falta.push(`${cam}: ${nome}: ${t} com ${n} sons (${s}) no lugar de 1`); } for (const b of r.bad) ruim.push(`${cam}: ${nome}: "${b}"`);
  const E = r.ev.filter(e => /^(hit|miss|shoot|stuff|tdMiss|td|deny|badDeny|kd|rock|trans)$/.test(e.type)).map(e => e.type + (e.why ? ':' + e.why : '') + (e.cnt ? '+contra' : '') + (e.dm ? ' ' + e.dm : '') + ' de ' + e.f).join(', ');
  console.log(`${cam} ${nome.padEnd(30)} ${r.bad.length ? 'PROIBIDO ' + JSON.stringify(r.bad) : sem.length ? 'FALTOU EVENTO' : 'limpo'} | ${E || 'sem evento'} | tela: ${r.viu.join(' / ') || 'nada'}${r.fala.length ? ' | voz: ' + r.fala.join(' / ') : ''}`); return r;
};
/** foto nítida, com o quadro de agora */
const foto = async n => { await ev(() => { app.sv.d.opt.q = 1; app.quality(); app.st.frame(.004); }); await shot(n); await ev(() => { app.sv.d.opt.q = .3; app.quality(); }); };
const sair = async () => { await ev(() => { app.leaveBout(); }); await wait(300); };
/** os mesmos golpes nas duas câmeras de quem joga */
const trecho = async cam => {
  await luta(0, cam); const P = (n, f, q) => passo(cam, n, f, q), H = (f, why) => [{ type: 'hit', f, why }], M = (f, why) => [{ type: 'miss', f, why }];
  await P('meu direto acerta', [[() => { T.pe(1.2); T.bate(0, 'cross'); }, .42, 'luta_' + cam], [() => { }, .6]], H(0, 'hit'));
  await P('meu direto muito forte', [[() => { T.pe(1.2); app.F.ds *= 2.2; T.bate(0, 'cross'); }, 1]], H(0, 'hit'));
  await P('chute no corpo muito forte', [[() => { T.pe(1.3); app.F.ds *= 2.2; T.bate(0, 'bkR'); }, 1.2]], H(0, 'hit'));
  await P('ele bloqueia o meu direto', [[() => { T.pe(1.2); app.F.f[1].wantBlock = 1; }, .2], [() => { T.bate(0, 'cross'); }, .9]], H(0, 'block'));
  await P('ele trava o meu chute baixo', [[() => { T.pe(1.3); app.F.f[1].wantBlock = 2; }, .2], [() => { T.bate(0, 'lkR'); }, 1.1]], H(0, 'check'));
  await P('meu direto de longe', [[() => { T.pe(2.6); T.bate(0, 'cross'); }, .9]], M(0, 'range'));
  await P('meu direto sai torto', [[() => { T.pe(1.2); T.bate(0, 'cross', 1); }, .9]], M(0, 'off'));
  await P('ele esquiva do meu jab', [[() => { T.pe(1.2); app.F.f[1].wl = { x: 1, y: 0, b: 0 }; }, .5], [() => { T.bate(0, 'jab'); }, .8]], M(0, 'slip'));
  await P('meu jab no contragolpe', [[() => { T.pe(1.05); T.bate(1, 'hookR'); T.bate(0, 'jab'); }, 1.2]], [{ type: 'hit', f: 0, cnt: true }]);
  await P('o direto dele pega no rosto', [[() => { T.pe(1.2); T.bate(1, 'cross'); }, .15, cam === 'fp' ? 'seta' : ''], [() => { }, .8]], H(1, 'hit'));
  await P('o gancho dele pega no corpo', [[() => { T.pe(1); T.bate(1, 'bHookR'); }, 1]], H(1, 'hit'));
  await P('o chute dele pega na perna', [[() => { T.pe(1.3); T.bate(1, 'lkR'); }, 1.1]], H(1, 'hit'));
  await P('eu bloqueio o direto dele', [[() => { T.pe(1.2); app.input.d.block = 1; }, .2], [() => { T.bate(1, 'cross'); }, .9]], H(1, 'block'));
  await P('eu travo o chute baixo dele', [[() => { T.pe(1.3); app.input.d.block = app.input.d.body = 1; }, .2], [() => { T.bate(1, 'lkR'); }, 1.1]], H(1, 'check'));
  await P('eu esquivo do jab dele', [[() => { T.pe(1.2); app.input.d.hl = 1; }, .5], [() => { T.bate(1, 'jab'); }, .8]], M(1, 'slip'));
  await P('o direto dele de longe', [[() => { T.pe(2.6); T.bate(1, 'cross'); }, .9]], M(1, 'range'));
  await P('o direto dele sai torto', [[() => { T.pe(1.2); T.bate(1, 'cross', 1); }, .9]], M(1, 'off'));
  await P('ele entra na queda, eu defendo', [[() => { const F = app.F; T.pe(1.3); F.R.p = () => false; app.input.d.hd = 1; F.takedown(F.f[1]); }, .12, cam === 'fp' ? 'queda' : ''], [() => { }, 1.1]], [{ type: 'shoot', f: 1 }, { type: 'stuff', f: 1 }]);
  await P('eu entro na queda, ele defende', [[() => { const F = app.F; T.pe(1); F.R.p = () => false; F.takedown(F.f[0]); }, 1.3]], [{ type: 'stuff', f: 0 }]);
  await P('eu entro na queda de longe', [[() => { const F = app.F; T.pe(2.6); F.takedown(F.f[0]); }, 1.3]], [{ type: 'tdMiss', f: 0 }]);
  await P('joelhada no clinch', [[() => { T.agarra('clinch', 0); }, .9], [() => { T.bate(0, 'cKnee'); }, .9]], H(0, 'hit'));
  await P('ele por cima, soco no chão', [[() => { T.agarra('half', 1); }, 1.8], [() => { T.bate(1, 'gPunch'); }, .9]], [{ type: 'hit', f: 1 }]);
  await P('ele tenta passar, eu defendo', [[() => { window.KD = T.troca(1); }, .25, 'defenda_' + cam], [() => { app.input.hit[KD] = 1; }, .05], [() => { for (const a of document.getAnimations()) if (a.animationName === 'trava') { a.pause(); a.currentTime = 50; } }, 0, 'defendeu_' + cam], [() => { for (const a of document.getAnimations()) a.play(); }, .6]], [{ type: 'deny', f: 0 }]);
  await P('eu tento passar, ele defende', [[() => { const F = app.F; for (const f of F.f) { f.stun = 0; f.act = null; } F.R.p = () => false; T.troca(0); }, 1.2], [() => { for (const a of document.getAnimations()) if (a.animationName === 'trava') { a.pause(); a.currentTime = 50; } }, 0, 'barrado_' + cam], [() => { for (const a of document.getAnimations()) a.play(); app.F.R.p = app.F.R.p0; }, .6]], [{ type: 'deny', f: 1 }]);
  await P('de volta em pé', [[() => { T.pe(1.6); }, 1.6]]);
  // luta solta: os dois por conta do computador, com o placar de quem joga
  await ev(() => { const F = app.F; T.pe(3); F.ctl = [new T.AI(F, 0, T.planFor(F.f[0].def, ['press']), .8), new T.AI(F, 1, T.planFor(F.f[1].def, ['td']), .8)]; window.SOLTA = 1; }); for (let i = 0; i < 6; i++) await passo(cam, 'luta solta ' + (i + 1), [[() => { }, 5]]);
  await sair();
};
await trecho('fp'); await trecho('tv');
// só assistindo: os dois por conta do computador, câmera de fora
await luta(-1, 'tv'); await ev(() => { const F = app.F; F.ctl[1] = new T.AI(F, 1, T.planFor(F.f[1].def, ['td']), .75); window.SOLTA = 1; }); for (let i = 0; i < 8; i++) await passo('ver', 'luta solta ' + (i + 1), [[() => { }, 5]]); await sair();
// aula do treino: também sem palavra de resultado. Quem conta que o exercício valeu é a barra do passo, que enche, e o som de acerto
await ev(() => { app.go('learn'); }); await wait(500); await click('[data-a="les:0"]'); await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 });
await ev(async () => { window.__TEST = 1; const { SFX } = await import('/js/core/audio.js'), ok = SFX.ok; window.OKS = 0; SFX.ok = function () { OKS++; return ok.apply(this, arguments); }; window.FORA = '.rg, .tip'; /* a fala do treinador é instrução ("quando estiver longe..."), não resultado de golpe */ conf(); });
const aula = async (nome, f, s, quer) => { await ev(f); await fast(s); const r = await ev(() => ({ ...conf(), passo: document.querySelector('#hud .tip small')?.textContent || '', barra: Math.round(parseFloat(document.querySelector('#hud .tip i')?.style.width) || 0), som: OKS })); passos++; for (const b of r.bad) ruim.push(`aula: ${nome}: "${b}"`); const t = `${r.passo}, barra ${r.barra}%, ${r.som} sons de acerto`; if (t !== quer) falta.push(`aula: ${nome}: esperava "${quer}" e veio "${t}"`); console.log(`aula ${nome.padEnd(28)} ${r.bad.length ? 'PROIBIDO ' + JSON.stringify(r.bad) : t !== quer ? 'DIFERENTE do esperado' : 'limpo'} | ${t}`); };
const soco = () => { T.pe(1.2); T.bate(0, 'jab'); };
await aula('começo', () => { }, .5, 'Passo 1 de 7, barra 0%, 0 sons de acerto');
await aula('andar em volta', () => { app.input.d.left = 1; }, 6, 'Passo 2 de 7, barra 0%, 1 sons de acerto');
await aula('primeiro jab', soco, .7, 'Passo 2 de 7, barra 33%, 2 sons de acerto'); await foto('aula');
await aula('segundo jab', soco, .7, 'Passo 2 de 7, barra 67%, 3 sons de acerto');
await aula('terceiro jab, passa de passo', soco, 1.6, 'Passo 3 de 7, barra 0%, 4 sons de acerto'); await sair();
console.log(`${passos} passos conferidos`); for (const f of falta) console.log('FALHA', f); for (const b of ruim) console.log('FALHA palavra proibida,', b); console.log(er || falta.length || ruim.length ? `FALHA: ${ruim.length} palavras proibidas, ${falta.length} passos sem o evento esperado, ${er} erros` : 'OK');
