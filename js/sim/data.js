// Golpes, posições de solo e finalizações. Tempos em segundos reais, alcances em metros (quadril a quadril).
// lado: 'L' = mão/perna da frente, 'R' = de trás. tipo decide como se esquiva.
const s = (n, side, limb, tgt, type, hit, end, range, dmg, st, clip, o = {}) => ({ n, side, limb, tgt, type, hit, end, range, dmg, st, clip, ...o });
export const STR = {
  jab: s('Jab', 'L', 'hand', 'head', 'str', .20, .46, 1.34, 2.3, 1.5, 'jab'),
  cross: s('Direto', 'R', 'hand', 'head', 'str', .27, .60, 1.34, 4.9, 2.6, 'cross2'),
  hookL: s('Gancho da frente', 'L', 'hand', 'head', 'hook', .29, .64, 1.10, 5.2, 2.9, 'hookL'),
  hookR: s('Overhand', 'R', 'hand', 'head', 'hook', .37, .80, 1.18, 6.9, 3.9, 'overhand'),
  upL: s('Uppercut da frente', 'L', 'hand', 'head', 'up', .30, .68, 1.02, 5.4, 3.0, 'hookL2'),
  upR: s('Uppercut de trás', 'R', 'hand', 'head', 'up', .33, .74, 1.04, 6.7, 3.5, 'upperR'),
  bJab: s('Jab no corpo', 'L', 'hand', 'body', 'str', .24, .54, 1.28, 2.6, 1.9, 'jab'),
  bCross: s('Direto no corpo', 'R', 'hand', 'body', 'str', .30, .68, 1.24, 4.6, 2.8, 'bodyR'),
  bHookL: s('Gancho no fígado', 'L', 'hand', 'body', 'hook', .32, .70, 1.05, 5.9, 3.2, 'upperL'),
  bHookR: s('Gancho no corpo', 'R', 'hand', 'body', 'hook', .34, .74, 1.05, 5.4, 3.2, 'bodyR'),
  lkL: s('Chute baixo da frente', 'L', 'foot', 'leg', 'kick', .34, .78, 1.42, 4.0, 2.6, 'roundL'),
  lkR: s('Chute baixo', 'R', 'foot', 'leg', 'kick', .38, .86, 1.45, 5.8, 3.5, 'roundR'),
  bkL: s('Chute no corpo da frente', 'L', 'foot', 'body', 'kick', .40, .92, 1.46, 5.8, 4.2, 'roundL'),
  bkR: s('Chute no corpo', 'R', 'foot', 'body', 'kick', .45, 1.0, 1.48, 7.6, 5.0, 'roundR'),
  hkL: s('Chute alto da frente', 'L', 'foot', 'head', 'hkick', .44, 1.02, 1.44, 9.5, 5.4, 'roundL'),
  hkR: s('Chute alto', 'R', 'foot', 'head', 'hkick', .50, 1.12, 1.46, 12.5, 6.2, 'roundR'),
  teep: s('Chute frontal', 'R', 'foot', 'body', 'push', .38, .88, 1.62, 4.6, 3.4, 'frontR', { push: 1 }),
  teepL: s('Chute frontal da frente', 'L', 'foot', 'body', 'push', .34, .80, 1.58, 3.8, 3.0, 'frontL', { push: .9 }),
  side: s('Chute lateral', 'R', 'foot', 'body', 'push', .42, .98, 1.66, 5.6, 4.0, 'sideR', { push: 1.2 }),
  elbow: s('Cotovelada', 'R', 'elbow', 'head', 'hook', .24, .62, .88, 6.2, 3.0, 'cross', { cut: 3 }),
  // clinch
  cKnee: s('Joelhada no corpo', 'R', 'knee', 'body', 'cl', .30, .72, 9, 5.6, 3.4, 'knee'), cKneeH: s('Joelhada na cabeça', 'R', 'knee', 'head', 'cl', .36, .86, 9, 9.0, 4.4, 'knee'),
  cElbow: s('Cotovelada no clinch', 'R', 'elbow', 'head', 'cl', .30, .70, 9, 4.6, 2.6, 'celbow', { cut: 3 }), cPunch: s('Soco curto', 'L', 'hand', 'body', 'cl', .28, .60, 9, 2.6, 1.7, 'cpunch'),
  // solo
  gPunch: s('Soco no solo', 'R', 'hand', 'head', 'gr', .24, .52, 9, 4.0, 2.4, 'gpunch'), gHook: s('Martelada', 'L', 'hand', 'head', 'gr', .30, .62, 9, 4.6, 2.8, 'gpunch'),
  gElbow: s('Cotovelada no solo', 'R', 'elbow', 'head', 'gr', .30, .70, 9, 5.6, 3.2, 'gelbow', { cut: 4 }), gBody: s('Soco no corpo (solo)', 'L', 'hand', 'body', 'gr', .24, .52, 9, 3.2, 2.1, 'gpunch'),
  gUp: s('Soco de baixo', 'R', 'hand', 'head', 'gr', .26, .58, 9, 1.8, 2.0, 'gup'),
};
for (const k in STR) STR[k].id = k;
/** golpes de quem está agarrado em pé, na ordem dos quatro botões de golpe: [quem manda, o outro]. Joelho na cabeça só com a nuca dele puxada */
export const CLST = { clinch: [['cPunch', 'cElbow', 'cKnee', 'cKnee']], thai: [['cPunch', 'cElbow', 'cKnee', 'cKneeH'], ['cPunch', 'cPunch', 'cPunch', 'cPunch']], cback: [['cPunch', 'cPunch', 'cKnee', 'cKnee'], ['cElbow', 'cElbow', 'cElbow', 'cElbow']] };
export const PUNCH = ['jab', 'cross', 'hookL', 'hookR', 'upL', 'upR', 'bJab', 'bCross', 'bHookL', 'bHookR'];
// posições: multiplicador de dano de quem está por cima / por baixo, e transições [direção, destino, troca?, nome, dificuldade]
export const POS = {
  clinch: { n: 'Clinch', tm: 1, bm: 1, top: [['W', 'thai', 0, 'Clinch de muay thai', 0], ['A', 'cback', 0, 'Pegar as costas', 12], ['D', 'trip', 0, 'Queda com rasteira', 4], ['S', 'stand', 0, 'Soltar', -30]], bot: null, subs: ['guil'] },
  thai: { n: 'Clinch de muay thai', tm: 1.6, bm: .5, top: [['W', 'clinch', 0, 'Voltar ao clinch', -20], ['A', 'cback', 0, 'Pegar as costas', 14], ['D', 'trip', 0, 'Arremesso', 6], ['S', 'stand', 0, 'Empurrar e soltar', -30]], bot: [['W', 'clinch', 0, 'Quebrar a pegada', -4], ['S', 'stand', 0, 'Escapar', 6]], subs: ['guil'] },
  cback: { n: 'Costas em pé', tm: 1.1, bm: .2, top: [['W', 'clinch', 0, 'Voltar de frente', -20], ['D', 'trip', 0, 'Queda pelas costas', -6], ['S', 'stand', 0, 'Soltar', -30]], bot: [['A', 'clinch', 0, 'Virar de frente', 0], ['S', 'stand', 0, 'Escapar', 6]], subs: [] },
  guard: { n: 'Guarda', tm: .75, bm: .5, top: [['W', 'half', 0, 'Passar p/ meia-guarda', 0], ['A', 'side', 0, 'Passar direto p/ lateral', 12], ['S', 'stand', 0, 'Levantar', -25]], bot: [['W', 'mount', 1, 'Raspar', 16], ['A', 'clinch', 0, 'Subir no clinch', 8], ['S', 'stand', 0, 'Levantar', 4]], subs: [], bsubs: ['arm', 'tri'] },
  half: { n: 'Meia-guarda', tm: .9, bm: .35, top: [['W', 'side', 0, 'Passar p/ lateral', 0], ['A', 'mount', 0, 'Montar direto', 12], ['S', 'stand', 0, 'Levantar', -25]], bot: [['W', 'guard', 1, 'Raspar', 12], ['A', 'guard', 0, 'Repor a guarda', 0], ['S', 'stand', 0, 'Levantar', 6]], subs: ['kim'], bsubs: ['kim'] },
  side: { n: 'Controle lateral', tm: 1, bm: .15, top: [['W', 'mount', 0, 'Montar', 2], ['A', 'back', 0, 'Pegar as costas', 12], ['S', 'stand', 0, 'Levantar', -25]], bot: [['W', 'guard', 0, 'Repor a guarda', 9], ['A', 'half', 0, 'Meia-guarda', 0], ['S', 'stand', 0, 'Levantar', 12]], subs: ['kim', 'hand'] },
  mount: { n: 'Montada', tm: 1.45, bm: .12, top: [['W', 'back', 0, 'Pegar as costas', 0], ['A', 'side', 0, 'Voltar p/ lateral', -20], ['S', 'stand', 0, 'Levantar', -25]], bot: [['W', 'guard', 1, 'Upa (raspar)', 16], ['A', 'half', 0, 'Meia-guarda', 6]], subs: ['arm', 'hand'] },
  back: { n: 'Costas', tm: 1.2, bm: .05, top: [['A', 'mount', 0, 'Montar', -6], ['S', 'stand', 0, 'Levantar', -25]], bot: [['A', 'guard', 0, 'Virar p/ guarda', 8], ['S', 'stand', 0, 'Levantar', 10]], subs: ['rnc'] },
};
export const STANDP = ['clinch', 'thai', 'cback'];
export const SUBS = { guil: { n: 'Guilhotina', p: .9 }, arm: { n: 'Chave de braço', p: 1 }, tri: { n: 'Triângulo', p: .95 }, kim: { n: 'Kimura', p: .85 }, hand: { n: 'Katagatame', p: .95 }, rnc: { n: 'Mata-leão', p: 1.35 } };
export const ATTR = { box: 'Técnica de boxe', pow: 'Força dos socos', kick: 'Técnica de chutes', kpow: 'Força dos chutes', spd: 'Velocidade', mov: 'Movimentação', def: 'Defesa e esquiva', chin: 'Queixo', bdy: 'Resistência no corpo', leg: 'Resistência nas pernas', car: 'Cardio', rec: 'Recuperação', str: 'Força física', wre: 'Quedas', tdd: 'Defesa de quedas', gtop: 'Controle por cima', gbot: 'Jogo por baixo', sub: 'Finalização', subd: 'Defesa de finalização', cli: 'Clinch', iq: 'QI de luta', hrt: 'Coração' };
export const GROUPS = { 'Em pé': ['box', 'pow', 'kick', 'kpow', 'spd', 'mov', 'def'], 'Agarrado': ['wre', 'tdd', 'gtop', 'gbot', 'sub', 'subd', 'cli', 'str'], 'Físico e mente': ['chin', 'bdy', 'leg', 'car', 'rec', 'iq', 'hrt'] };
export const PLAN0 = { aggr: .5, range: .5, td: .25, clinch: .15, sub: .4, gnp: .6, head: .6, body: .2, leg: .2, kick: .35, counter: .35, combo: .5, power: .45, pace: .5, cage: .2 };
/** planos prontos usados no córner e no modo treinador (alteram o comportamento da IA) */
export const ORDERS = {
  press: { n: 'Pressão total', d: 'Anda para a frente e solta volume. Cansa mais.', m: { aggr: .92, pace: .78, range: .25, combo: .75, counter: .2, cage: .6 } },
  out: { n: 'Lutar na distância', d: 'Jab, chutes e saída. Evita a trocação franca.', m: { aggr: .35, range: .95, pace: .5, kick: .55, combo: .3, counter: .5, td: .05, clinch: .02 } },
  counter: { n: 'Contra-atacar', d: 'Espera o golpe do rival, esquiva e responde.', m: { aggr: .15, counter: .95, range: .6, pace: .3, combo: .5 } },
  legs: { n: 'Acabar com a perna', d: 'Chute baixo sem parar até ele mancar.', m: { leg: .8, head: .15, body: .1, kick: .85, range: .7 } },
  body: { n: 'Castigar o corpo', d: 'Golpes no corpo para drenar o fôlego.', m: { body: .75, head: .2, leg: .08, range: .35 } },
  head: { n: 'Buscar o nocaute', d: 'Golpes pesados na cabeça. Mais risco.', m: { head: .92, body: .06, leg: .04, power: .95, aggr: .75, kick: .25 } },
  td: { n: 'Levar para o chão', d: 'Busca quedas o tempo todo.', m: { td: .9, clinch: .35, range: .3, aggr: .6 } },
  clinch: { n: 'Trabalhar no clinch', d: 'Encurta, prende na grade, joelho e cotovelo.', m: { clinch: .9, range: .1, cage: .9, td: .2, aggr: .65 } },
  safe: { n: 'Poupar o gás', d: 'Ritmo baixo, defesa alta. Para quem está vencendo.', m: { pace: .15, aggr: .2, range: .85, counter: .5, td: .1, combo: .2 } },
  gnp: { n: 'Bater no chão', d: 'Por cima, prioriza socos e cotoveladas.', m: { gnp: .95, sub: .08 } },
  subs: { n: 'Caçar finalização', d: 'Avança de posição e tenta pegar.', m: { sub: .95, gnp: .3 } },
};
