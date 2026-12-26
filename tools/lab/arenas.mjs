// fotos e conta de desenho das arenas, sempre dos mesmos ângulos, com os dois lutadores dentro da grade.
// uso: node tools/lab/arenas.mjs pasta prefixo [arenas=gym,hall,praia,rio,vegas,tokyo] [q=1] [vistas=alto,plateia,fp,tv,palco,entrada] [opções JSON]
// q: 1 = Alta, 0.6 = Média, 0.3 = Leve. Sai pasta/prefixo_ARENA.jpg (uma folha por arena, 3 colunas) e uma linha por arena: desenhos e triângulos de cada vista, ms por quadro na TV
// opções: {"w":640,"h":360,"kind":"main"|"prelim"|"title" (lotação), "round":2, "ms":0 (não mede tempo)}
import fs from 'fs'; import { open } from '../../tests/shot.mjs'; const [, , dir = 'tools/lab/saida', pre = 'arena', ids = 'gym,hall,praia,rio,vegas,tokyo', q = '1', views = 'alto,plateia,fp,tv,palco,entrada', js = '{}'] = process.argv, O = JSON.parse(js), W = O.w || 640, H = O.h || 360;
const { p, close } = await open('tests/stage.html', W, H); await p.waitForFunction('window.ready', null, { timeout: 40000 }); fs.mkdirSync(dir, { recursive: true });
for (const id of ids.split(',')) {
  const r = await p.evaluate(async ([id, q, views, O, W, H]) => {
    const T = THREE; st.setQuality(q); st.r.setPixelRatio(1); st.r.setSize(W, H, false); await go({ human: 0, seed: 3, arena: id, fo: O.fo }); const F = window.F, A = st.arena, D = A.A, small = D.small, rend = { call: (r, s, c) => { window.draw = true; r.render(s, c); } }, cam = new T.PerspectiveCamera(50, W / H, .05, 400);
    if (O.kind && A.setKind) A.setKind(O.kind); F.ctl = [null, null]; const step = n => { window.draw = false; for (let i = 0; i < n; i++) st.frame(1 / 60); }; step(40);
    const V = views.split(','), C = Math.min(3, V.length), cv = document.createElement('canvas'); cv.width = W * C; cv.height = H * Math.ceil(V.length / C); const x = cv.getContext('2d'), info = []; let ms = 0;
    const own = (P, t, fov) => { cam.position.copy(P); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(t); st.views[0].b.hideHead(false); for (let i = 0; i < 3; i++) A.update(1 / 60, st.t, P); rend.call(st.r, st.scene, cam); };
    V.forEach((v, i) => {
      if (v === 'fp' || v === 'tv') { st.camMode = v; st.first = true; step(20); window.draw = true; st.cam.aspect = W / H; st.cam.updateProjectionMatrix(); st.frame(1 / 60); if (v === 'tv' && O.ms !== 0) { const t0 = performance.now(); for (let k = 0; k < 12; k++) st.frame(1 / 60); st.r.getContext().finish(); ms = (performance.now() - t0) / 12; } }
      else if (v === 'alto') own(A.at(small ? -10.5 : -18, small ? 6 : 12, small ? 5.6 : 9.5), A.at(3, 0, .3), 52);
      else if (v === 'plateia') own(A.at(small ? -11.6 : -13, small ? 1 : 1.2, -1.1 + (small ? 2.3 : 3)), new T.Vector3(0, .9, 0), 50); /* do meio da plateia de trás, por cima das cabeças */
      else if (v === 'palco') own(A.at(-1.2, 0, 1.72), A.at(D.stage, 0, 2.4), 62);
      else if (v === 'fundo') own(A.at(-3, 0, 1.72), A.at(-30, 6, 7), 62); /* de costas para o palco: a arquibancada do fundo */
      else if (v === 'entrada') { const h = A.house, b = A.beamK; A.house = 0; A.beamK = 1; A.mood?.('entr'); for (let k = 0; k < 90; k++) A.update(1 / 30, st.t + k / 30, cam.position); own(A.at(small ? -10.5 : -18, small ? 6 : 12, small ? 5.6 : 9.5), A.at(3, 0, .3), 52); A.house = h; A.beamK = b; A.mood?.('luta'); for (let k = 0; k < 90; k++) A.update(1 / 30, st.t, cam.position); }
      const n = st.r.info.render; info.push(`${v} ${n.calls}d ${Math.round(n.triangles / 1000)}k`); x.drawImage(st.c, i % C * W, Math.floor(i / C) * H, W, H); x.fillStyle = '#000a'; x.fillRect(i % C * W, Math.floor(i / C) * H, 250, 16); x.fillStyle = '#ff0'; x.font = '11px sans-serif'; x.fillText(`${D.n} · ${v} · ${n.calls} desenhos ${Math.round(n.triangles / 1000)} mil tri`, i % C * W + 4, Math.floor(i / C) * H + 12);
    }); return { img: cv.toDataURL('image/jpeg', .88), info: info.join(' | ') + (ms ? ` | TV ${ms.toFixed(1)} ms/quadro` : ''), gente: A.people?.count + (A.busts ? '+' + A.busts.count : '') };
  }, [id, +q, views, O, W, H].map(v => v)).catch(e => ({ err: String(e).slice(0, 500) }));
  if (r.err) { console.log(id, 'ERRO', r.err); continue; } fs.writeFileSync(`${dir}/${pre}_${id}.jpg`, Buffer.from(r.img.split(',')[1], 'base64')); console.log(`${id} q${q}: ${r.info} | gente ${r.gente}`);
}
await close();
