// sem palavra na tela, cada desfecho de golpe tem de responder por som, câmera, partícula, corpo e vibração.
// Este roteiro joga cada desfecho um por um (eu bato e eu levo) e depois deixa lutas correrem soltas em primeira pessoa (com controle de mentira),
// na câmera de TV, só assistindo e no comando do córner. Vigia o que dispara em cada golpe e imprime a tabela desfecho x canal.
// Confere: nenhum desfecho mudo; golpe limpo, bloqueio, canela e erro com sons diferentes; parada só no golpe forte; quem leva sente tremida,
// câmera e vibração; bloqueio não pinta a tela de vermelho; a opção de vibração desliga tudo; a qualidade Leve solta menos partícula.
// uso: node tests/ui.mjs tests/roteiros/resposta.js pasta 1280 720     (celular deitado, vibração do aparelho: 800 380 1)
const TOQUE = await ev(() => matchMedia('(pointer:coarse)').matches), falhas = []; let er = 0; p.on('pageerror', e => { er++; console.log('ERRO', e.message.slice(0, 300), (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
if (TOQUE) await start(); else { /* o botão do controle já passa da tela de entrada */ await gp.plug(); await gp.frames(3); await gp.b(0); await wait(200); await ev(() => { app.sv.d.tut = 1 << 20; app.sv.d.opt.q = 0; app.quality(); app.mod && app.shut(null); }); await wait(200); }
/** começa uma luta e liga os vigias. papel: nome do trecho na tabela */
const luta = async (human, cam, papel, extra = {}) => {
  await ev(async ([human, cam, papel, extra]) => {
    window.__TEST = 0; app.sv.d.opt.q = extra.q || .3; app.quality?.(); const { ready } = await import('/js/world/world.js'), { bout } = await import('/js/ui/bout.js'), { AI, planFor } = await import('/js/sim/ai.js'), { SFX } = await import('/js/core/audio.js'), { Pad } = await import('/js/ui/pad.js'), R = app.ranked('mWel'); window.SOLTA = 0; window.TRECHO = papel; window.PADX = Pad;
    window.B = bout(app, { a: ready(R[2]), b: ready(R[5]), human, cam, coach: extra.coach, orders: extra.coach >= 0 ? ['press'] : undefined, len: 1, arena: 'vegas', title: 'Na Grade', intro: false, seed: extra.seed || 11, rounds: 3, tick(F) { if (!window.SOLTA) return; /* luta solta: ninguém cai de vez nem o round acaba */ for (const f of F.f) { for (const z in f.hp) f.hp[z] = Math.max(f.hp[z], 55); f.kdN = 0; f.unans = 0; } if (F.sub) F.sub.p = Math.min(F.sub.p, 90); F.time = Math.min(F.time, 150); } });
    window.RES ||= {}; window.LOG ||= []; window.CEL ||= [];
    if (!SFX.__spy) { SFX.__spy = 1; for (const k of ['hit', 'block', 'check', 'whiff', 'ooh', 'thud']) { const f = SFX[k]; if (f) SFX[k] = function (...a) { LOG.push(['som', k === 'hit' || k === 'block' ? k + '.' + a[1] + (a[2] ? '+' : '') : k, +a[0] || 0]); return f.apply(this, a); }; }
      try { Object.defineProperty(navigator, 'vibrate', { configurable: true, value: ms => { CEL.push(ms); LOG.push(['cel', ms]); return true; } }); } catch { /* navegador sem vibração */ } }
    window.T = { AI, planFor,
      /** os dois em pé, inteiros e parados, frente a frente a d metros */
      pe(d = 1.2) { const F = app.F, [a, b] = F.f; if (F.mode !== 'stand') F.toStand(); F.downI = -1; F.R.p0 ||= F.R.p; F.R.p = F.R.p0; F.ds0 ||= F.ds; F.ds = F.ds0; for (const f of F.f) { f.act = f.q = null; f.stun = 0; f.rock = 0; f.push = null; f.wantBlock = f.block = 0; f.wl = { x: 0, y: 0, b: 0 }; f.lean = { x: 0, y: 0, b: 0 }; f.hp = { head: 100, body: 100, legL: 100, legR: 100 }; f.mx = { head: 100, body: 100, legL: 100, legR: 100 }; f.st = f.stM = 100; f.vx = f.vz = 0; f.mv = { f: 0, s: 0 }; f.kdN = 0; f.unans = 0; f.spr = false; f.sprT = 0; f.dash = f.dashT = 0; f.a.chin = 100; } a.x = b.x = 0; a.z = -d / 2; b.z = d / 2; F.time = 0; const n = app.input; n.d = {}; n.hit = {}; },
      bate(i, id, off = 0) { const F = app.F, f = F.f[i]; if (!F.strike(f, id)) throw new Error('o golpe ' + id + ' não saiu'); if (F.mode === 'stand') f.act.off = off; } };
  }, [human, cam, papel, extra]);
  await p.waitForFunction('app.st.ph==="fight" && app.st.mode==="match"', null, { timeout: 60000 });
  await ev(() => {
    window.__TEST = 1; const st = app.st, fx = st.fx;
    if (!fx.__spy) { fx.__spy = 1; const s = fx.spray; fx.spray = function (...a) { LOG.push(['part', a[6] ? 'sangue' : 'suor', a[2]]); return s.apply(this, a); }; const u = fx.puff; if (u) fx.puff = function (...a) { LOG.push(['part', 'poeira', a[2]]); return u.apply(this, a); }; }
    const SP = Object.getPrototypeOf(st.views[0].sta); if (!SP.__spy) { SP.__spy = 1; for (const k of ['hit', 'miss', 'jar']) { const f = SP[k]; if (f) SP[k] = function (...a) { const n0 = { ...this.n }, w0 = this.wob, r = f.apply(this, a), d = {}; for (const c in this.n) if (this.n[c] !== n0[c]) d[c] = this.n[c] - n0[c]; LOG.push(['corpo', k, d, this.wob - w0]); return r; }; }
      const VP = Object.getPrototypeOf(st.views[0]), hr = VP.hitReact; VP.hitReact = function (...a) { LOG.push(['reage']); return hr.apply(this, a); }; }
    if (!st.__spy) { st.__spy = 1; const h = st.handle; st.handle = function (ev) {
      const L = ev.filter(e => e.type === 'hit' || e.type === 'miss'); if (!L.length) return h.call(this, ev); LOG.length = 0; PADX.busy = 0; /* o teste corre mais rápido que o relógio: uma vibração não pode esconder a seguinte */ const s0 = this.shake, k0 = this.kick.clone(), p0 = Math.max(0, this.stop || 0), v0 = app.hud ? app.hud.hurt : 0, g0 = window.GP ? GP.vib.length : 0, r = h.call(this, ev); if (L.length > 1) { RES.juntos = (RES.juntos || 0) + 1; return r; }
      const e = L[0], me = this.o.human, ok = e.why === 'hit', F = app.F, nome = e.type === 'miss' ? { slip: 'esquiva', range: 'erro por distância', off: 'erro (saiu torto)' }[e.why] : !ok ? (e.why === 'check' ? 'chute travado na canela' : e.tgt === 'head' ? 'bloqueio no alto' : 'bloqueio no corpo') : e.cnt ? 'contragolpe' : e.tgt === 'body' ? 'limpo no corpo' : e.tgt === 'leg' ? 'chute na perna' : e.dm > 5.5 ? 'limpo forte na cabeça' : 'limpo fraco na cabeça';
      const key = [nome + (F.mode === 'stand' ? '' : ' (agarrado)'), TRECHO, me < 0 ? 'assisto' : e.f === me ? 'eu bato' : 'eu levo'].join('|'), R = RES[key] ||= { n: 0, som: {}, p: 0, tre: 0, ced: 0, par: 0, parN: 0, suor: 0, sangue: 0, poeira: 0, cab: 0, tro: 0, gua: 0, qua: 0, erra: 0, torto: 0, reage: 0, verm: 0, vib: 0, vibF: 0, cel: 0, celMs: 0, forte: 0 };
      R.n++; if (e.dm > 5.5 && ok) R.forte++; R.tre += this.shake - s0; R.ced += this.kick.clone().sub(k0).length(); if (this.stop > p0 + .001) { R.par += this.stop * 60; R.parN++; } R.verm += (app.hud ? app.hud.hurt : 0) - v0; if (window.GP) for (const b of GP.vib.slice(g0)) { R.vib++; R.vibF += Math.max(b[0], b[1]); }
      for (const l of LOG) { if (l[0] === 'som') { R.som[l[1]] = (R.som[l[1]] || 0) + 1; if (/^(hit|block|check)/.test(l[1])) R.p += l[2]; } else if (l[0] === 'part') R[l[1]] += l[2]; else if (l[0] === 'cel') { R.cel++; R.celMs += l[1]; } else if (l[0] === 'reage') R.reage++; else if (l[0] === 'corpo') { const d = l[2], q = (...c) => Math.hypot(...c.map(x => d[x] || 0)) / 28.5; if (l[1] === 'miss') R.erra++; else if (l[1] === 'jar') R.torto++; R.cab += q('np', 'ny', 'nr'); R.tro += q('sp', 'sy', 'sr'); R.gua += q('lz', 'rz') * 100 / 1.41; R.qua += q('hx', 'hy', 'hz') * 100; } }
      return r; }; }
    app.F.ctl[1] = { tick() { } }; /* o rival só faz o que o passo mandar */ if (window.GP) PADX.use('pad'); /* o clique do menu tinha passado a vez para o teclado */ });
  await fast(1.2); await wait(2100); /* a faixa "Round 1" sai pelo relógio de verdade: espera, para as fotos mostrarem só a luta */
};
const foto = async n => { await ev(() => { const q = app.sv.d.opt.q; app.sv.d.opt.q = 1; app.quality(); app.tick?.(.004); app.st.frame(.004); app.sv.d.opt.q = q; }); await shot(n); await ev(() => { app.quality(); }); };
const sair = async () => { await ev(() => { app.leaveBout(); }); await wait(300); };
/** cada desfecho, um por um: [o que fazer, segundos, foto] */
const P = async (fases) => { for (const [f, s, n, a] of fases) { await ev(f, a); await fast(s); if (n) await foto(n); } };
const roteiro = async (ft = '') => {
  const F1 = ft ? ft + '_limpo_forte' : '', F2 = ft ? ft + '_bloqueio' : '', F3 = ft ? ft + '_canela' : '', F4 = ft ? ft + '_esquiva' : '', F5 = ft ? ft + '_levo_forte' : '', F6 = ft ? ft + '_bloqueio_meu' : '';
  for (let k = 0; k < 3; k++) {
    await P([[() => { T.pe(1.2); T.bate(0, 'jab'); }, .9]]); // limpo fraco
    await P([[k => { T.pe(1.2); app.F.ds *= 2; if (k === 2) app.F.f[1].cuts.push({ loc: 'nariz', sev: 1 }); /* na terceira vez ele já tem um corte: tem de sair sangue */ T.bate(0, 'cross'); }, .31, k ? '' : F1, k], [() => { }, .8]]); // limpo forte
    await P([[() => { T.pe(1.3); app.F.ds *= 1.6; T.bate(0, 'bkR'); }, 1.2]]); // no corpo
    await P([[() => { T.pe(1.3); T.bate(0, 'lkR'); }, 1.1]]); // na perna
    await P([[() => { T.pe(1.2); app.F.f[1].wantBlock = 1; }, .2], [() => { T.bate(0, 'cross'); }, .31, k ? '' : F2], [() => { }, .6]]); // ele bloqueia no alto
    await P([[() => { T.pe(1.3); app.F.f[1].wantBlock = 2; }, .2], [() => { T.bate(0, 'bkR'); }, 1.1]]); // ele bloqueia no corpo
    await P([[() => { T.pe(1.3); app.F.f[1].wantBlock = 2; }, .2], [() => { T.bate(0, 'lkR'); }, .42, k ? '' : F3], [() => { }, .7]]); // ele trava
    await P([[() => { T.pe(2.6); T.bate(0, 'cross'); }, .9]]); // longe
    await P([[() => { T.pe(1.2); T.bate(0, 'cross', 1); }, .9]]); // torto
    await P([[() => { T.pe(1.2); app.F.f[1].wl = { x: 1, y: 0, b: 0 }; }, .5], [() => { T.bate(0, 'jab'); }, .24, k ? '' : F4], [() => { }, .6]]); // ele esquiva
    await P([[() => { T.pe(1.05); T.bate(1, 'hookR'); T.bate(0, 'jab'); }, 1.2]]); // contragolpe meu
    await P([[() => { T.pe(1.2); T.bate(1, 'jab'); }, .9]]);
    await P([[() => { T.pe(1.2); app.F.ds *= 2; T.bate(1, 'cross'); }, .31, k ? '' : F5], [() => { }, .8]]);
    await P([[() => { T.pe(1); app.F.ds *= 1.6; T.bate(1, 'bHookR'); }, 1]]);
    await P([[() => { T.pe(1.3); T.bate(1, 'lkR'); }, 1.1]]);
    await P([[() => { T.pe(1.2); app.input.d.block = 1; }, .2], [() => { T.bate(1, 'cross'); }, .31, k ? '' : F6], [() => { }, .6]]);
    await P([[() => { T.pe(1.3); app.input.d.block = app.input.d.body = 1; }, .2], [() => { T.bate(1, 'bkR'); }, 1.1]]);
    await P([[() => { T.pe(1.3); app.input.d.block = app.input.d.body = 1; }, .2], [() => { T.bate(1, 'lkR'); }, 1.1]]);
    await P([[() => { T.pe(1.2); app.input.d.hl = 1; }, .5], [() => { T.bate(1, 'jab'); }, .8]]);
    await P([[() => { T.pe(2.6); T.bate(1, 'cross'); }, .9]]);
    await P([[() => { T.pe(1.05); T.bate(0, 'hookR'); T.bate(1, 'jab'); }, 1.2]]);
  }
  await P([[() => { T.pe(1.6); }, .8]]);
};
const solta = async (seg, o0 = ['press'], o1 = ['td']) => { await ev(([o0, o1]) => { const F = app.F; T.pe(3); if (app.st.o.human >= 0 || !F.ctl[0]?.tick) F.ctl[0] = new T.AI(F, 0, T.planFor(F.f[0].def, o0), .8); F.ctl[1] = new T.AI(F, 1, T.planFor(F.f[1].def, o1), .8); window.SOLTA = 1; }, [o0, o1]); for (let i = 0; i < seg / 5; i++) await fast(5); };
// 1) primeira pessoa (no computador com controle de mentira; no celular com a vibração do aparelho)
await luta(0, 'fp', 'roteiro'); await roteiro('fp');
// a opção de vibração desligada cala o controle e o celular
const semVib = await ev(async () => { const P = PADX, v = P.o.vib, g0 = window.GP ? GP.vib.length : 0, c0 = CEL.length; P.o.vib = 0; window.TRECHO = 'sem vibração'; T.pe(1.2); app.F.ds *= 2; T.bate(1, 'cross'); for (let i = 0; i < 40; i++) { app.tick?.(1 / 40); app.st.frame(1 / 40); } const r = (window.GP ? GP.vib.length : 0) - g0 + CEL.length - c0; P.o.vib = v; return r; }); if (semVib) falhas.push(`com a vibração desligada ainda vibrou ${semVib} vezes`);
// a qualidade Leve solta menos suor que a Alta no mesmo golpe
const suor = []; for (const q of [1, .3]) suor.push(await ev(async q => { window.TRECHO = 'qualidade'; app.sv.d.opt.q = q; app.quality(); T.pe(1.2); app.F.ds *= 2.6; T.bate(0, 'cross'); let n = 0; const f = app.st.fx.spray; app.st.fx.spray = function (...a) { if (!a[6]) n += a[2]; return f.apply(this, a); }; for (let i = 0; i < 40; i++) { app.tick?.(1 / 40); app.st.frame(1 / 40); } app.st.fx.spray = f; app.sv.d.opt.q = .3; app.quality(); return n; }, q));
console.log(`suor no mesmo golpe forte: qualidade Alta ${suor[0]} gotas, Leve ${suor[1]} gotas`); if (!(suor[1] > 0 && suor[1] < suor[0])) falhas.push('a qualidade Leve devia soltar menos suor que a Alta, e algum');
await ev(() => { window.TRECHO = 'solta fp'; }); await solta(40); await sair();
// 2) câmera de TV, 3) só assistindo, 4) comando do córner
await luta(0, 'tv', 'roteiro tv'); await roteiro('tv'); await ev(() => { window.TRECHO = 'solta tv'; }); await solta(25); await sair();
await luta(-1, 'tv', 'assistindo', { seed: 12 }); await solta(40, ['press'], ['counter']); await sair();
await luta(-1, 'tv', 'córner', { coach: 0, seed: 13 }); await ev(() => { window.SOLTA = 1; const F = app.F; F.ctl[1] = new T.AI(F, 1, T.planFor(F.f[1].def, ['press']), .8); }); for (let i = 0; i < 6; i++) await fast(5); await sair();
// ---------- tabela ----------
const RES = await ev(() => RES), rows = Object.entries(RES).filter(([k]) => k !== 'juntos').map(([k, r]) => { const [nome, trecho, papel] = k.split('|'); return { nome, trecho, papel, ...r }; });
const junta = (L) => { const o = { n: 0, som: {} }; for (const r of L) { for (const k in r) if (typeof r[k] === 'number') o[k] = (o[k] || 0) + r[k]; for (const s in r.som) o.som[s] = (o.som[s] || 0) + r.som[s]; } return o; };
const f1 = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ','), md = (r, k, d = 1, u = '') => r[k] ? f1(r[k] / r.n, d) + u : '-';
const linha = (t, r) => `| ${t} | ${r.n} | ${Object.entries(r.som).map(([s, n]) => s + (n === r.n ? '' : ' ' + Math.round(n / r.n * 100) + '%')).join(', ') || 'MUDO'} | ${md(r, 'p', 2)} | ${md(r, 'tre', 2)} | ${md(r, 'ced', 3)} | ${r.parN ? f1(r.par / r.parN) + ' q em ' + Math.round(r.parN / r.n * 100) + '%' : '-'} | ${[r.suor ? 'suor ' + f1(r.suor / r.n) : '', r.sangue ? 'sangue ' + f1(r.sangue / r.n) : '', r.poeira ? 'poeira ' + f1(r.poeira / r.n) : ''].filter(Boolean).join(', ') || '-'} | ${[r.cab ? 'cabeça ' + f1(r.cab / r.n) + '°' : '', r.tro ? 'tronco ' + f1(r.tro / r.n) + '°' : '', r.gua ? 'guarda ' + f1(r.gua / r.n) + ' cm' : '', r.qua ? 'quadril ' + f1(r.qua / r.n) + ' cm' : '', r.erra ? 'passa do ponto' : '', r.torto ? 'pisa torto' : ''].filter(Boolean).join(', ') || (r.reage ? 'reage (agarrado)' : '-')} | ${md(r, 'verm', 2)} | ${r.vib ? Math.round(r.vib / r.n * 100) + '% força ' + Math.round(r.vibF / r.vib) : '-'} | ${r.cel ? Math.round(r.cel / r.n * 100) + '% ' + Math.round(r.celMs / r.cel) + ' ms' : '-'} |`;
const CAB = '| desfecho | vezes | som | força do som | tremida | câmera cede | parada (quadros) | partículas | corpo (pico) | vermelho | controle | celular |\n|---|---|---|---|---|---|---|---|---|---|---|---|';
const ORD = ['limpo fraco na cabeça', 'limpo forte na cabeça', 'contragolpe', 'limpo no corpo', 'chute na perna', 'bloqueio no alto', 'bloqueio no corpo', 'chute travado na canela', 'esquiva', 'erro por distância', 'erro (saiu torto)'], nomes = [...new Set(rows.map(r => r.nome))].sort((a, b) => (ORD.indexOf(a.replace(' (agarrado)', '')) + (/agarrado/.test(a) ? 20 : 0)) - (ORD.indexOf(b.replace(' (agarrado)', '')) + (/agarrado/.test(b) ? 20 : 0)));
for (const [tit, flt] of [['PRIMEIRA PESSOA, EU BATO', r => /fp$|^roteiro$/.test(r.trecho) && r.papel === 'eu bato'], ['PRIMEIRA PESSOA, EU LEVO', r => /fp$|^roteiro$/.test(r.trecho) && r.papel === 'eu levo'], ['CÂMERA DE TV (quem joga)', r => /tv$/.test(r.trecho)], ['SÓ ASSISTINDO E COMANDO DO CÓRNER', r => r.papel === 'assisto']]) {
  console.log(`\n${tit}\n${CAB}`); for (const n of nomes) { const L = rows.filter(r => r.nome === n && flt(r)); if (L.length) console.log(linha(n, junta(L))); } }
// ---------- conferências ----------
const todos = n => junta(rows.filter(r => r.nome === n)), sons = n => Object.keys(todos(n).som).filter(s => /^(hit|block|check|whiff)/.test(s)), grupo = { limpo: ['limpo fraco na cabeça', 'limpo forte na cabeça', 'contragolpe', 'limpo no corpo', 'chute na perna'], bloqueio: ['bloqueio no alto', 'bloqueio no corpo'], canela: ['chute travado na canela'], erro: ['esquiva', 'erro por distância', 'erro (saiu torto)'] }, sg = {};
for (const n of ORD) { const t = todos(n); if (!t.n) falhas.push(`o desfecho "${n}" não aconteceu no teste`); }
for (const r of rows) if (!Object.keys(r.som).some(s => /^(hit|block|check|whiff)/.test(s))) falhas.push(`MUDO: ${r.nome} (${r.trecho}, ${r.papel})`);
for (const g in grupo) sg[g] = new Set(grupo[g].flatMap(sons).map(s => s.replace(/\+$/, ''))); for (const a in sg) for (const b in sg) if (a < b) for (const s of sg[a]) if (sg[b].has(s)) falhas.push(`${a} e ${b} tocam o mesmo som (${s})`);
const R = (n, papel, tr = /^roteiro$/) => junta(rows.filter(r => r.nome === n && r.papel === papel && tr.test(r.trecho))), fr = R('limpo fraco na cabeça', 'eu levo'), ft = R('limpo forte na cabeça', 'eu levo'), bl = R('bloqueio no alto', 'eu levo'), es = R('esquiva', 'eu levo'), eb = R('bloqueio no alto', 'eu bato'), lg = R('erro por distância', 'eu bato');
const quer = (c, t) => { if (!c) falhas.push(t); };
quer(ft.parN === ft.n && ft.n > 0, 'golpe limpo forte em mim tem de parar o tempo no impacto'); quer(!fr.parN, 'golpe fraco não pode parar o tempo'); quer(ft.par / (ft.parN || 1) >= 2 && ft.par / (ft.parN || 1) <= 5, `a parada no impacto tem de ter de 2 a 5 quadros (veio ${f1(ft.par / (ft.parN || 1))})`);
quer(ft.tre / ft.n > fr.tre / fr.n && fr.tre > 0, 'a tremida tem de crescer com a força'); quer(ft.p / ft.n > fr.p / fr.n, 'o som tem de crescer com a força'); quer(ft.ced > 0 && fr.ced > 0 && bl.ced > 0, 'a câmera tem de ceder quando eu levo, limpo ou na guarda');
quer(fr.verm > 0 && ft.verm > fr.verm, 'o vermelho na borda tem de aparecer e crescer com a força'); quer(!bl.verm && !es.verm, 'bloqueio e esquiva não podem pintar a tela de vermelho'); quer(bl.tre > 0 && bl.tre / bl.n < ft.tre / ft.n, 'bloqueio treme, mas menos que o golpe limpo forte');
quer(bl.gua > 0, 'a guarda tem de ceder no bloqueio'); quer(lg.erra === lg.n && lg.n > 0, 'quem erra tem de passar do ponto'); quer(bl.poeira === 0 && eb.poeira > 0, 'poeira no bloqueio do rival, e nenhuma colada na câmera quando sou eu que bloqueio');
quer(R('limpo forte na cabeça', 'eu bato').suor > 0 && !eb.suor && !lg.suor, 'suor só no golpe limpo'); quer(R('limpo forte na cabeça', 'eu bato').sangue > 0, 'com corte aberto o golpe limpo na cabeça tem de soltar sangue');
if (TOQUE) { quer(ft.cel === ft.n && ft.celMs / ft.cel > (fr.cel ? fr.celMs / fr.cel : 0), 'o celular tem de vibrar quando eu levo, mais no golpe forte'); quer(bl.cel > 0, 'o celular tem de vibrar no bloqueio'); quer(!lg.cel, 'erro meu não vibra'); }
else { quer(ft.vib === ft.n && fr.vib === fr.n && ft.vibF / ft.vib > fr.vibF / fr.vib, 'o controle tem de vibrar quando eu levo, mais no golpe forte'); quer(bl.vib === bl.n && eb.vib === eb.n, 'o controle tem de vibrar no bloqueio, dos dois lados'); quer(es.vib === es.n, 'o controle dá um toque quando eu esquivo'); quer(!lg.vib, 'erro meu não vibra'); }
const as = junta(rows.filter(r => r.papel === 'assisto')); quer(as.n > 20 && as.tre > 0, 'só assistindo também tem de ter golpe e tremida');
console.log(`\n${rows.reduce((a, r) => a + r.n, 0)} golpes conferidos, ${RES.juntos || 0} quadros com dois golpes juntos (fora da conta), vibração desligada: ${semVib} toques`); for (const f of falhas) console.log('FALHA', f); console.log(er || falhas.length ? `FALHA: ${falhas.length} conferências, ${er} erros` : 'OK');
