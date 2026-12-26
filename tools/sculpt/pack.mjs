// junta as peças esculpidas em assets/human.b64.json + human.json. uso: node pack.mjs pasta (arquivo posterior na ordem do nome substitui a peça repetida)
import fs from 'fs'; import path from 'path';
const d = process.argv[2], out = path.resolve(import.meta.dirname, '../../assets'), src = {}, ix = {}, b = [], parts = {}, SZ = { i2: 2, u2: 2, u1: 1, i1: 1, f4: 4 }; let n = 0, bones = null;
for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json')).sort()) { const j = JSON.parse(fs.readFileSync(d + '/' + f)), u = fs.readFileSync(d + '/' + f.replace('.json', '.bin')); for (const k in j.ix) src[k] = [j.ix[k], u]; bones = j.bones || bones; Object.assign(parts, j.parts || {}); }
for (const k in src) { while (n % 4) { b.push(Buffer.alloc(1)); n++; } const [e, u] = src[k], len = e[2] * SZ[e[0]]; ix[k] = [e[0], n, ...e.slice(2)]; b.push(u.subarray(e[1], e[1] + len)); n += len; }
fs.writeFileSync(out + '/human.b64.json', JSON.stringify(Buffer.concat(b).toString('base64'))); fs.writeFileSync(out + '/human.json', JSON.stringify({ bones, parts, ix })); console.log('human.b64.json', (n / 1024).toFixed(0) + ' KB', Object.keys(ix).length, 'listas', Object.keys(parts).length, 'peças');
