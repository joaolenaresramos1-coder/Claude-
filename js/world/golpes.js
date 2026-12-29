// Golpes da carreira: com o que cada origem começa, o que cada técnica pede e quanto cada treino ensina.
// O domínio (0 a 100) mora na ficha do lutador, em f.dom = { técnica: valor }, e vai junto no salvamento do mundo.
// Lutador sem f.dom (elenco, academia, carreira antiga) sabe tudo afiado: nada aqui mexe nele.
import { TEC, MODS } from '../sim/data.js'; import { LIGAS } from './data.js';
/** quanto rende: a aula escolhida (um golpe), o treino da semana (todos os da modalidade que ele está aprendendo), cada acerto em luta ou sparring e o teto por luta */
export const AULA = 18, TREINO = 4, ACERTO = 3, TETO = 10;
/** aula deixada com o treinador (sem jogar) rende menos que a jogada: 18 x 0,7. A jogada vai de 0,85 a 1,45 (15 a 26 num fundamento).
 *  Meta: um fundamento novo fica afiado em 4 a 6 semanas. Por isso cada golpe só tem uma aula por semana (c.au) e repetir o treino da mesma modalidade na semana ensina metade, depois um quarto (c.tr) */
export const AUTO = .7;
/** fundamento rende inteiro; intermediário e avançado demoram mais */
const TM = [1, .6, .35], TL = [1, .8, .6];
const A = 80, set = (L, v) => Object.fromEntries(L.split(' ').map(k => [k, v]));
/** aula zero: todo mundo solta jab e direto, bloqueia, levanta e tenta escapar de finalização (os dois últimos crus).
 *  O resto do piso é o mínimo para ninguém ficar sem resposta: um-dois cru (sem ele todo golpe sai sozinho), defesa de queda crua, um soco por cima no chão e o soco curto de quem é agarrado. */
const ZERO = { jab: 70, cross: 70, guard: 70, onetwo: 45, getup: 50, subEsc: 50, sprawl: 45, gnp: 40, cPunch: 40 };
/** o que cada origem já traz (e os buracos de quem veio de um esporte só) */
const START = {
  box: { ...set('jab cross guard onetwo bJab hookL upper bodyp slip', A), sprawl: 40 }, // sem bloquear chute, defesa de queda crua
  mt: { ...set('lk teep check bk clinch cKnee cPunch', A), kneeB: 55, sprawl: 40, getup: 45 }, // base alta, chão verde; a joelhada em pé já vem do ginásio, ainda crua
  kbx: { ...set('lk teep check side hk', A), spinK: 55, guard: 55 }, // mãos baixas, sem gancho nem clinch; o chute giratório vem do tatame, ainda cru
  wre: { ...set('sprawl getup double trip cback pass gnp', A), subEsc: 40 }, // entrega o pescoço
  bjj: { ...set('regd deny subEsc rnc guil arm kim mount back upa', A), getup: 70, double: 45, sprawl: 40 }, // a queda é crua e o soco no chão é novidade
  sam: { ...set('trip throw hand arm hookR', A), clinch: 50, thai: 45, getup: 60, gnp: 60, sprawl: 60 }, // as pegadas eram no kimono: agarra cru
  rua: { hookL: 50, hookR: 50, guard: 50 }, // gancho e overhand crus, guarda aberta
  atl: { sprawl: 70, getup: 70 }, // só a aula zero (aprende mais rápido); o corpo de atleta já dá defesa de queda e levantar afiados
  cria: set('jab cross guard onetwo bJab lk teep check sprawl getup double regd deny subEsc rnc', 75), // fundamento das quatro modalidades
};
/** estilo do rival gerado -> origem parecida */
const SORG = { box: 'box', ko: 'rua', kbx: 'kbx', mt: 'mt', wre: 'wre', bjj: 'bjj', sam: 'sam', cnt: 'box', all: 'cria' };
/** o rival do amador que viu as lutas do jogador (Golpes.brechas). st: estilos que exploram a brecha; g: golpes que ele traz afiados; a: atributos que pesam mais na ficha dele (o nível da tela continua exato);
 *  lv: quanto o nível dele muda, porque o casamento de estilos já pesa; p: o plano, que o computador usa de verdade na luta; n: o que a tela conta; d: o que treinar até lá; l: o conselho no dia da luta, quando não dá mais para treinar */
export const BRECHA = {
  chao: { st: ['bjj', 'sam', 'wre', 'bjj'], g: ['double', 'pass'], a: { wre: 5, gtop: 4 }, lv: -1.5, p: { td: .52, range: .3 }, n: 'quer te levar para o chão', d: 'Treine defender queda e levantar do chão', l: 'Defenda a queda e, se cair, levante logo' },
  guarda: { st: ['cnt', 'box'], g: ['onetwo', 'slip'], a: { box: 4, def: 4 }, lv: -3, p: { td: .04, head: .75 }, n: 'vai girar e procurar a sua guarda aberta', d: 'Treine bloqueio e movimentação', l: 'Mãos altas e não fique parado na frente dele' },
  parado: { st: ['cnt', 'box'], g: ['onetwo', 'slip'], a: { box: 4, def: 4 }, lv: -3, p: { td: .04, head: .75 }, n: 'vai girar em volta de você', d: 'Treine movimentação', l: 'Ande junto e corte o caminho dele' },
  perna: { st: ['kbx', 'kbx', 'mt'], g: ['lk', 'bk', 'check', 'onetwo'], a: { kick: 5, kpow: 4 }, lv: 1, p: { kick: .55, leg: .5, range: .45, aggr: .66, pace: .66, td: .04, clinch: .3 }, n: 'vem para chutar a sua perna', d: 'Treine bloquear chute', l: 'Bloqueie embaixo e responda com soco' },
  pe: { st: ['cnt', 'box', 'kbx'], g: ['sprawl', 'getup', 'subEsc', 'deny'], a: { tdd: 8, subd: 6, mov: 4 }, p: { td: .03, clinch: .08, range: .72 }, n: 'vai fugir do agarrão e trocar em pé', d: 'Treine soco e chute', l: 'Encurte a distância e agarre assim que puder' },
  pescoco: { st: ['bjj'], g: ['guil', 'subEsc', 'regd'], a: { sub: 4, gbot: 5 }, lv: -2, p: { td: .55, sub: .8 }, n: 'quer te finalizar no chão', d: 'Treine escapar de finalização', l: 'No chão, esconda o pescoço e levante logo' },
};
/** treinador e camp que ensinam o avançado de cada modalidade */
const CMOD = { c1: 'box', c2: 'mt', c3: 'wre', c4: 'bjj' }, KMOD = { det: 'box', tai: 'mt', cau: 'wre', rio: 'bjj' };
const r1 = v => Math.round(v * 10) / 10;
export const Golpes = {
  /** ficha de golpes de quem começa a carreira */
  ini(org) { return { ...ZERO, ...(START[org] || {}) }; },
  /** origem que combina com um estilo (para quem não escolheu origem) */
  orgOf: st => SORG[st] || 'atl',
  /** rival das ligas de base: a base da origem dele, quase tudo ainda cru, e alguns golpes a mais conforme o nível.
   *  No amador vem am = { q: quanto o jogador já mostrou (0 a 1), est: a brecha que o rival estudou }: na estreia ele sabe um fundamento a mais, perto da subida sabe quatro e traz afiado o que explora a brecha (BRECHA).
   *  Daí para cima (regional, nacional, Noite do Contrato) ele afia mais o que traz e soma intermediários e, perto de 54, avançados: sempre com o golpe anterior já sabido */
  rival(style, R, lvl = 40, am = null) {
    const hi = am ? am.q * .4 : Math.max(0, Math.min(1, (lvl - 44) / 14)), d = this.ini(SORG[style] || 'atl'); for (const k in d) if (d[k] >= 70 && !['jab', 'cross', 'guard'].includes(k)) d[k] = Math.round(R.r(46 + hi * 22, 82 + hi * 14));
    if (am?.est) for (const k of BRECHA[am.est].g) d[k] = Math.max(d[k] || 0, Math.round(R.r(70, 84)));
    const tm = am ? (am.q >= .6 ? 1 : 0) : lvl > 53 ? 2 : lvl > 46 ? 1 : 0, F = () => Object.keys(TEC).filter(k => TEC[k].t <= tm && !(d[k] >= 40) && (!TEC[k].req || d[TEC[k].req] >= 40)); for (let n = am ? (lvl > 37 ? 1 : 0) + Math.round(am.q * 3) : lvl > 46 ? 2 + Math.round((lvl - 46) / 2.5) : lvl > 44 ? 2 : lvl > 37 ? 1 : 0; n > 0; n--) { const L = F(); if (!L.length) break; d[L[R.i(0, L.length - 1)]] = Math.round(R.r(42 + hi * 14, 62 + hi * 26)); } return d;
  },
  /** por onde quem viu as lutas dele tentaria vencer (lista de chaves de BRECHA, vazia se não há buraco). Quem vive de agarrar: 'pescoco' (derruba, mas não sabe escapar de finalização) ou 'pe' (não deixe agarrar). Os outros: 'guarda' (guarda aberta), 'parado' (a guarda já está afiada, mas o pé não anda nem a cabeça sai), 'chao' (não defende queda nem sabe voltar a ficar em pé), 'perna' (não bloqueia chute baixo; só conta quando não há já duas outras). Treinar o golpe que falta fecha a brecha */
  brechas(f) {
    const d = f.dom, A = f.attr, L = []; if (!d) return L; const v = k => d[k] ?? 0, S = K => K.split(' ').reduce((a, k) => a + Math.max(0, Math.min(70, v(k)) - 40), 0), m = Object.values(A).reduce((x, y) => x + y, 0) / Object.keys(A).length, ag = S('double trip cback throw rnc guil arm kim hand'), pe = S('onetwo hookL hookR upper bodyp lk teep bk hk side cKnee');
    if (ag > 45 && ag > pe * 1.3) { if (Math.max(v('double'), v('trip')) >= 70 && (v('subEsc') < 70 || A.subd < m - 4)) L.push('pescoco'); L.push('pe'); return L; }
    if (v('guard') < 70) L.push('guarda'); else if (A.def < m + 2 || A.mov < m - 4) L.push('parado'); if (v('sprawl') < 70 || (v('getup') < 70 && v('regd') < 40) || Math.min(A.gbot, A.subd) < m - 6) L.push('chao'); if (L.length < 2 && v('check') < 40) L.push('perna'); return L;
  },
  /** 0 = não sabe, 1 = cru, 2 = afiado */
  est: v => v >= 70 ? 2 : v >= 40 ? 1 : 0,
  /** tem quem ensine o avançado da modalidade: o treinador da área ou um camp em andamento */
  mestre: (c, m) => CMOD[c.co] === m || (!!c.camp && KMOD[c.camp.k] === m),
  /** por que ainda não dá para treinar a técnica (texto curto), ou null se está liberada */
  falta(f, c, k) { const T = TEC[k], d = f.dom; if (!d || !T) return null; if (T.req && !((d[T.req] ?? 0) >= 70)) return `Pede ${TEC[T.req].n} afiado`; if (T.t === 2 && !this.mestre(c, T.m)) return `Pede treinador ou camp de ${MODS[T.m].toLowerCase()}`; return null; },
  /** a liga em que ele está proíbe o golpe? (amador: cotovelada, joelhada na cabeça, giratório e voador). Dá para aprender antes, mas não sai na luta */
  veta: (c, k) => !!LIGAS[c?.lg ?? 4]?.ban?.includes(k),
  /** já teve aula deste golpe nesta semana? (uma por semana: o corpo precisa de tempo para fixar) */
  feita: (c, k) => !!c?.au?.includes(k),
  /** quanto o treino da modalidade m ainda ensina de golpe nesta semana: inteiro, metade, um quarto */
  repete: (c, m) => [1, .5][c?.tr?.[m] || 0] ?? .25,
  /** soma domínio e devolve o que mudou: { k, a (antes), b (depois) } */
  add(f, k, v) { const d = f.dom, a = d[k] ?? 0, b = Math.min(100, r1(a + v)); d[k] = b; return { k, a, b }; },
  /** aula: um golpe escolhido. perf = desempenho na aula jogada (1 = automática); mult = origem, treinador, cansaço */
  aula(f, c, k, perf = 1, mult = 1) { if (!f.dom || this.falta(f, c, k) || !((f.dom[k] ?? 0) < 100)) return []; return [this.add(f, k, this.rende(f, k, perf, mult))]; },
  /** quanto a aula do golpe k soma de verdade para este lutador: nota perf vezes mult (origem, cansaço). Golpe bem cru não vira afiado num dia só: a primeira aula para em 69. A tela promete com esta mesma conta */
  rende(f, k, perf = 1, mult = 1) { const v = f.dom?.[k] ?? 0, g = AULA * TM[TEC[k].t] * perf * mult; return Math.max(0, Math.min(100 - v, v < 55 ? Math.min(g, 69 - v) : g)); },
  /** quanto uma aula do golpe k rende com a nota perf (sem contar origem, treinador e cansaço) */
  ganho: (k, perf = 1) => AULA * TM[TEC[k].t] * perf,
  /** aula que o treinador sugere: primeiro o que já está em andamento (o mais adiantado), depois um golpe novo da área dele, do degrau mais baixo */
  sugere(f, c) { if (!f.dom) return null; const d = f.dom, L = Object.keys(TEC).filter(k => (d[k] ?? 0) < 70 && !this.falta(f, c, k) && !this.feita(c, k)), m = CMOD[c.co], sc = k => (this.veta(c, k) ? -500 : 0) /* golpe que a liga proíbe fica para o fim */ + (d[k] > 0 ? 100 + d[k] : 0) + (TEC[k].m === m ? 20 : 0) - TEC[k].t * 30; return L.length ? L.sort((a, b) => sc(b) - sc(a))[0] : null; },
  /** nota da aula jogada no ringue: feito = quanto dos passos foi cumprido (0 a 1; quem sai no meio ganha só a parte que fez), limpo = quanto das tentativas saiu do jeito certo (0 a 1) */
  nota: (feito, limpo) => Math.round(Math.max(0, Math.min(1, feito)) * (.85 + .6 * Math.max(0, Math.min(1, limpo * 1.2))) * 100) / 100,
  /** nota do treino da modalidade jogado no ringue: quem faz tudo rende 50% a mais que o automático; quem faz pouco rende menos */
  notaTreino: feito => Math.round((.7 + .8 * Math.max(0, Math.min(1, feito))) * 100) / 100,
  /** treino da semana: todos os golpes da modalidade que ele já começou a aprender e ainda não afiou */
  treino(f, c, m, mult = 1) { const out = []; if (!f.dom) return out; for (const k in TEC) { const T = TEC[k], v = f.dom[k] ?? 0; if (T.m !== m || !(v > 0) || v >= 70 || this.falta(f, c, k)) continue; out.push(this.add(f, k, TREINO * TM[T.t] * mult)); } return out; },
  /** luta e sparring: cada acerto de um golpe que ele já usa ensina um pouco (use = contagem que o motor devolve em F.f[i].use) */
  luta(f, use = {}, mult = 1) { const out = []; if (!f.dom) return out; for (const k in use) { const v = f.dom[k] ?? 0; if (!TEC[k] || v < 40 || v >= 100) continue; out.push(this.add(f, k, Math.min(TETO, ACERTO * use[k]) * TL[TEC[k].t] * mult)); } return out; },
  /** frase curta do que mudou: o que aprendeu (passou de 40), o que afiou (passou de 70) e o que só subiu */
  txt(L, n = 3) { if (!L?.length) return ''; const nv = L.filter(x => x.a < 40 && x.b >= 40), af = L.filter(x => x.a < 70 && x.b >= 70 && !nv.includes(x)), up = L.filter(x => !nv.includes(x) && x.b < 70 && Math.floor(x.b) > Math.floor(x.a)).sort((p, q) => (q.b - q.a) - (p.b - p.a)), fi = L.filter(x => x.a >= 70 && Math.floor(x.b) > Math.floor(x.a)).length /* o que já era afiado não entra na lista: só conta se não houver mais nada a dizer */, N = x => TEC[x.k].n.toLowerCase(), P = [];
    if (nv.length) P.push(`aprendeu ${nv.map(N).join(', ')}`); if (af.length) P.push(`afiou ${af.map(N).join(', ')}`); if (up.length) P.push(up.slice(0, n).map(x => `${N(x)} ${Math.floor(x.b)}`).join(', ') + (up.length > n ? ` e mais ${up.length - n}` : '')); return P.length ? `Golpes: ${P.join('; ')}.` : fi ? `Golpes: ${fi === 1 ? 'um golpe afiado ficou mais firme' : fi + ' golpes afiados ficaram mais firmes'}.` : ''; },
  /** árvore para a tela: por modalidade, três degraus, cada técnica com valor, estado e o que falta */
  arvore(f, c) { const out = {}; for (const m in MODS) out[m] = [[], [], []]; for (const k in TEC) { const T = TEC[k], v = f.dom ? f.dom[k] ?? 0 : 100; out[T.m][T.t].push({ k, n: T.n, d: T.d, v, e: this.est(v), falta: this.falta(f, c, k) }); } return out; },
  /** quantos golpes ele usa em luta (crus e afiados), quantos estão afiados e quantos ele sabe mas a liga dele proíbe (p, fora da conta) */
  conta(f, c) { let s = 0, a = 0, p = 0; for (const k in TEC) { const v = f.dom ? f.dom[k] ?? 0 : 100; if (v >= 40 && c && this.veta(c, k)) { p++; continue; } if (v >= 40) s++; if (v >= 70) a++; } return { s, a, p, n: Object.keys(TEC).length }; }
};
