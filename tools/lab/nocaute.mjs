// Nocaute em pé (todo golpe na cabeça, de 1,0 a 1,5 m) e no meio do bote: ninguém pode decolar.
// Voa: quadril acima de 1,25 m, ou o corpo inteiro a mais de 20 cm da lona por mais de 0,25 s (pontos que tocam a lona, não as juntas), ou mais de 2,2 m de viagem.
// uso: node tools/lab/nocaute.mjs [sementes 7,21,33] [x = lista todos os casos]     RAIZ=/outra/copia mede outra cópia
import { fileURLToPath } from 'url'; import path from 'path';
const R = path.resolve(process.env.RAIZ || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')); process.chdir(R);
const { open } = await import(R + '/tests/shot.mjs'), { p, close } = await open('tests/stage.html', 320, 180); await p.waitForFunction('window.ready', null, { timeout: 25000 });
let bad = 0, N = 0; const pior = {};
for (const seed of (process.argv[2] || '7,21,33').split(',').map(Number)) {
  const r = await p.evaluate(async seed => {
    st.setQuality(.3); await go({ human: 0, seed, arena: 'gym' }); st.r.render = () => { }; const F = window.F, out = [], S = SIM.STR, fr = n => { for (let i = 0; i < n; i++) st.frame(1 / 60); }; fr(60);
    const zera = D => {
      F.res = null; F.brk = false; F.mode = 'stand'; F.pos = null; F.sub = F.tr = F.drop = null; F.downI = -1; F.rising = false; st.duo?.reset(); st.views.forEach(v => { v.rag = v.up = null; v.mode = ''; v.snap = null; v.show.stop?.(); }); st.ph = 'fight'; st.todo = []; st.rp = null; F.time = 1; st.pt = 0; st.first = true; F.ctl = [{ tick() { } }, { tick() { } }];
      for (const f of F.f) { f.act = f.q = null; f.stun = f.rock = 0; f.kdN = 0; f.push = null; f.x = f.vx = f.vz = 0; f.st = f.stM = 100; f.hp = { head: 100, body: 100, legL: 100, legR: 100 }; f.mx = { ...f.hp }; f.mv = { f: 0, s: 0 }; }
      const [a, b] = F.f; a.z = -D / 2; b.z = D / 2; a.yaw = 0; b.yaw = Math.PI; fr(40); a.hp.head = 1;
    };
    const w = st.r ? new st.views[0].rig.P[0].constructor() : 0, chao = g => { let m = 9; for (const b of g.b) for (const c of b.pts) m = Math.min(m, w.copy(c).applyQuaternion(b.q).y + b.x.y); return m; };
    const caso = (g, D, bote) => { // b bate em a
      zera(D); const [a, b] = F.f, p0 = F.R.p; F.R.p = () => true; F.strike(b, g); let t = 0, d = 0, my = 0, ar = 0, mx = 0, tr = 0, x0 = null;
      for (let i = 0; i < 260; i++) { t += 1 / 60; if (bote && !d && t > bote) { d = 1; F.takedown(a); } st.frame(1 / 60); const v = st.views[0]; if (F.res && v.rag) { const h = v.rig.P[0]; x0 ||= [h.x, h.z]; my = Math.max(my, h.y); ar = chao(v.rag) > .2 ? ar + 1 : 0; mx = Math.max(mx, ar); tr = Math.max(tr, Math.hypot(h.x - x0[0], h.z - x0[1])); } }
      F.R.p = p0; if (F.res) out.push({ n: `${g} ${bote ? 'bote ' + bote : 'em pé ' + D + ' m'}`, my, ar: mx / 60, tr, voa: my > 1.25 || mx > 15 || tr > 2.2 });
    };
    const ids = Object.keys(S).filter(k => S[k].tgt === 'head' && !/^[cg]/.test(k));
    for (const g of ids) for (const D of [1, 1.1, 1.2, 1.3, 1.4, 1.5]) { caso(g, D); await new Promise(r => setTimeout(r)); }
    for (const g of ['hkR', 'hkL', 'cross', 'upR', 'hookL']) for (const dl of [.05, .1, .15, .2, .25, .3]) { caso(g, 1.4, dl); await new Promise(r => setTimeout(r)); }
    return out;
  }, seed);
  const v = r.filter(x => x.voa); bad += v.length; N += r.length; console.log(`semente ${seed} · nocautes: ${r.length} · voaram: ${v.length}`);
  for (const x of r) { for (const k of ['my', 'ar', 'tr']) if (!(pior[k]?.[k] >= x[k])) pior[k] = x; if (x.voa || process.argv[3]) console.log(`  ${x.n}: quadril até ${x.my.toFixed(2)} m · ${x.ar.toFixed(2)} s no ar · viaja ${x.tr.toFixed(1)} m${x.voa ? '  <<< VOA' : ''}`); }
}
await close(); console.log(`total ${N} · voaram ${bad} · pior quadril ${pior.my.my.toFixed(2)} m (${pior.my.n}) · pior tempo no ar ${pior.ar.ar.toFixed(2)} s (${pior.ar.n}) · maior viagem ${pior.tr.tr.toFixed(1)} m (${pior.tr.n})`); console.log(bad ? 'FALHA' : 'certo'); process.exitCode = bad ? 1 : 0;
