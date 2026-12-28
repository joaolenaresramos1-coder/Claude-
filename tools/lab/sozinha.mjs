// sozinha.mjs "pos|top|troca[*] ..." [par json] [vezes=3] : custo de cada troca medida SOZINHA (um navegador só para ela), várias vezes; vale o pior.
// A tabela do costs.mjs roda as trocas em fila e o que sobra de uma muda a seguinte (o mesmo caso dá 2 ou 8): para dizer que uma troca melhorou, use esta medida,
// e só conte diferença acima de 2 pontos que também apareça no filme. Imprime: pior custo (segundo, ponto do caminho, fase), as outras rodadas e quanto tempo depois de o jogo trocar de posição a animação chega (atraso).
// Roda da pasta em que você está: para medir outra cópia do jogo, `cd` nela e chame este arquivo pelo caminho inteiro. Quedas e finalizações não têm atraso (sai ?). PRE='st.duo.vs=0' passa adiante para o trq.mjs (liga e desliga coisas). JUNTO=3 rodadas ao mesmo tempo.
import { execFile } from 'child_process';
const [,, specs, pair = '', times = 3] = process.argv, J = +(process.env.JUNTO || 3);
const one = spec => new Promise(ok => execFile('node', [new URL('./trq.mjs', import.meta.url).pathname, spec, pair, '1'], { maxBuffer: 1e8, env: { ...process.env, T: process.env.T || '2.6' } }, (e, out) => {
  let m = 0, at = '', end = 0, go = 0; for (const l of String(out).split('\n')) { const q = l.match(/^([\d.]+) p(-?[\d.]+) (\S+)\s+c\s+([\d.]+)/); if (!q) continue; const t = +q[1], c = +q[4]; if (q[3] === 'go' || q[3] === 'try') go = 1; if (go && q[3] === '-' && !end) end = t; if (c > m) { m = c; at = `t${q[1]} p${q[2]} ${q[3]}`; } }
  ok({ m, at, end, bad: !at }); }));
const jobs = []; for (const s of specs.split(' ')) for (let i = 0; i < +times; i++) jobs.push(s); const R = {}; let k = 0;
await Promise.all(Array.from({ length: J }, async () => { while (k < jobs.length) { const s = jobs[k++], r = await one(s); (R[s] ||= []).push(r); } }));
for (const s of specs.split(' ')) { const L = R[s].sort((a, b) => b.m - a.m), w = L[0]; console.log(`${s.padEnd(26)} pior ${w.m.toFixed(1).padStart(5)} (${w.at})  rodadas ${L.map(r => r.bad ? 'falhou' : r.m.toFixed(1)).join(' ')}  atraso ${L.map(r => r.end ? (r.end - 1).toFixed(2) : '?').join(' ')} s`); }
