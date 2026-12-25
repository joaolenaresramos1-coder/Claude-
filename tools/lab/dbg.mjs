// dbg.mjs semente t0 t1 : quadro a quadro, estado da dupla
import { open } from '../../tests/shot.mjs'; const [, , seed = 45, t0 = 49.95, t1 = 50.25, extra = ''] = process.argv; const { p, close } = await open('tests/stage.html', 320, 240); await p.waitForFunction('window.ready', null, { timeout: 25000 });
console.log(await p.evaluate(async ([seed, t0, t1, extra, pr]) => {
  st.setQuality(.3); await go({ human: 0, seed, arena: 'gym', ...pr }); const F = window.F; const step = () => { window.draw = false; st.frame(1 / 60); }; let g = 0; while (F.t < t0 && g++ < 24000 && !F.res) step(); const out = [], X = extra ? new Function('F', 'st', 'D', 'return ' + extra) : null; let ly = null;
  while (F.t < t1 && g++ < 24400 && !F.res) { step(); const D = st.duo, B = D.bind, y = D.yaw, s = D.sq, x = s?.X, h = st.views.map(v => v.rig.P[0]); const a = f => f.act ? `${f.act.k}:${f.act.id || ''}@${f.act.t?.toFixed(2)}` : f.block ? 'bl' + f.block : '-';
    out.push(`${F.t.toFixed(3)} ${F.mode} ${F.pos} top${F.top} et${D.on ? D.etop(F) : '-'} cur${D.cur ? D.cur.pos + D.cur.top : '-'} sq${s ? (s.name || s.n || s.k || Object.keys(s).join('/')) + ' p' + (s.p ?? -1).toFixed(2) : '-'} | yaw ${(y * 57.3).toFixed(0)} | A ${a(F.f[0])} B ${a(F.f[1])} stop${(st.stop || 0).toFixed(2)} slow${(st.slow || 0).toFixed(2)} | c ${B.c?.toFixed(2)} sw ${B.sw || 0} | quadril ${h.map(q => q.x.toFixed(2) + ',' + q.z.toFixed(2)).join(' ')}${X ? ' | ' + X(F, st, D) : ''}`); }
  return out.join('\n');
}, [+seed, +t0, +t1, extra, JSON.parse(process.env.PAIR || '{}')])); await close();
