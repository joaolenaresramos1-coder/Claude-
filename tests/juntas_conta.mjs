// Prova de conta do medidor de juntas, sem navegador: um boneco de mentira em pose canônica (corpo em T) recebe um giro errado de cada vez
// e o medidor tem de acusar a medida certa, igual nos dois lados. uso: node --import ./tools/pose/hook.mjs tests/juntas_conta.mjs
import * as THREE from 'three'; import { SI, SEG, PARENT } from '../js/gfx/pose.js'; import { medir, arcoOmbro, LIM } from './juntas.js';
const D = Math.PI / 180, Q = (x, y, z, a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z).normalize(), a * D), V = (x, y, z) => new THREE.Vector3(x, y, z);
// esqueleto de mentira: fix = identidade, ossos no rumo canônico
const OFF = SEG.map(s => { const d = s.endsWith('_l') ? 1 : -1; if (/clav/.test(s)) return V(d * .03, .15, 0); if (/upperarm/.test(s)) return V(d * .15, 0, 0); if (/lowerarm/.test(s)) return V(d * .28, 0, 0); if (/hand/.test(s)) return V(d * .26, 0, 0); if (/thigh/.test(s)) return V(d * .1, -.03, 0); if (/calf/.test(s)) return V(0, -.42, 0); if (/foot/.test(s)) return V(0, -.42, 0); return s === 'pelvis' ? V(0, .95, 0) : V(0, .13, 0); });
const CD = SEG.map(s => { const d = s.endsWith('_l') ? 1 : -1; if (/clav|arm|hand/.test(s)) return V(d, 0, 0); if (/thigh|calf/.test(s)) return V(0, -1, 0); if (/foot/.test(s)) return V(0, 0, 1); return V(0, 1, 0); });
function boneco(loc = {}) { const W = [], P = []; for (let i = 0; i < SEG.length; i++) { const p = PARENT[i], l = loc[SEG[i]] || new THREE.Quaternion(); W[i] = p < 0 ? l.clone() : W[p].clone().multiply(l); P[i] = p < 0 ? OFF[i].clone() : OFF[i].clone().applyQuaternion(W[p]).add(P[p]); } return { rig: { W, P, fix: SEG.map(() => new THREE.Quaternion()), off: OFF, restDir: CD } }; }
let erros = 0; const prova = (nome, loc, quer, nao = []) => { const R = medir(boneco(loc)), L = R.L.filter(c => c.m !== 'cot_reto' && c.m !== 'quad_alto'), /* avisos não contam */ tem = L.map(c => c.m + (c.s ? '_' + c.s : '')), ok = quer.every(q => tem.includes(q)) && nao.every(q => !tem.includes(q)) && (quer.length || !tem.length); if (!ok) erros++; console.log(`${ok ? 'OK  ' : 'ERRO'} ${nome.padEnd(46)} acusou: ${L.map(c => `${c.m}${c.s ? '_' + c.s : ''} +${c.e.toFixed(0)} (${c.v.toFixed(0)})`).join(', ') || 'nada'}`); };
// braço esquerdo solto para baixo: gira o braço em z -90; direito: +90. Guarda: braço para baixo e para a frente, cotovelo dobrado 110 graus
const baixo = s => Q(0, 0, 1, s === 'l' ? -90 : 90), dobra = (s, a) => Q(0, 1, 0, s === 'l' ? -a : a), torce = (s, a) => Q(1, 0, 0, s === 'l' ? a : -a);
prova('corpo em T (canônico)', {}, []);
for (const s of 'lr') {
  const U = 'upperarm_' + s, F = 'lowerarm_' + s, H = 'hand_' + s, T = 'thigh_' + s, C = 'calf_' + s, P = 'foot_' + s, g = s === 'l' ? 1 : -1;
  prova(`${s}: braço solto, cotovelo dobrado 90 para a frente`, { [U]: baixo(s), [F]: dobra(s, 90) }, []);
  prova(`${s}: guarda (braço à frente e abaixo, 110 de dobra)`, { [U]: baixo(s).multiply(Q(0, 1, 0, -g * 35)), [F]: dobra(s, 110) }, []);
  prova(`${s}: cotovelo dobrando 60 ao contrário`, { [U]: baixo(s), [F]: dobra(s, -60) }, ['cot_avesso_' + s]);
  prova(`${s}: cotovelo dobrando 40 para o lado`, { [U]: baixo(s), [F]: Q(0, 0, 1, 40) }, ['cot_lado_' + s]);
  prova(`${s}: cotovelo dobrado 170`, { [U]: baixo(s), [F]: dobra(s, 170) }, ['cot_dobra_' + s]);
  prova(`${s}: braço solto com o cotovelo virado para a frente`, { [U]: baixo(s).multiply(Q(1, 0, 0, 180)), [F]: dobra(s, 60) }, ['ombro_gira_' + s]);
  prova(`${s}: braço para a frente, antebraço dobrando para baixo`, { [U]: Q(0, 1, 0, -g * 90).multiply(Q(1, 0, 0, 120)), [F]: dobra(s, 80) }, ['ombro_gira_' + s]);
  prova(`${s}: braço para a frente, antebraço para cima (normal)`, { [U]: Q(0, 1, 0, -g * 90).multiply(Q(1, 0, 0, -90)), [F]: dobra(s, 80) }, [], ['ombro_gira_' + s]);
  prova(`${s}: braço reto para trás (90 graus)`, { [U]: Q(0, 1, 0, g * 90) }, ['ombro_tras_' + s]);
  prova(`${s}: braço atravessando o peito (80 graus)`, { [U]: Q(0, 1, 0, -g * 170) }, ['ombro_cruza_' + s]);
  prova(`${s}: mão girada 150 no antebraço`, { [U]: baixo(s), [F]: dobra(s, 90), [H]: torce(s, 150) }, ['ante_gira_' + s]);
  prova(`${s}: mão girada 60 (normal)`, { [U]: baixo(s), [F]: dobra(s, 90), [H]: torce(s, 60) }, []);
  prova(`${s}: antebraço torcido 70 no cotovelo`, { [U]: baixo(s), [F]: dobra(s, 90).multiply(torce(s, 70)) }, ['pele_cot_' + s]);
  prova(`${s}: punho dobrado 100 para as costas da mão`, { [U]: baixo(s), [F]: dobra(s, 90), [H]: Q(0, 0, 1, g * 100) }, ['punho_dobra_' + s]);
  prova(`${s}: punho desviado 60 para o polegar`, { [U]: baixo(s), [F]: dobra(s, 90), [H]: Q(0, 1, 0, -g * 60) }, ['punho_lado_' + s]);
  prova(`${s}: coxa a 90 e joelho a 90 (sentado, normal)`, { [T]: Q(1, 0, 0, -90), [C]: Q(1, 0, 0, 90) }, []);
  prova(`${s}: joelho dobrando 40 para a frente`, { [C]: Q(1, 0, 0, -40) }, ['joe_avesso_' + s]);
  prova(`${s}: joelho dobrando 30 para o lado`, { [C]: Q(0, 0, 1, 30) }, ['joe_lado_' + s]);
  prova(`${s}: canela torcida 60 com o joelho reto`, { [C]: Q(0, 1, 0, 60) }, ['joe_gira_' + s]);
  prova(`${s}: coxa girada 90 para fora`, { [T]: Q(0, 1, 0, g * 90) }, ['quad_gira_' + s]);
  prova(`${s}: coxa girada 80 para dentro`, { [T]: Q(0, 1, 0, -g * 80) }, ['quad_gira_' + s]);
  prova(`${s}: coxa 60 para trás`, { [T]: Q(1, 0, 0, 60) }, ['quad_ext_' + s]);
  prova(`${s}: perna aberta 165 de lado`, { [T]: Q(0, 0, 1, g * 165) }, ['quad_abre_' + s]);
  prova(`${s}: perna aberta 140 de lado (chute alto do jogo: passa, vira só aviso)`, { [T]: Q(0, 0, 1, g * 140) }, []);
  prova(`${s}: coxa 110 para trás e para fora (rumo 160)`, { [T]: Q(0, 1, 0, -g * 20).multiply(Q(1, 0, 0, 110)) }, ['quad_ext_' + s]);
  prova(`${s}: chute lateral, perna aberta 100 e joelho para cima (coxa girada 120 para fora, normal)`, { [T]: Q(0, 0, 1, g * 100).multiply(Q(0, 1, 0, g * 120)) }, []);
  prova(`${s}: perna aberta 100 e coxa girada 80 para dentro`, { [T]: Q(0, 0, 1, g * 100).multiply(Q(0, 1, 0, -g * 80)) }, ['quad_gira_' + s]);
  prova(`${s}: chute alto de lado (coxa a 80, normal)`, { [T]: Q(0, 0, 1, g * 80), [C]: Q(1, 0, 0, 40) }, []);
  prova(`${s}: perna cruzada 60 por dentro`, { [T]: Q(0, 0, 1, -g * 60) }, ['quad_fecha_' + s]);
  prova(`${s}: coxa no peito (150)`, { [T]: Q(1, 0, 0, -150), [C]: Q(1, 0, 0, 120) }, ['quad_flex_' + s]);
  prova(`${s}: pé virado 80 para fora`, { [P]: Q(0, 1, 0, g * 80) }, ['pe_vira_' + s]);
  prova(`${s}: pé puxado 60 para a canela`, { [P]: Q(1, 0, 0, -60) }, ['pe_sobe_' + s]);
  prova(`${s}: ombro encolhido 60`, { ['clavicle_' + s]: Q(0, 0, 1, g * 60) }, ['clav_sobe_' + s]);
}
const tres = (x, y, z, a) => { const q = Q(x, y, z, a / 3); return { spine_01: q, spine_02: q, spine_03: q }; }, dois = (x, y, z, a) => { const q = Q(x, y, z, a / 2); return { neck_01: q, head: q }; };
prova('tronco 60 para a frente (normal)', tres(1, 0, 0, 60), []);
prova('tronco 70 para trás', tres(1, 0, 0, -70), ['col_tras']);
prova('tronco torcido 90', tres(0, 1, 0, 90), ['col_gira']);
prova('tronco torcido 45 numa vértebra só', { spine_02: Q(0, 1, 0, 45) }, ['pele_tronco']);
prova('cabeça virada 120', dois(0, 1, 0, 120), ['pesc_gira']);
prova('cabeça virada 70 (normal)', dois(0, 1, 0, 70), []);
prova('pescoço 100 para trás', dois(1, 0, 0, -100), ['pesc_tras']);
prova('cabeça tombada 80 de lado', dois(0, 0, 1, 80), ['pesc_lado']);
// campo do arco do ombro: poses naturais conhecidas têm de ficar dentro (x para fora, y para cima, z para a frente)
const nat = [['solto, mão na barriga', [0, -1, 0], [-1, 0, .2]], ['um pouco para trás, mão nas costas', [0, -.97, -.26], [-.8, 0, -.6]], ['solto, antebraço para fora 70', [0, -1, 0], [.94, 0, .34]], ['em T, antebraço para cima', [1, 0, 0], [0, 1, 0]], ['em T, antebraço para baixo', [1, 0, 0], [0, -.98, .2]], ['em T, antebraço para a frente', [1, 0, 0], [0, 0, 1]],
  ['à frente, cotovelo para fora (gancho)', [0, 0, 1], [-1, 0, 0]], ['à frente, antebraço para cima', [0, 0, 1], [0, 1, 0]], ['guarda de boxe', [.35, -.75, .55], [-.3, .6, .75]], ['para cima, mão atrás da cabeça', [0, 1, 0], [0, 0, -1]], ['para cima, mão em cima da cabeça', [0, 1, 0], [-1, 0, 0]], ['mãos atrás da cabeça (aberto 120)', [.866, .5, 0], [-.31, .54, -.3]], ['mão no ombro contrário', [-.6, -.1, .8], [-.5, .5, -.7]], ['braço para trás, mão na frente do quadril', [0, -.7, -.7], [0, -.7, .7]], ['braços erguidos em V', [.5, .85, .1], [-.6, .3, -.3]], ['para cima, antebraço para a frente', [0, 1, 0], [0, 0, 1]], ['cotovelada de cima (braço erguido e aberto, antebraço para a frente e para baixo)', [.6, .7, -.3], [-.2, -.5, .85]]];
const ruim = [['solto, cotovelo para a frente', [0, -1, 0], [0, 0, -1]], ['em T, antebraço para trás', [1, 0, 0], [0, 0, -1]], ['à frente, antebraço para baixo e para fora', [0, 0, 1], [.5, -.87, 0]], ['para cima, antebraço para fora', [0, 1, 0], [1, 0, 0]]];
for (const [L, quer] of [[nat, 0], [ruim, 1]]) for (const [n, u0, p0] of L) { const u = V(...u0).normalize(), p = V(...p0); p.addScaledVector(u, -p.dot(u)).normalize(); const [c, h] = arcoOmbro(u), a = p.angleTo(c) / D, f = a > h; if (f !== !!quer) erros++; console.log(`${f === !!quer ? 'OK  ' : 'ERRO'} arco do ombro: ${n.padEnd(44)} ${a.toFixed(0)} de ${h.toFixed(0)} ${f ? 'FORA' : 'dentro'}`); }
// saltos: um cotovelo que pula 90 graus num quadro (ou em dois) tem de ser acusado; um soco rápido e contínuo, não
{ const { Juntas } = await import('./juntas.js'); const seq = (nome, poses, quer) => { const J = new Juntas(), v = boneco({}); poses.forEach((loc, n) => { const b = boneco(loc); v.rig.W = b.rig.W; v.rig.P = b.rig.P; J.frame(null, { ph: 'fight' }, [[v, 'L0']], 1 / 60, n + 1); }); const tem = Object.keys(J.top).filter(m => /^(salto|pulo|pele_vira)/.test(m)), ok = quer.length ? quer.every(q => tem.includes(q)) : !tem.length; if (!ok) erros++; console.log(`${ok ? 'OK  ' : 'ERRO'} ${nome.padEnd(58)} acusou: ${tem.map(m => `${m} ${J.top[m][0].v.toFixed(0)}`).join(', ') || 'nada'}`); };
  const cot = a => ({ upperarm_l: baixo('l'), lowerarm_l: dobra('l', a) }), rola = a => ({ upperarm_l: baixo('l').multiply(Q(1, 0, 0, a)), lowerarm_l: dobra('l', 90) });
  seq('cotovelo pula 90 graus num quadro', [40, 40, 40, 40, 130, 130, 130, 130].map(cot), ['salto_cot']);
  seq('cotovelo pula 90 graus em dois quadros', [40, 40, 40, 40, 85, 130, 130, 130, 130].map(cot), ['salto_cot']);
  seq('soco rápido e contínuo (30 graus por quadro)', [150, 150, 125, 95, 65, 35, 10, 10, 10, 35, 65, 95, 125, 150, 150].map(cot), []);
  seq('braço parado', [90, 90, 90, 90, 90, 90].map(cot), []);
  seq('cotovelo muda de lado num quadro (braço gira 120 no eixo)', [0, 0, 0, 0, 120, 120, 120, 120].map(rola), ['salto_ombro_gira']);
  seq('braço gira no eixo devagar (8 graus por quadro)', [0, 8, 16, 24, 32, 40, 48, 56, 64].map(rola), []); }
console.log(erros ? `\n${erros} ERRO(S)` : '\ntudo OK'); void LIM; process.exit(erros ? 1 : 0);
