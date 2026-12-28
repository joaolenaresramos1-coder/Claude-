// robô que joga a aula no ringue (carreira) lendo o estado da luta: serve só para os roteiros de teste.
// Entra na página com ev(); liga com robo(1) depois que a luta começa. q = qualidade: 1 faz tudo certo; menos que 1 erra de propósito (solta de longe)
import('/js/sim/data.js').then(d => { window.STRX = d.STR; window.STANDX = d.STANDP; window.CLSTX = d.CLST; });
const SOLTA = ['up', 'down', 'left', 'right', 'hook', 'upper', 'body', 'block', 'hl', 'hr', 'hd'];
window.robo = (on, q = 1) => { window.RB = on ? { t: 0, q, tr: null, s: 0 } : null; if (!on) for (const a of SOLTA) app.input.d[a] = 0; if (on && app.tick && !app.tick.rb) { const t0 = app.tick; app.tick = dt => { try { if (window.RB) joga(app.F, app.input, dt); } catch (e) { window.RBE = String(e.stack || e).slice(0, 300); } t0(dt); }; app.tick.rb = 1; } };
const BT = { jab: ['p1'], cross: ['p2'], hookL: ['p1', 'hook'], hookR: ['p2', 'hook'], upL: ['p1', 'upper'], upR: ['p2', 'upper'], bJab: ['p1', 'body'], bCross: ['p2', 'body'], bHookL: ['p1', 'body', 'hook'], bHookR: ['p2', 'body', 'hook'], elbow: ['p2', 'hook', 'upper'], lkL: ['k1'], lkR: ['k2'], bkL: ['k1', 'body'], bkR: ['k2', 'body'], hkL: ['k1', 'hook'], hkR: ['k2', 'hook'], teepL: ['k1', 'upper'], teep: ['k2', 'upper'], side: ['k2', 'body', 'upper'], kneeB: ['k2', 'body'] }, DK = { W: 'up', A: 'left', D: 'right', S: 'down' }, GT = { gHook: 'p1', gPunch: 'p2', gBody: 'k1', gElbow: 'k2' };
function joga(F, inp, dt) {
  const au = app.au, R = window.RB; if (!au || au.demo || au.k < 0 || au.k >= au.P.length || !inp.on) return; const s = au.P[au.k], fi = s.fi, me = F.f[0], op = F.f[1], d = F.dist(), press = a => { inp.hit[a] = 1; }, hold = a => { inp.d[a] = 1; }; R.t += dt; R.s += dt;
  for (const a of SOLTA) inp.d[a] = 0;
  if (F.sub) { if (R.t > .08) { R.t = 0; press('block'); } return; } if (F.downI >= 0) return;
  const base = s.base ?? fi.base, emBase = base ? F.mode === 'grap' && F.pos === base.pos && F.top === base.top : F.mode === 'stand';
  if (fi.g === 'D') { const t = fi.t; if (t === 'guard') hold('block'); else if (t === 'check') { hold('block'); hold('body'); } else if (t === 'slip' || t === 'counter') { if (op.act?.k === 'str' && !op.act.done) hold('hl'); if (t === 'counter' && op.act?.k === 'str' && op.act.done && R.t > .3) { R.t = 0; press('p2'); } } else if (t === 'sprawl') { if (op.act?.k === 'td') hold('down'); } else if (t === 'deny') { const tr = F.tr; if (tr && tr.by === 1 && tr.t >= tr.seen + .05 && R.tr !== tr) { R.tr = tr; press(DK[tr.dir]); } } return; }
  if (!emBase) return;
  if (fi.g === 'G') { const cue = s.m === 'deixa' || s.m === 'cobre', open = !cue || op.block === 0; if (fi.ch) { const r = 1.05; if (!base) { if (d > r) hold('up'); else if (d < .8) hold('down'); } if (d <= r + .1 && open && R.t > 1.6) { R.t = 0; R.seq = fi.ch === 2 ? ['p1', 'p2'] : ['p1', 'p2', 'p1']; R.st = 0; } if (R.seq?.length && (R.st -= dt) <= 0) { press(R.seq.shift()); R.st = .26; } return; }
    const id = fi.ids[0], q = STRX[id], B = base ? (STANDX.includes(base.pos) ? [['p1', 'p2', 'k1', 'k2'][CLSTX[base.pos][0].indexOf(id)]] : [GT[id]]) : BT[id]; for (const m of B.slice(1)) hold(m);
    if (!base) { const rng = q.range * (q.limb === 'foot' ? me.kr : me.pr), longe = R.q < 1 && (au.S.tent % 3 === 2), r = longe ? rng + .3 : rng * .9; if (d > r) hold('up'); else if (d < rng * .7) hold('down'); if ((longe ? d <= r + .05 && d > rng + .06 : d <= rng * .97) && open && R.t > .75 && !me.act) { R.t = 0; press(B[0]); } }
    else if (open && R.t > .8 && !me.act) { R.t = 0; press(B[0]); } return; }
  if (fi.g === 'Q') { if (fi.act === 'td' || fi.act === 'cl') { if (d > .95) hold('up'); if (fi.t === 'single') hold('hook'); if (d <= 1 && R.t > 1.1 && !me.act && (s.m !== 'deixa' || op.act?.k === 'str')) { R.t = 0; press(fi.act === 'cl' ? 'clinch' : 'td'); } } else if (!F.tr && R.t > .9) { R.t = 0; press(DK[fi.L.dir]); } return; }
  if (R.t > 1) { R.t = 0; press('sub'); }
}
