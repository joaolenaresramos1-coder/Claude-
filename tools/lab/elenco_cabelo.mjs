// Elenco: prova de que mexer no sorteio do cabelo não mexe no resto da aparência (rosto, corpo, barba, tatuagem, roupa, entrada).
// uso: node tools/lab/elenco_cabelo.mjs grava ARQ.json [semente]        grava a aparência de todo o elenco de World.create(semente; padrão 2026)
//      node tools/lab/elenco_cabelo.mjs compara ANTES.json DEPOIS.json   lista os campos que mudaram, conta os cortes e sai com erro se mudou algo fora do cabelo
//      node tools/lab/elenco_cabelo.mjs conta [semente]                  só a contagem dos cortes de agora
// Para ter o "antes": rode "grava" com o js/world/look.js antigo (git stash não: copie o arquivo antigo com "git show REV:js/world/look.js > /tmp/x.js" e troque na mão, ou grave antes de mexer).
import fs from 'fs'; import { World, dress } from '../../js/world/world.js'; import { HAIRS } from '../../js/gfx/looks.js';
const [, , cmd, a, b] = process.argv, OK = new Set(['hair', 'fade', 'fadeS', 'razor', 'hairC', 'hairC2']);
const roster = seed => { const w = World.create(+seed || 2026), o = {}; for (const id in w.f) { const f = w.f[id]; dress(f); o[id] = { name: f.name, g: f.g, nat: f.nat, look: f.look, show: f.show }; } return o; };
const count = L => { const c = { m: {}, f: {} }; for (const id in L) { const q = L[id], k = q.look.hair; c[q.g === 'f' ? 'f' : 'm'][k] = (c[q.g === 'f' ? 'f' : 'm'][k] || 0) + 1; } return c; };
const show = (t, c) => { for (const g of ['m', 'f']) { const n = Object.values(c[g]).reduce((x, y) => x + y, 0); console.log(`${t} ${g === 'm' ? 'homens' : 'mulheres'} (${n}): ` + Object.entries(c[g]).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k}${HAIRS[k] ? '' : '(?)'} ${v}`).join(', ')); } };
const extra = L => { let fd = [0, 0, 0, 0], pele = 0, risco = 0, c2 = 0, n = 0; for (const id in L) { const l = L[id].look; n++; fd[l.fade | 0]++; if (l.fadeS) pele++; if (l.razor) risco++; if (l.hairC2) c2++; } return `degradê sem/baixo/médio/alto ${fd.join('/')}, na pele ${pele}, risco ${risco}, segunda cor ${c2}, de ${n}`; };
if (cmd === 'grava') { const L = roster(b); fs.writeFileSync(a, JSON.stringify(L)); console.log('gravado', a, Object.keys(L).length, 'lutadores'); show('cortes', count(L)); console.log(extra(L)); }
else if (cmd === 'conta') { const L = roster(a); show('cortes', count(L)); console.log(extra(L)); }
else if (cmd === 'compara') { const A = JSON.parse(fs.readFileSync(a, 'utf8')), B = JSON.parse(fs.readFileSync(b, 'utf8')), ch = {}, bad = []; let same = 0, n = 0;
  for (const id in A) { n++; const p = A[id], q = B[id]; if (!q) { bad.push(id + ' sumiu'); continue; } if (p.name !== q.name || p.g !== q.g || p.nat !== q.nat || JSON.stringify(p.show) !== JSON.stringify(q.show)) bad.push(id + ' ' + p.name + ': nome, sexo, país ou entrada'); const ks = new Set([...Object.keys(p.look), ...Object.keys(q.look)]); let any = 0; for (const k of ks) if (JSON.stringify(p.look[k]) !== JSON.stringify(q.look[k])) { any = 1; ch[k] = (ch[k] || 0) + 1; if (!OK.has(k)) bad.push(`${id} ${p.name}: ${k}`); } if (!any) same++; }
  for (const id in B) if (!A[id]) bad.push(id + ' novo');
  console.log(`${n} lutadores: ${same} iguais em tudo, ${n - same} com cabelo diferente`); console.log('campos que mudaram:', Object.entries(ch).map(([k, v]) => `${k} ${v}`).join(', ') || 'nenhum'); show('antes ', count(A)); show('depois', count(B)); console.log('antes : ' + extra(A)); console.log('depois: ' + extra(B));
  console.log(bad.length ? 'MUDOU FORA DO CABELO:\n' + bad.slice(0, 30).join('\n') : 'só cabelo, degradê, risco e cor do cabelo mudaram'); process.exit(bad.length ? 1 : 0); }
else { console.log('uso: node tools/lab/elenco_cabelo.mjs grava ARQ.json [semente] | compara ANTES.json DEPOIS.json | conta [semente]'); process.exit(1); }
