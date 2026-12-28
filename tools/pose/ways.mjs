// O que muda em cada caminho em relação ao rascunho: pontos do meio (G), número de poses (n), pesos (w) e contatos que valem num trecho (goals: {g, on:[de, até]}).
export const WAYS = {};
// levantar do chão: quem estava embaixo senta, apoia a mão direita atrás, planta o pé esquerdo, passa a perna direita por baixo do corpo e sobe.
// z: onde está o quadril; y: para onde olha (180: de frente para quem está em -z)
const HU = { u: [.26, -.62, .74], p: [-.25, .45, .85], fl: 112 }, up3 = (z0, z1, z2, y = 180, x = 0) => ({
  .33: { hip: [x, .135, z0], pel: [-30, y, 0], sp: [26, 0, 0], nk: [12, 0, 0], al: HU, ar: { u: [.42, -.72, -.55], p: [-.8, .1, -.5], fl: 14 }, ll: { u: [.16, .42, .89], fl: 118 }, lr: { u: [.40, .22, .89], fl: 126 } },
  .54: { hip: [x + .02, .35, z1], pel: [-10, y, 0], sp: [22, -8, -6], nk: [8, 0, 0], al: HU, ar: { u: [.44, -.80, -.42], p: [-.8, .1, -.5], fl: 8 }, ll: { u: [.14, .02, 1], fl: 92 }, lr: { u: [.26, -.62, .72], fl: 128 } },
  .74: { hip: [x, .60, z2], pel: [26, y, 0], sp: [18, 0, 0], nk: [-12, 0, 0], al: HU, ar: HU, ll: { u: [.16, -.35, .92], fl: 82 }, lr: { u: [.18, -.93, .30], fl: 84 } } });
const RISE = (w, wt = 1) => [{ g: { t: 'low', p: w + '.butt', w: 1.2 }, on: [0, .33] }, { g: { t: 'low', p: w + '.har', w: 1.6 * wt }, on: [.30, .58] }, { g: { t: 'flat', p: w + '.fl', w: 1.4 }, on: [.34, .74] }, { g: { t: 'flat', p: w + '.fr', w: 1.3 }, on: [.70, .82] }];
for (const [n, z] of [['guard', [.12, .30, .52]], ['half', [.14, .32, .54]], ['side', [.14, .32, .54]], ['mount', [.14, .32, .54]]]) WAYS[n + '>out'] = { put: { B: up3(...z) }, goals: RISE('B'), sup: { A: [0, 1, .7], B: [0, 1, 1] }, bal: { A: [.3, 1, .6], B: [.30, 1, 1] } };
// das costas: quem está atrás faz a mesma levantada; o outro vira de joelhos para ele e sobe
const KN = (h, z, y, o) => ({ hip: [0, h, z], pel: [16, y, 0], sp: [16, 0, 0], nk: [0, 0, 0], al: HU, ar: HU, ...o });
WAYS['back>out'] = { put: { A: up3(.46, .52, .62), B: { .33: KN(.36, -.20, 110, { ll: { u: [.25, -.55, .80], fl: 125 }, lr: { u: [.25, -.70, .66], fl: 125 } }), .54: KN(.50, -.36, 40, { ll: { u: [.18, -.30, .93], fl: 88 }, lr: { u: [.18, -.97, -.10], fl: 98 } }), .74: KN(.62, -.54, 12, { ll: { u: [.16, -.35, .92], fl: 82 }, lr: { u: [.18, -.93, .30], fl: 84 } }) } }, goals: [...RISE('A'), { g: { t: 'low', p: 'B.kr', w: 1.2 }, on: [.30, .60] }, { g: { t: 'flat', p: 'B.fl', w: 1.3 }, on: [.50, .80] }, { g: { t: 'flat', p: 'B.fr', w: 1.2 }, on: [.74, .84] }], sup: { A: [0, 1, 1], B: [0, 1, 1] }, bal: { A: [.30, 1, 1], B: [.30, 1, 1] } };
WAYS['guard>clinch'] = { goals: [{ g: { t: 'low', p: 'B.butt', w: 1.2 }, on: [0, .30] }, { g: { t: 'flat', p: 'B.fl', w: 1.3 }, on: [.42, 1] }, { g: { t: 'flat', p: 'B.fr', w: 1.2 }, on: [.56, 1] }], sup: { A: [0, 1, 1], B: [0, 1, 1] }, bal: { A: [.2, .9, .5] } };
// fim de luta no chão ("posição>fim"): quem venceu por cima se levanta para um lado livre e o outro fica deitado onde está. Mesma descrição do grips.js
const arm = (u, fl) => ({ u, p: [-.3, .4, .85], fl }), leg = (u, fl) => ({ u, p: [0, -.3, -1], fl }), both = o => ({ al: o, ar: o });
const STAND = (x, z, y) => ({ hip: [x, .925, z], pel: [5, y, 0], sp: [10, 0, 0], nk: [4, 0, 0], ...both(arm([.24, -.86, .45], 55)), ll: leg([.15, -.97, .18], 16), lr: leg([.17, -.98, -.06], 14) });
const LOW = (x, z, y, h = .52) => ({ hip: [x, h, z], pel: [18, y, 0], sp: [18, 0, 0], nk: [-6, 0, 0], ...both(arm([.30, -.70, .65], 50)), ll: leg([.25, -.35, .90], 95), lr: leg([.16, -.98, .05], 95) });
const LIE = (x, z, w = 0) => ({ hip: [x, .135, z], pel: [-87, 180 + w, 0], sp: [6, 0, 0], nk: [6, -16, 0], al: arm([.30, -.92, .10], 34), ar: arm([.86, -.48, .10], 42), /* o braço do lado por onde o outro sai fica junto do corpo */ ll: leg([.17, -.98, .05], 12), lr: leg([.20, -.96, .14], 26) });
export const ENDS = {
  'guard>fim': { E: [STAND(0, -1.30, 0), LIE(0, 0)], G: [{ u: .30, A: LOW(0, -.74, 0), B: LIE(0, 0) }, { u: .62, A: LOW(0, -1.05, 0, .72), B: LIE(0, 0) }] },
  'half>fim': { E: [STAND(.84, -.45, -50), LIE(0, 0)], G: [{ u: .40, A: LOW(.46, -.44, -28), B: LIE(0, 0) }] },
  'side>fim': { E: [STAND(1.0, .26, -92), LIE(0, 0)], G: [{ u: .42, A: LOW(.82, .26, -92), B: LIE(0, 0) }] },
  'mount>fim': { E: [STAND(.84, .12, -45), LIE(0, 0)], G: [{ u: .42, A: LOW(.42, .14, -20, .56), B: LIE(0, 0) }] },
  'back>fim': { E: [STAND(.80, .62, 235), LIE(-.10, -.04)], G: [{ u: .42, A: LOW(.46, .52, 205, .46), B: { ...LIE(-.04, 0), pel: [-66, 180, 0] } }] },
};
WAYS['back>fim'] = { goals: [{ g: { t: 'low', p: 'A.butt', w: 1.1 }, on: [0, .22] }, { g: { t: 'low', p: 'A.har', w: 1.4 }, on: [.18, .46] }, { g: { t: 'flat', p: 'A.fl', w: 1.2 }, on: [.44, .72] }, { g: { t: 'flat', p: 'A.fr', w: 1.2 }, on: [.62, .84] }], sup: { A: [0, 1, 1], B: [0, 1, 1] }, bal: { A: [.25, 1, 1] } };
/** apoios da pose final */
export const REST = [['low', 'B.butt'], ['low', 'B.back'], ['low', 'B.hal', .6], ['low', 'B.har', .6], ['low', 'B.cal', .6], ['low', 'B.car', .4], ['low', 'B.hed', .5], ['flat', 'A.fl', .9], ['flat', 'A.fr', .9]].map(([t, p, w = 1]) => ({ t, p, w }));
/** golpe armado, no meio do caminho entre a base da posição e o instante do golpe: o que muda na pose da base (sp soma) */
const up = (s, d) => ({ sp: s, ...d }), COCK = { hr: up([-6, -16, 0], { ar: { u: [.80, -.05, -.30], p: [.25, .85, .45], fl: 120 } }), hl: up([-6, 18, 0], { al: { u: [.50, .62, .30], p: [-.2, .5, -.8], fl: 85 } }), er: up([-6, -16, 0], { ar: { u: [.80, .35, .25], p: [-.9, .1, .35], fl: 130 } }), bl: up([-4, 18, 0], { al: { u: [.70, -.45, -.30], p: [0, .2, 1], fl: 100 } }) };
const BACK = { hr: up([0, -10, 0], { ar: { u: [.78, .05, .40], p: [-.7, .3, .5], fl: 110 } }), hl: up([0, 10, 0], { al: { u: [.78, .05, .40], p: [-.7, .3, .5], fl: 110 } }), er: up([0, -10, 0], { ar: { u: [.70, .50, .30], p: [-.6, .4, .5], fl: 120 } }), bl: up([0, 10, 0], { al: { u: [.72, -.50, -.10], p: [-.3, 0, 1], fl: 105 } }) };
const CLIN = { er: up([-6, -12, 6], { ar: { u: [.90, .22, -.32], p: [-.45, .70, .55], fl: 125 } }), bl: up([0, 12, 0], { al: { u: [.76, -.60, -.28], p: [-.2, .2, 1], fl: 95 } }), kb: up([4, -4, 0], { lr: { u: [.10, -.90, -.30], p: [0, -.3, -1], fl: 70 } }) };
const THAI = { er: up([0, -14, 0], { ar: { u: [.88, .30, -.25], p: [-.45, .75, .45], fl: 125 } }), kr: up([4, 0, 0], { lr: { u: [.10, -.86, -.50], p: [0, -.4, -1], fl: 60 } }), kb: up([4, -4, 0], { lr: { u: [.10, -.88, -.36], p: [0, -.3, -1], fl: 70 } }),
  bl: up([0, 8, 0], { al: { u: [.35, -.90, -.10], p: [-.1, .4, .9], fl: 110 } }), lb: up([0, 10, 0], { of: 1, al: { u: [.35, -.85, .05], p: [-.1, .5, .9], fl: 110 } }) /* of: 1 = quem bate é o B */ }, CB = {
  el: up([0, -14, 0], { of: 1, al: { u: [.62, -.45, .60], p: [-.8, .3, .4], fl: 115 } }), bl: up([0, 12, 0], { al: { u: [.85, -.35, -.40], p: [-.1, .1, 1], fl: 100 } }), kb: up([2, 0, 0], { lr: { u: [.14, -.98, -.12], p: [0, -.3, -1], fl: 62 } }) };
/** soco de quem está por baixo no chão (quem arma é o B): o punho recua para perto do próprio ombro, cotovelo junto da lona */
const LOWB = { side: { ul: up([0, 6, 0], { of: 1, al: { u: [.90, -.40, .10], p: [-.2, .3, .9], fl: 115 } }) }, half: { ul: up([0, 6, 0], { of: 1, al: { u: [.80, .10, .55], p: [-.3, .2, .9], fl: 100 } }) }, mount: { ul: up([4, 8, 0], { of: 1, al: { u: [.80, -.50, .25], p: [-.3, .5, .8], fl: 130 } }) }, back: { ur: up([0, -8, 0], { of: 1, ar: { u: [.40, -.60, .70], p: [-.5, .7, .3], fl: 135 } }) } };
export const armed = name => { const m = name.match(/^(\w+)>(\w+)_(h[lr]|er|bl|k[rb]|lb|el|u[lr])$/); return m && (LOWB[m[2]]?.[m[3]] || ({ back: BACK, clinch: CLIN, thai: THAI, cback: CB }[m[2]] || COCK)[m[3]]); };
