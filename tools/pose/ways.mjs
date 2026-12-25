// O que muda em cada caminho em relação ao rascunho: pontos do meio (G), número de poses (n), pesos (w) e contatos que valem num trecho (goals: {g, on:[de, até]}).
export const WAYS = {};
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
/** apoios da pose final */
export const REST = [['low', 'B.butt'], ['low', 'B.back'], ['low', 'B.hal', .6], ['low', 'B.har', .6], ['low', 'B.cal', .6], ['low', 'B.car', .4], ['low', 'B.hed', .5], ['flat', 'A.fl', .9], ['flat', 'A.fr', .9]].map(([t, p, w = 1]) => ({ t, p, w }));
/** golpe armado, no meio do caminho entre a base da posição e o instante do golpe: o que muda na pose da base (sp soma) */
const up = (s, d) => ({ sp: s, ...d }), COCK = { hr: up([-6, -16, 0], { ar: { u: [.80, -.05, -.30], p: [.25, .85, .45], fl: 120 } }), hl: up([-6, 18, 0], { al: { u: [.50, .62, .30], p: [-.2, .5, -.8], fl: 85 } }), er: up([-6, -16, 0], { ar: { u: [.80, .35, .25], p: [-.9, .1, .35], fl: 130 } }), bl: up([-4, 18, 0], { al: { u: [.70, -.45, -.30], p: [0, .2, 1], fl: 100 } }) };
const BACK = { hr: up([0, -10, 0], { ar: { u: [.78, .05, .40], p: [-.7, .3, .5], fl: 110 } }), hl: up([0, 10, 0], { al: { u: [.78, .05, .40], p: [-.7, .3, .5], fl: 110 } }), er: up([0, -10, 0], { ar: { u: [.70, .50, .30], p: [-.6, .4, .5], fl: 120 } }), bl: up([0, 10, 0], { al: { u: [.72, -.50, -.10], p: [-.3, 0, 1], fl: 105 } }) };
export const armed = name => { const m = name.match(/^(\w+)>(\w+)_(h[lr]|er|bl)$/); return m && (m[2] === 'back' ? BACK : COCK)[m[3]]; };
