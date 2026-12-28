// entrevista no centro da grade depois de uma luta JOGADA da carreira: joga o fim da luta, passa pela entrevista com toque (ou clique) e com controle,
// confere que cada resposta entrou uma vez só e foi salva, que nada fica fora da tela nem tapa os rostos, que fechar o jogo no meio e voltar abre a
// entrevista do estúdio com o que faltava, que quem perde ouve uma pergunta só e que três lutas seguidas não deixam nada preso na placa de vídeo.
// uso: node tests/ui.mjs tests/roteiros/entrevista.js pasta 1280 720        (celular deitado: 800 380 1; em pé: 390 844 1)
// env: SO=vence,perde,mem,grande,fecha (só esses trechos), DIV=mWel (categoria: fStr mulher, mHea pesado, mFly leve)
let er = 0, falhas = 0; p.on('pageerror', e => { er++; console.log('ERRO', e.message.slice(0, 300), (e.stack || '').split('\n').slice(1, 4).join(' | ')); });
const ok = (c, t) => { console.log(c ? 'ok    ' : 'FALHOU', t); if (!c) falhas++; }, SO = (process.env.SO || 'vence,perde,mem,grande,fecha').split(','), DIV = process.env.DIV || 'mWel', toque = await ev(() => matchMedia('(pointer: coarse)').matches); await start();
/** carreira nova com luta marcada (como em ligacao.js). prep arruma o mundo (w, c, n = luta marcada, Career); devolve o nome do espaço salvo */
const novo = prep => ev(async ([prep, DIV]) => { const { World, genFighter } = await import('/js/world/world.js'), { Career } = await import('/js/world/career.js'), { RNG } = await import('/js/core/rng.js'), { rookie } = await import('/js/ui/maker.js'), R = new RNG(31), w = World.create(31), me = genFighter(R, DIV, 50, { age: 22 }); me.name = /^f/.test(DIV) ? 'Lia Prova' : 'Leo Prova'; me.org = 'box'; me.pt = {}; rookie(me); Career.start(w, me, 'c1'); w.c.q = null; w.c.zero = 1; Career.accept(w, 0); w.c.q = null; w.week = w.c.next.at; new Function('w', 'c', 'n', 'Career', prep)(w, w.c, w.c.next, Career); const id = 'kiv' + Date.now().toString(36); app.sv.world(id, { kind: 'carreira', name: me.name, sub: 'x' }, w.data()); app.hist = [['menu']]; await app.go('career'); await app.S.career.on.load.call(app.S.career, id); return id; }, [prep, DIV]);
/** o que está salvo: fama, moral, fãs, rivalidades, fila de perguntas */
const salvo = id => ev(id => { const d = app.sv.open(id), c = d.c, me = d.f[c.id]; return { hype: me.hype, morale: c.morale, fans: c.fans, riv: { ...c.riv }, q: c.q ? c.q.map(q => q.q) : null, n: c.q?.length || 0, call: c.call || null, ol: c.ol || 0, next: !!c.next }; }, id);
/** o que a resposta j da primeira pergunta salva deve mudar (Career.efeito num mundo refeito do que está salvo) */
const espera = (id, j) => ev(async ([id, j]) => { const { World } = await import('/js/world/world.js'), { Career } = await import('/js/world/career.js'), w = new World(structuredClone(app.sv.open(id))), a = w.c.q[0].a[j]; return { x: Career.efeito(w, a.e), on: a.e.heatOn || w.c.next?.op || null, heat: !!a.e.heat, t: a.t }; }, [id, j]);
const perto = (a, b) => Math.abs(a - b) < 1e-6;
/** confere o salvo depois de uma resposta: mudou exatamente o que a resposta manda, uma vez, e a pergunta saiu da fila */
const confere = (nome, a, b, e) => { const r = e.heat && e.on ? (b.riv[e.on] || 0) - (a.riv[e.on] || 0) : 0; ok(perto(b.hype - a.hype, e.x.hype) && perto(b.morale - a.morale, e.x.morale) && b.fans - a.fans === e.x.fans && perto(r, e.heat && e.on ? e.x.heat : 0) && b.n === a.n - 1, `${nome}: “${e.t.slice(0, 34)}” entrou uma vez só e foi salva (fama ${(b.hype - a.hype).toFixed(1)}, moral ${(b.morale - a.morale).toFixed(1)}, fãs ${b.fans - a.fans}, rivalidade ${r.toFixed(1)}; fila ${a.n} → ${b.n})`); };
/** joga a luta marcada até o quadro do resultado. vence: você ganha */
const noite = async (prep, vence, met = 'KO') => {
  const id = await novo(prep); await p.waitForFunction('app.cn === "hub"', null, { timeout: 30000 }); await ev(async () => { await app.go('weigh'); }); await wait(400); await ev(() => { app.S.weigh.on.luta.call(app.S.weigh); }); await p.waitForFunction('app.st.mode==="match" && app.st.arena?.cw', null, { timeout: 120000 });
  for (let i = 0; i < 14 && !await ev(() => app.st.ph === 'fight'); i++) { await ev(() => app.st.skip?.()); await fast(.5); } await fast(2.5);
  await ev(([v, met]) => { const F = app.F; F.finish(F.f[v], F.f[1 - v], met, null, met === 'DEC' ? 'decisão unânime' : 'direto'); }, [vence ? 0 : 1, met]); for (let i = 0; i < 6 && !await ev(() => !!document.querySelector('.res [data-z=ok]')); i++) await fast(20, 'document.querySelector(".res [data-z=ok]")');
  await ev(() => { window.__TEST = 0; }); await p.waitForSelector('.res [data-z=ok]', { timeout: 60000 }); await wait(300); return id;
};
/** medidas da tela da entrevista: painel, botões, letras e onde caem os rostos */
const mede = () => ev(() => { const st = app.st, iv = st.iv, P = document.querySelector('.res.iv .panel'); if (!iv || !P) return null; const r = P.getBoundingClientRect(), W = innerWidth, H = innerHeight, T = (v, y) => { const q = v.rig.P[5].clone(); q.y += y; q.project(st.cam); return [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; }, box = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
  return { r: box(P), W, H, queixo: [T(iv.me, 0), T(iv.h, 0)], topo: [T(iv.me, .3 * iv.me.k), T(iv.h, .3)], bt: [...P.querySelectorAll('button')].map(box), fs: [...P.querySelectorAll('.iv-q, .act b, .iv-t, .note, .btn, .iv-fx')].map(e => parseFloat(getComputedStyle(e).fontSize)), sobra: [P.scrollWidth - P.clientWidth, P.scrollHeight - P.clientHeight], modo: iv.mode, fase: st.ph, txt: P.innerText.replace(/\s+/g, ' ').slice(0, 160), mic: +iv.gh.k.toFixed(2), perdeu: iv.lose, casa: st.arena.id, gente: iv.ex.length }; });
const tela = (nome, m, dois = 1) => { if (!m) return ok(0, nome + ': a entrevista não está na tela'); const [l, t, r, b] = m.r, dentro = l >= 0 && r <= m.W + 1 && b <= m.H + 1 && t > 0, bot = m.bt.every(q => q[3] - q[1] >= 44 && q[0] >= 0 && q[2] <= m.W + 1 && q[3] <= m.H + 1), letra = Math.min(...m.fs) >= 16, quem = dois ? [0, 1] : [0], rosto = quem.every(i => m.queixo[i][1] < t - 4 && m.topo[i][1] >= -2 && m.queixo[i][0] > 8 && m.queixo[i][0] < m.W - 8);
  ok(dentro && m.sobra[0] <= 1, `${nome}: painel inteiro na tela (${m.r.join(',')} em ${m.W}x${m.H}), ${Math.round((b - t) / m.H * 100)}% da altura`); ok(bot, `${nome}: botões com 44 px ou mais e dentro da tela (${m.bt.map(q => q[3] - q[1]).join(', ')})`); ok(letra, `${nome}: letra de ${Math.min(...m.fs)} px para cima`); ok(rosto, `${nome}: ${dois ? 'os dois rostos' : 'o rosto do lutador'} acima do painel e dentro da tela (queixos em y ${quem.map(i => m.queixo[i][1]).join(' e ')}, painel começa em ${t})`); };
/** adianta o relógio do palco (a placa de vídeo de teste é lenta) e volta ao passo normal */
const corre = async (s, ate) => { await fast(s, ate); await ev(() => { window.__TEST = 0; }); await wait(200); };
/** toque (ou clique) que não desiste quando a página demora a responder depois de já ter recebido o toque */
const toca = async sel => { try { await click(sel); } catch (e) { if (!/Timeout/.test(e.message)) throw e; } };
const abre = async () => { await toca('.res [data-z=ok]'); await p.waitForSelector('.res.iv', { timeout: 30000 }); await corre(1.2); };
const responde = async (j, nome, id) => { const a = await salvo(id), e = await espera(id, j); await toca(`.res.iv [data-z="a:${j}"]`); await p.waitForSelector('.res.iv .iv-s', { timeout: 9000 }); const b = await salvo(id); confere(nome, a, b, e); return b; };
const sai = async () => { await p.waitForFunction('app.cn === "hub" && !app.fight', null, { timeout: 40000 }).catch(() => ok(0, 'voltou ao centro da carreira')); await wait(500); };
const placa = () => ev(() => ({ ...app.st.r.info.memory, cena: app.st.scene.children.length, arena: app.st.arena.g.children.length }));
const G = 'c.lg = 0; n.lg = 0; n.arena = "gym";';

// 1) vitória no galpão: duas perguntas, a primeira com toque (ou clique) e a segunda com controle
if (SO.includes('vence')) {
  const id = await noite(G, 1), a0 = await salvo(id); ok(a0.n === 2 && !a0.next, `galpão, vitória: o resultado deixou ${a0.n} perguntas na fila`); await shot('1_resultado'); await abre();
  let m = await mede(); ok(m?.fase === 'talk' && /Pergunta 1 de 2/i.test(m.txt) && !m.perdeu, 'a entrevista abre na arena, "Pergunta 1 de 2": ' + m?.txt.slice(0, 70)); ok(m?.casa === 'gym' && m.gente === 0, `galpão: só o treinador atrás (${m?.gente} figurantes)`); tela('pergunta 1', m); await shot('2_pergunta1');
  await corre(8, 'app.st.iv?.gh.k > .95'); m = await mede(); ok(m?.mic > .95, 'depois da pergunta o microfone vai para o lutador'); await shot('3_microfone');
  await responde(0, 'toque', id); await corre(.9); m = await mede(); ok(m?.modo === 'me', 'na resposta a câmera chega perto do lutador'); tela('resposta 1', m, 0); ok(/Fama|Moral|Fãs|Rivalidade/.test(m?.txt || ''), 'a reação e o que mudou aparecem: ' + m?.txt.slice(0, 120)); await shot('4_resposta1');
  await corre(8, 'app.st.iv?.mode === "crowd"'); ok(await ev(() => app.st.iv?.mode === 'crowd'), 'corte curto para a torcida na reação'); await corre(.4); await shot('5_torcida'); await corre(6, 'app.st.iv?.mode !== "crowd"'); ok(await ev(() => app.st.iv?.mode !== 'crowd'), 'a câmera volta da torcida');
  // segunda pergunta no controle
  await gp.plug(); await gp.frames(4); await gp.b(2); await gp.frames(3); await gp.b(0); await wait(500); m = await mede(); ok(/Pergunta 2 de 2/i.test(m?.txt || ''), 'controle: A em "Próxima pergunta" abre a pergunta 2: ' + (m?.txt || '').slice(0, 60)); await corre(.8); tela('pergunta 2 (controle)', await mede());
  const e0 = await gp.el(); await gp.b(await ev(() => innerWidth < innerHeight || innerWidth <= 620) ? 13 : 15); /* em pé as respostas ficam uma embaixo da outra */ await gp.frames(4); const e1 = await gp.el(); ok(/a:0/.test(e0) && /a:1/.test(e1), `controle: o cursor nasce na primeira resposta e o direcional anda (${e0.slice(0, 20)} → ${e1.slice(0, 20)})`); await shot('6_pergunta2_controle');
  { const a = await salvo(id), e = await espera(id, 1); await gp.b(0); await p.waitForSelector('.res.iv .iv-s', { timeout: 9000 }); const b = await salvo(id); confere('controle', a, b, e); ok(b.n === 0, 'a fila ficou vazia depois da segunda resposta'); }
  await corre(1.4); await shot('7_resposta2'); await gp.b(0); await sai(); const z = await salvo(id); ok(z.q === null, 'no fim a fila some (c.q = null) e a carreira segue'); ok(await ev(() => !app.st.iv && app.st.mode !== 'match'), 'a cena foi desmontada'); await gp.off(); await shot('8_centro');
}
// 2) derrota: uma pergunta só, cabeça baixa
if (SO.includes('perde')) {
  const id = await noite(G, 0), a0 = await salvo(id); ok(a0.n === 1, `derrota: uma pergunta só (${a0.n})`); await abre(); const m = await mede(); ok(m?.perdeu && /Pergunta 1 de 1/i.test(m.txt), 'derrota: "Pergunta 1 de 1"'); tela('derrota', m); await shot('9_derrota_pergunta');
  await responde(1, 'derrota', id); await corre(1.5); await shot('10_derrota_resposta'); await toca('.res.iv [data-z=ok]'); await sai();
}
// 3) três lutas seguidas com entrevista: nada preso
if (SO.includes('mem')) {
  const M = []; for (let k = 0; k < 3; k++) { const id = await noite(G, 1); await abre(); await responde(k % 3, 'luta ' + (k + 1), id); await wait(500); await toca('.res.iv [data-z=ok]'); await wait(900); await responde(0, 'luta ' + (k + 1) + ', 2ª', id); await wait(400); await toca('.res.iv [data-z=ok]'); await sai(); M.push(await placa()); }
  console.log('placa de vídeo depois de cada luta:', JSON.stringify(M)); ok(M[2].geometries <= M[1].geometries && M[2].textures <= M[1].textures && M[2].cena <= M[1].cena && M[2].arena <= M[1].arena, `três lutas seguidas: nada a mais na terceira (peças ${M.map(q => q.geometries).join(', ')}; texturas ${M.map(q => q.textures).join(', ')}; cena ${M.map(q => q.cena).join(', ')})`);
}
// 4) arena grande, na Na Grade: terno, equipe e cinegrafista
if (SO.includes('grande')) {
  const id = await noite('c.lg = 4; n.lg = 4; n.arena = "vegas"; n.pl = null;', 1); await abre(); const m = await mede(); ok(m?.casa === 'vegas' && m.gente >= 2, `arena grande: ${m?.gente} figurantes atrás e ao lado`); tela('arena grande', m); await shot('11_grande_pergunta'); await responde(0, 'arena grande', id); await corre(1.5); await shot('12_grande_resposta');
  await toca('.res.iv [data-z=ok]'); await corre(1.5); await shot('13_grande_pergunta2'); const b = await salvo(id); await responde(0, 'arena grande, desafio', id); const z = await salvo(id); ok(b.q?.length === 1 && z.n === 0, 'segunda pergunta respondida'); await corre(1.5); await shot('14_grande_resposta2'); await toca('.res.iv [data-z=ok]'); await sai();
}
// 5) fechar o jogo no meio e voltar: a entrevista continua no estúdio, com o que falta, sem repetir nem perder nada
if (SO.includes('fecha')) {
  const id = await noite('c.lg = 1; n.lg = 1; n.arena = "hall";', 1); await abre(); const m = await mede(); ok(m?.casa === 'hall', 'ginásio: ' + m?.gente + ' figurantes'); await shot('15_ginasio'); const b = await responde(2, 'antes de fechar', id); ok(b.n === 1, 'ficou uma pergunta na fila');
  await p.reload(); await p.waitForFunction('window.ready', null, { timeout: 60000 }); await start(); await ev(async id => { app.hist = [['menu']]; await app.go('career'); await app.S.career.on.load.call(app.S.career, id); }, id); await p.waitForFunction('app.cn === "press"', null, { timeout: 30000 }).catch(() => 0); await wait(900);
  const r = await ev(() => ({ cn: app.cn, modo: app.st.mode, t: document.querySelector('.scr')?.innerText.replace(/\s+/g, ' ').slice(0, 120) })), c = await salvo(id); ok(r.cn === 'press' && r.modo === 'studio' && /Pergunta 1 de 1/i.test(r.t || ''), 'ao voltar, a entrevista abre no estúdio com a pergunta que faltava: ' + (r.t || '').slice(0, 80)); ok(perto(c.hype, b.hype) && perto(c.morale, b.morale) && c.fans === b.fans && c.q[0] === b.q[0], 'a primeira resposta não se perdeu nem se repetiu'); await shot('16_voltou_estudio');
  const e = await espera(id, 0); await ev(() => document.querySelector('.scr [data-a="ans:0"]').click()); await wait(500); await ev(() => document.querySelector('.scr [data-a=prox]').click()); await p.waitForFunction('app.cn === "hub"', null, { timeout: 20000 }).catch(() => ok(0, 'saiu da entrevista do estúdio')); await wait(400); const z = await salvo(id); ok(z.q === null && perto(z.hype - c.hype, e.x.hype) && z.fans - c.fans === e.x.fans, 'a pergunta que faltava entrou uma vez e a fila acabou');
}
console.log(er || falhas ? `${er} erros de página, ${falhas} falhas` : 'nenhum erro, tudo ok');
