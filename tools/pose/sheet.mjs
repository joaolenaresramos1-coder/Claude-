// monta a folha com as poses gravadas em js/gfx/poses.js. uso: node --import ./tools/pose/hook.mjs tools/pose/sheet.mjs saida.json [nomes]
import fs from 'fs'; const { POSES } = await import('../../js/gfx/poses.js'); const [, , out, names] = process.argv, L = names ? names.split(',') : Object.keys(POSES);
fs.writeFileSync(out, JSON.stringify(L.map(n => { const [k, t] = n.split(':'), P = POSES[k]; return { n, q: 'ref', A: P[t ? 2 : 0], B: P[t ? 3 : 1] }; })));
