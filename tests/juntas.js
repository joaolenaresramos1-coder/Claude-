// Medidor de juntas: roda junto com a luta (tests/film.mjs, opção "juntas") e conta o que um corpo de verdade não faz:
// junta além do limite, cotovelo ou joelho dobrando fora do eixo, membro que gira de repente, mão dentro do próprio corpo e pele torcida.
// Tudo é medido no esqueleto já resolvido (Rig.W e Rig.P), nos dois lutadores e nos dois lados, a cada quadro.
// Ângulos em graus. Pose canônica (W * fix^-1): identidade = corpo em T, braço em x, palma para baixo, cotovelo para trás, joelho e pé para a frente.
import * as THREE from 'three';
import { SI, SEG, PARENT } from '../js/gfx/pose.js';
import { closest } from '../js/gfx/proxy.js';
import { STANDP } from '../js/sim/data.js';

const R2D = 180 / Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion();
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), NY = V(0, -1, 0);
const cl = (x, a = -1, b = 1) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const asin = x => Math.asin(cl(x)) * R2D, atan2 = (a, b) => Math.atan2(a, b) * R2D, abs = Math.abs;
const volta = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };

// ---------- TABELA DE LIMITES (fácil de ajustar). Cada valor já tem uma folga; entre parênteses, o que gente de verdade alcança ----------
export const LIM = {
  // OMBRO: rumo do braço no referencial do peito (x para fora, y para cima, z para a frente)
  ombro_tras: [72, 62],        // graus atrás da linha dos ombros, com a escápula junto: braço baixo, braço erguido (60 e 45)
  ombro_cruza: [48, 22],       // graus além do meio do corpo: pela frente do peito, de lado ou por trás (40 e 12)
  // torção do úmero: [rumo do braço], [para onde o antebraço dobra no meio do arco possível], meia-largura do arco (uns 95 de gente + 10 de folga)
  ombro_gira: [
    [[0, -1, 0], [-.2, 0, .98], 112],         // braço solto para baixo: dobra para a frente; nunca para trás
    [[1, 0, 0], [0, .17, .98], 108],          // braço aberto de lado: dobra para a frente, para cima ou para baixo; nunca para trás
    [[0, 0, 1], [-.6, .8, 0], 112],           // braço para a frente: dobra para cima ou para dentro; nunca para baixo e para fora
    [[0, 1, 0], [-1, 0, 0], 125],             // braço para cima: dobra para a frente, por cima da cabeça ou para trás; nunca para fora
    [[0, -.7, -.7], [-.2, -.69, .69], 118],   // braço para trás e para baixo: dobra para a frente (remada) ou para dentro; mão nas costas fica no limite
    [[.7, 0, -.7], [.69, 0, .72], 115],       // cotovelo aberto e puxado para trás (armar o soco): dobra para a frente, para cima ou para baixo
    [[-.7, 0, .7], [-.6, .6, -.5], 112],      // braço cruzando o peito: dobra para cima ou para o próprio corpo
    [[.7, .7, 0], [-.68, .68, .26], 112],     // braço aberto e erguido: dobra para a cabeça ou para a frente
  ],
  clav_sobe: [-16, 44],        // clavícula: caída / encolhida (10 e 35)
  clav_frente: [-28, 38],      // clavícula: para trás / para a frente (20 e 30)
  // COTOVELO (dobradiça)
  cot_dobra: [-6, 156],        // menos que isso dobra ao contrário; mais que isso o antebraço entra no braço (0 a 150)
  cot_lado: 14,                // antebraço fora do plano da dobradiça (0)
  cot_reto: 8,                 // aviso: braço travado reto (o guia pede 20 a 30 graus de dobra)
  // ANTEBRAÇO E PUNHO
  ante_gira: 105,              // giro da mão em relação ao eixo do cotovelo, para cada lado (90)
  punho_dobra: [-90, 85],      // para a palma / para as costas da mão (80 e 70)
  punho_lado: [-48, 34],       // para o dedo mínimo / para o polegar (40 e 25)
  // QUADRIL
  // quanto a coxa pode sair de "reta para baixo", conforme o rumo: [rumo (0 = frente, 90 = para fora, 180 = trás, -90 = para dentro), máximo]
  // quad_cone é o limite do OLHO: de lado e de lado para trás vai até 150, porque o chute alto limpo do jogo fica com a coxa a 132-153 graus da bacia
  // (rumo 108 a 133) e no filme está bonito: o calção esconde que a bacia quase não deita. Para trás e cruzando continua o limite de gente.
  quad_cone: [[-180, 32], [-135, 30], [-90, 34], [-45, 95], [0, 138], [45, 130], [90, 150], [135, 150], [160, 60], [180, 32]],
  // quad_gente é o limite de GENTE (125 para a frente, 45 a 60 de lado, 80 a 90 com a bacia deitada, 20 a 30 para trás): passar dele vira só aviso (quad_alto)
  quad_gente: [[-180, 32], [-135, 30], [-90, 34], [-45, 95], [0, 138], [45, 118], [90, 90], [135, 50], [180, 32]],
  quad_gira: [-52, 70],        // girar a coxa para dentro / para fora (40 e 58), com a perna para baixo, para a frente ou para trás
  quad_gira_lado: 150,         // com a perna aberta de lado (mais de 75 graus) girar para fora é natural: joelho para cima é 90 nesta conta (chute lateral, espacate)
  // JOELHO
  joe_dobra: [-6, 160],        // (0 a 150)
  joe_lado: 12,                // canela fora do plano da dobradiça (0)
  joe_gira: [20, 45],          // giro da canela: joelho esticado, joelho dobrado (5 e 35)
  // TORNOZELO
  pe_dobra: [-68, 40],         // ponta do pé esticada / pé puxado para a canela (50 e 30)
  pe_vira: 45,                 // pé apontando para o lado em relação ao joelho (30)
  pe_rola: 45,                 // sola virada para dentro ou para fora (35)
  // COLUNA (bacia até o peito) E PESCOÇO (peito até a cabeça)
  col_frente: [-38, 86],       // para trás / para a frente (30 e 80)
  col_gira: 52,                // (45)
  col_lado: 42,                // (35)
  col_no: 40,                  // dobra numa vértebra só (o jogo tem 3 pedaços de coluna)
  pesc_frente: [-72, 68],      // cabeça para trás / queixo no peito (65 e 60)
  pesc_gira: 88,               // (80)
  pesc_lado: 52,               // (45)
  pesc_no: 55,                 // dobra num pedaço só do pescoço
  osso: .5,                    // cm de diferença no comprimento de um osso
  // O PRÓPRIO CORPO: cm que o antebraço ou a mão entra (cápsulas de js/gfx/proxy.js)
  eu: { tronco: 2, cabeca: 2, perna: 3, braco: 2.5, pernas: 3 },
  // PELE TORCIDA: torção concentrada numa junta
  pele_ombro: 110,             // torção do braço que o jogo reparte entre upperarm (40%) e upperarm_tw (100%)
  pele_cot: 28,                // torção entre braço e antebraço (o cotovelo não torce)
  pele_tronco: 22,             // torção numa vértebra só
  pele_pesc: 50,               // torção num pedaço só do pescoço
  pele_vira: 20,               // a pele do braço ou do antebraço troca de lado de um quadro para o outro
  // GIRO BRUSCO: graus num quadro só (1/60 s) que os quadros vizinhos não acompanham
  salto: { ombro: 22, ombro_gira: 22, cot: 28, ante: 30, punho: 30, quad: 18, quad_gira: 20, joe: 28, pe: 30, col: 11, pesc: 18 },
  pulo: { cot: 9, joe: 9 },    // cm que o cotovelo ou o joelho anda num quadro só, vistos do peito ou da bacia
  veloz: { ombro: 45, cot: 50, punho: 55, quad: 35, joe: 50, pe: 50, col: 20, pesc: 35 }, // aviso: rápido demais mesmo de forma contínua (2700 graus/s ou mais)
  razao: 2.2, soma: 3,         // salto = quadro maior que razao x o maior vizinho + soma
};

// ---------- medidas: [grupo (coluna da tabela), nome, unidade, tipo de defeito] ----------
export const MED = {
  ombro_tras: ['ombro', 'braço para trás das costas além do possível', '°', 'pose'],
  ombro_cruza: ['ombro', 'braço cruzando o corpo além do possível', '°', 'pose'],
  ombro_gira: ['ombro', 'cotovelo virado para o lado errado (torção do úmero)', '°', 'pose'],
  clav_sobe: ['ombro', 'ombro encolhido ou caído demais', '°', 'pose'],
  clav_frente: ['ombro', 'ombro para a frente ou para trás demais', '°', 'pose'],
  cot_dobra: ['cotovelo', 'cotovelo dobrado demais', '°', 'pose'],
  cot_avesso: ['cotovelo', 'cotovelo dobrando ao contrário', '°', 'pose'],
  cot_lado: ['cotovelo', 'antebraço dobrando fora do eixo do cotovelo', '°', 'pose'],
  ante_gira: ['punho', 'mão torcida em relação ao cotovelo', '°', 'pose'],
  punho_dobra: ['punho', 'punho dobrado demais', '°', 'pose'],
  punho_lado: ['punho', 'punho desviado demais para o lado', '°', 'pose'],
  quad_flex: ['quadril', 'coxa dobrada demais para o peito', '°', 'pose'],
  quad_ext: ['quadril', 'coxa para trás demais', '°', 'pose'],
  quad_abre: ['quadril', 'perna aberta demais', '°', 'pose'],
  quad_fecha: ['quadril', 'perna cruzada demais', '°', 'pose'],
  quad_gira: ['quadril', 'coxa girada além do possível', '°', 'pose'],
  joe_dobra: ['joelho', 'joelho dobrado demais', '°', 'pose'],
  joe_avesso: ['joelho', 'joelho dobrando para a frente (ao contrário)', '°', 'pose'],
  joe_lado: ['joelho', 'joelho dobrando para o lado', '°', 'pose'],
  joe_gira: ['joelho', 'canela torcida em relação à coxa', '°', 'pose'],
  pe_sobe: ['tornozelo', 'pé puxado demais para a canela', '°', 'pose'],
  pe_desce: ['tornozelo', 'ponta do pé esticada demais', '°', 'pose'],
  pe_vira: ['tornozelo', 'pé virado em relação à canela', '°', 'pose'],
  pe_rola: ['tornozelo', 'sola do pé virada demais', '°', 'pose'],
  col_frente: ['coluna', 'tronco dobrado demais para a frente', '°', 'pose'],
  col_tras: ['coluna', 'tronco dobrado demais para trás', '°', 'pose'],
  col_gira: ['coluna', 'tronco torcido demais', '°', 'pose'],
  col_lado: ['coluna', 'tronco tombado demais para o lado', '°', 'pose'],
  col_no: ['coluna', 'coluna dobrando num ponto só', '°', 'pose'],
  pesc_frente: ['pescoço', 'queixo passando do peito', '°', 'pose'],
  pesc_tras: ['pescoço', 'pescoço quebrado para trás', '°', 'pose'],
  pesc_gira: ['pescoço', 'cabeça virada demais', '°', 'pose'],
  pesc_lado: ['pescoço', 'cabeça tombada demais', '°', 'pose'],
  pesc_no: ['pescoço', 'pescoço dobrando num ponto só', '°', 'pose'],
  osso: ['osso', 'osso mudou de comprimento', 'cm', 'pose'],
  salto_ombro: ['salto', 'braço salta no ombro', '°/quadro', 'giro'],
  salto_ombro_gira: ['salto', 'cotovelo muda de lado de repente (braço gira no próprio eixo)', '°/quadro', 'giro'],
  salto_cot: ['salto', 'cotovelo dobra ou estica num quadro', '°/quadro', 'giro'],
  salto_ante: ['salto', 'mão gira de repente no antebraço', '°/quadro', 'giro'],
  salto_punho: ['salto', 'punho salta', '°/quadro', 'giro'],
  salto_quad: ['salto', 'coxa salta no quadril', '°/quadro', 'giro'],
  salto_quad_gira: ['salto', 'joelho muda de lado de repente (coxa gira no próprio eixo)', '°/quadro', 'giro'],
  salto_joe: ['salto', 'joelho dobra ou estica num quadro', '°/quadro', 'giro'],
  salto_pe: ['salto', 'pé salta no tornozelo', '°/quadro', 'giro'],
  salto_col: ['salto', 'tronco salta', '°/quadro', 'giro'],
  salto_pesc: ['salto', 'cabeça salta', '°/quadro', 'giro'],
  pulo_cot: ['salto', 'cotovelo pula de lugar', 'cm/quadro', 'giro'],
  pulo_joe: ['salto', 'joelho pula de lugar', 'cm/quadro', 'giro'],
  eu_tronco: ['corpo', 'braço ou mão dentro do próprio tronco', 'cm', 'proprio'],
  eu_cabeca: ['corpo', 'braço ou mão dentro da própria cabeça', 'cm', 'proprio'],
  eu_perna: ['corpo', 'braço ou mão dentro da própria perna', 'cm', 'proprio'],
  eu_braco: ['corpo', 'um braço dentro do outro', 'cm', 'proprio'],
  eu_pernas: ['corpo', 'uma perna dentro da outra', 'cm', 'proprio'],
  pele_ombro: ['pele', 'pele do ombro torcida (braço girado demais desde o repouso)', '°', 'pele'],
  pele_cot: ['pele', 'pele torcida no cotovelo', '°', 'pele'],
  pele_tronco: ['pele', 'torção do tronco numa vértebra só', '°', 'pele'],
  pele_pesc: ['pele', 'torção do pescoço num pedaço só', '°', 'pele'],
  pele_vira_ombro: ['pele', 'pele do braço troca de lado de repente', '°', 'pele'],
  pele_vira_ante: ['pele', 'pele do antebraço troca de lado de repente', '°', 'pele'],
  // avisos: não contam como defeito na tabela
  cot_reto: ['aviso', 'braço travado reto', '°', 'aviso'],
  quad_alto: ['aviso', 'coxa mais aberta do que gente abre sem deitar a bacia (no chute alto fica bonito no filme)', '°', 'aviso'],
  veloz_ombro: ['aviso', 'ombro muito rápido (contínuo)', '°/quadro', 'aviso'], veloz_cot: ['aviso', 'cotovelo muito rápido (contínuo)', '°/quadro', 'aviso'], veloz_punho: ['aviso', 'punho muito rápido (contínuo)', '°/quadro', 'aviso'],
  veloz_quad: ['aviso', 'quadril muito rápido (contínuo)', '°/quadro', 'aviso'], veloz_joe: ['aviso', 'joelho muito rápido (contínuo)', '°/quadro', 'aviso'], veloz_pe: ['aviso', 'tornozelo muito rápido (contínuo)', '°/quadro', 'aviso'],
  veloz_col: ['aviso', 'tronco muito rápido (contínuo)', '°/quadro', 'aviso'], veloz_pesc: ['aviso', 'cabeça muito rápida (contínuo)', '°/quadro', 'aviso'],
};
export const GRUPOS = ['ombro', 'cotovelo', 'punho', 'quadril', 'joelho', 'tornozelo', 'coluna', 'pescoço', 'salto', 'corpo', 'pele'];

// ---------- contas ----------
/** torção de q em volta do eixo ax, em graus (-180 a 180) */
const tw = (q, ax) => volta(2 * Math.atan2(q.x * ax.x + q.y * ax.y + q.z * ax.z, q.w) * R2D);
/** q sem a torção em volta de ax (a torção fica do lado do pai: q = torção * balanço) */
const semTw = (q, ax) => { const d = q.x * ax.x + q.y * ax.y + q.z * ax.z, t = new THREE.Quaternion(ax.x * d, ax.y * d, ax.z * d, q.w); if (t.lengthSq() < 1e-12) return q.clone(); return t.normalize().invert().multiply(q); };
const fora = (v, lo, hi) => v > hi ? v - hi : v < lo ? lo - v : 0;
/** tabela [[rumo, máximo], ...] de -180 a 180: máximo para o rumo az */
const cone = (T, az) => { for (let i = 1; i < T.length; i++) if (az <= T[i][0]) return mix(T[i - 1][1], T[i][1], (az - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
/** um osso que sai do eixo (a) para os lados b e c: devolve os dois ângulos do balanço, que valem também quando ele passa de 90 graus */
const balanco = (a, b, c) => { const th = Math.acos(cl(a)) * R2D, l = Math.hypot(b, c); return l < 1e-9 ? [0, 0] : [th * b / l, th * c / l]; };
const angQ = (a, b) => 2 * Math.acos(Math.min(1, abs(a.dot(b)))) * R2D;
const ANC = LIM.ombro_gira.map(([u, p, h]) => ({ u: V(...u).normalize(), p: V(...p).normalize(), h }));
/** arco possível da dobra do antebraço para um rumo u do braço: [centro, meia-largura] */
export function arcoOmbro(u, A = ANC) {
  const c = V(); let sw = 0, h = 0; for (const a of A) { const th = Math.acos(cl(u.dot(a.u))) * R2D, w = Math.exp(-((th / 35) ** 2)), p = a.p.clone().addScaledVector(u, -a.p.dot(u)); if (p.lengthSq() < .04) continue; c.addScaledVector(p.normalize(), w); h += a.h * w; sw += w; }
  if (sw < 1e-6 || c.lengthSq() < 1e-6 * sw * sw) return null; return [c.normalize(), h / sw];
}
const FIX = new WeakMap(), fixI = r => { let f = FIX.get(r); if (!f) { f = r.fix.map(q => q.clone().invert()); FIX.set(r, f); } return f; };
const JN = ['ombro_l', 'ombro_r', 'cot_l', 'cot_r', 'punho_l', 'punho_r', 'quad_l', 'quad_r', 'joe_l', 'joe_r', 'pe_l', 'pe_r', 'col', 'pesc'];

/** mede um corpo neste quadro. Devolve L: medidas fora do limite [{m, s, e: quanto passou, v: valor, j: segmento}], val: valores, h: o que o detector de saltos guarda */
export function medir(v, lim = LIM) {
  const r = v.rig, W = r.W, P = r.P, fi = fixI(r), c = W.map((q, i) => q.clone().multiply(fi[i])), L = [], val = {}, h = { q: {}, p: {}, a: {} };
  const put = (m, s, e, x, j, l, nota) => { if (e > 1e-9) { const o = { m, s, e, v: x, j }; if (l !== undefined) o.lim = l; if (nota) o.x = nota; L.push(o); } };
  const A = lim === LIM ? ANC : lim.ombro_gira.map(([a, b, hh]) => ({ u: V(...a).normalize(), p: V(...b).normalize(), h: hh }));
  const rel = (a, b, mir) => { const q = c[a].clone().invert().multiply(c[b]); if (mir) q.set(q.x, -q.y, -q.z, q.w); return q; };
  for (const s of 'lr') {
    const mir = s === 'r', iC = SI['clavicle_' + s], iU = iC + 1, iF = iC + 2, iH = iC + 3;
    // clavícula
    { const k = X.clone().applyQuaternion(rel(SI.spine_03, iC, mir)), up = asin(k.y), fr = atan2(k.z, k.x); val['clav_sobe_' + s] = up; val['clav_frente_' + s] = fr; put('clav_sobe', s, fora(up, ...lim.clav_sobe), up, iU); put('clav_frente', s, fora(fr, ...lim.clav_frente), fr, iU); }
    // cotovelo (dobradiça): dobra no plano certo, para o lado, torção
    const qe = rel(iU, iF, mir), l = X.clone().applyQuaternion(qe), flex = atan2(l.z, l.x), lado = asin(l.y), te = tw(qe, X), nota = abs(lado) > 45 ? `dobra de ${(Math.acos(cl(l.x)) * R2D).toFixed(0)} quase toda fora do eixo` : `cotovelo dobrado ${flex.toFixed(0)}`, n3 = v => `(${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)})`; val['cot_' + s] = flex; val['cot_lado_' + s] = lado; val['cot_torce_' + s] = te;
    if (abs(lado) > lim.cot_lado) put('cot_lado', s, abs(lado) - lim.cot_lado, lado, iF, lim.cot_lado, nota); else if (flex < -120) put('cot_dobra', s, 360 + flex - lim.cot_dobra[1], 360 + flex, iF, lim.cot_dobra[1]); /* passou de 180: o antebraço atravessou o braço */
    else { put('cot_dobra', s, flex - lim.cot_dobra[1], flex, iF, lim.cot_dobra[1]); put('cot_avesso', s, lim.cot_dobra[0] - flex, flex, iF, lim.cot_dobra[0]); if (flex >= lim.cot_dobra[0]) put('cot_reto', s, lim.cot_reto - flex, flex, iF); }
    put('pele_cot', s, abs(te) - lim.pele_cot, te, iF, lim.pele_cot, nota);
    // ombro: u rumo do braço, p para onde o antebraço dobra (os dois no peito, com o lado direito espelhado)
    const qs = rel(SI.spine_03, iU, mir), u = X.clone().applyQuaternion(qs), p = Z.clone().applyQuaternion(qs), tras = asin(-u.z), cruza = asin(-u.x);
    const lt = mix(lim.ombro_tras[0], lim.ombro_tras[1], sm(-.3, .3, u.y)), lc = mix(lim.ombro_cruza[1], lim.ombro_cruza[0], sm(0, .25, u.z));
    put('ombro_tras', s, tras - lt, tras, iU, lt, `braço ${n3(u)}`); put('ombro_cruza', s, cruza - lc, cruza, iU, lc, `braço ${n3(u)}`); val['ombro_tras_' + s] = tras; val['ombro_cruza_' + s] = cruza; val['ombro_sobe_' + s] = asin(u.y);
    { const ar = arcoOmbro(u, A); if (ar) { const g = p.angleTo(ar[0]) * R2D; val['ombro_gira_' + s] = g - ar[1]; put('ombro_gira', s, g - ar[1], g, iF, ar[1], `${nota}, braço ${n3(u)} antebraço dobra para ${n3(p)} [fora,cima,frente]`); } }
    // antebraço e punho
    const qw = rel(iF, iH, mir), pr = tw(qw, X), hd = X.clone().applyQuaternion(semTw(qw, X)), [ext, dev] = balanco(hd.x, hd.y, hd.z), giro = volta(te + pr); val['ante_' + s] = giro; val['punho_dobra_' + s] = ext; val['punho_lado_' + s] = dev;
    put('ante_gira', s, abs(giro) - lim.ante_gira, giro, iH); put('punho_dobra', s, fora(ext, ...lim.punho_dobra), ext, iH); put('punho_lado', s, fora(dev, ...lim.punho_lado), dev, iH);
    // pele: a torção que Rig.apply() reparte nos ossos de torção
    { const e = W[iC].clone().invert().multiply(W[iU]), tu = tw(e, r.restDir[iU]), hl = W[iF].clone().invert().multiply(W[iH]), pl = tw(hl, r.restDir[iF]); val['pele_ombro_' + s] = tu; put('pele_ombro', s, abs(tu) - lim.pele_ombro, tu, iU, lim.pele_ombro, nota); /* a troca de lado da pele é lida do ângulo que o jogo de fato pôs no osso de torção (Rig._tw), não da conta refeita */ const T = r._tw?.[s]; h.a['tu_' + s] = T ? T[0] / .6 * R2D : tu; h.a['pl_' + s] = T ? T[1] / .8 * R2D : pl; }
    h.q['ombro_' + s] = qs; h.q['cot_' + s] = qe; h.q['punho_' + s] = qw; h.p['cot_' + s] = P[iF].clone().sub(P[SI.spine_03]).applyQuaternion(c[SI.spine_03].clone().invert());
    // quadril: quanto a coxa sai de "reta para baixo" (th) e para que rumo (az), na bacia; giro da coxa no próprio eixo
    const iT = SI['thigh_' + s], iK = iT + 1, iA = iT + 2, qh = rel(SI.pelvis, iT, mir), d = NY.clone().applyQuaternion(qh), th = Math.acos(cl(-d.y)) * R2D, az = th < 1 ? 0 : atan2(d.x, d.z), lq = cone(lim.quad_cone, az), gi = tw(qh, Y), wl = az > 0 ? sm(40, 80, th) * sm(20, 60, az) * (1 - sm(120, 160, az)) : 0, gH = mix(lim.quad_gira[1], lim.quad_gira_lado ?? lim.quad_gira[1], wl); val['quad_abre_' + s] = th; val['quad_gira_' + s] = gi;
    put(abs(az) <= 45 ? 'quad_flex' : abs(az) >= 135 ? 'quad_ext' : az > 0 ? 'quad_abre' : 'quad_fecha', s, th - lq, th, iT, lq, `rumo ${az.toFixed(0)}`); put('quad_gira', s, fora(gi, lim.quad_gira[0], gH), gi, iK, gi > 0 ? +gH.toFixed(1) : lim.quad_gira[0], `coxa a ${th.toFixed(0)} da vertical da bacia, rumo ${az.toFixed(0)} (0 frente, 90 fora, 180 trás)`); if (lim.quad_gente && th <= lq) { const lg = cone(lim.quad_gente, az); put('quad_alto', s, th - lg, th, iT, lg, `rumo ${az.toFixed(0)}`); }
    // joelho
    const qk = rel(iT, iK, mir), sh = NY.clone().applyQuaternion(qk), kf = atan2(-sh.z, -sh.y), kl = asin(sh.x), kg = tw(qk, Y), lg = mix(lim.joe_gira[0], lim.joe_gira[1], sm(20, 70, kf)); val['joe_' + s] = kf; val['joe_lado_' + s] = kl; val['joe_gira_' + s] = kg;
    if (abs(kl) > lim.joe_lado) put('joe_lado', s, abs(kl) - lim.joe_lado, kl, iK, lim.joe_lado, `joelho dobrado ${kf.toFixed(0)}`); else if (kf < -120) put('joe_dobra', s, 360 + kf - lim.joe_dobra[1], 360 + kf, iK, lim.joe_dobra[1]); else { put('joe_dobra', s, kf - lim.joe_dobra[1], kf, iK, lim.joe_dobra[1]); put('joe_avesso', s, lim.joe_dobra[0] - kf, kf, iK, lim.joe_dobra[0]); }
    put('joe_gira', s, abs(kg) - lg, kg, iK, lg);
    // tornozelo
    const qa = rel(iK, iA, mir), f = Z.clone().applyQuaternion(qa), dz = asin(f.y), yw = atan2(f.x, f.z), ro = tw(qa, Z); val['pe_dobra_' + s] = dz; val['pe_vira_' + s] = yw; val['pe_rola_' + s] = ro;
    put('pe_sobe', s, dz - lim.pe_dobra[1], dz, iA); put('pe_desce', s, lim.pe_dobra[0] - dz, dz, iA); if (abs(dz) < 70) put('pe_vira', s, abs(yw) - lim.pe_vira, yw, iA); put('pe_rola', s, abs(ro) - lim.pe_rola, ro, iA);
    h.q['quad_' + s] = qh; h.q['joe_' + s] = qk; h.q['pe_' + s] = qa; h.p['joe_' + s] = P[iK].clone().sub(P[0]).applyQuaternion(c[0].clone().invert());
  }
  // coluna e pescoço
  { const q = rel(SI.pelvis, SI.spine_03), b = Y.clone().applyQuaternion(q), [fr, la] = balanco(b.y, b.z, b.x), gi = tw(q, Y); val.col_frente = fr; val.col_lado = la; val.col_gira = gi; h.q.col = q;
    put('col_frente', '', fr - lim.col_frente[1], fr, SI.spine_02); put('col_tras', '', lim.col_frente[0] - fr, fr, SI.spine_02); put('col_gira', '', abs(gi) - lim.col_gira, gi, SI.spine_02); put('col_lado', '', abs(la) - lim.col_lado, la, SI.spine_02);
    for (const i of [SI.spine_01, SI.spine_02, SI.spine_03]) { const e = rel(PARENT[i], i), a = angQ(e, ID), t = tw(e, Y); put('col_no', '', a - lim.col_no, a, i); put('pele_tronco', '', abs(t) - lim.pele_tronco, t, i); } }
  { const q = rel(SI.spine_03, SI.head), b = Y.clone().applyQuaternion(q), [fr, la] = balanco(b.y, b.z, b.x), gi = tw(q, Y); val.pesc_frente = fr; val.pesc_lado = la; val.pesc_gira = gi; h.q.pesc = q;
    put('pesc_frente', '', fr - lim.pesc_frente[1], fr, SI.neck_01); put('pesc_tras', '', lim.pesc_frente[0] - fr, fr, SI.neck_01); put('pesc_gira', '', abs(gi) - lim.pesc_gira, gi, SI.head); put('pesc_lado', '', abs(la) - lim.pesc_lado, la, SI.neck_01);
    for (const i of [SI.neck_01, SI.head]) { const e = rel(PARENT[i], i), a = angQ(e, ID), t = tw(e, Y); put('pesc_no', '', a - lim.pesc_no, a, i); put('pele_pesc', '', abs(t) - lim.pele_pesc, t, i); } }
  // ossos
  if (r.off) for (let i = 1; i < SEG.length; i++) { const p = PARENT[i]; if (p < 0) continue; const d = abs(P[i].distanceTo(P[p]) - r.off[i].length()) * 100; put('osso', SEG[i].endsWith('_l') ? 'l' : SEG[i].endsWith('_r') ? 'r' : '', d - lim.osso, d, i); }
  // o próprio corpo
  if (v.px) { const C = v.px.up(r), pen = (a, b) => (a.r + b.r - closest(a.A, a.B, b.A, b.B)) * 100, low = C.filter(x => (x.k === 'A' && !x.up) || x.k === 'F'), arm = C.filter(x => x.k === 'A' || x.k === 'F'), leg = C.filter(x => x.k === 'L'), E = lim.eu;
    const pior = (A, B, th, m, ok) => { const w = {}; for (const a of A) for (const b of B) { if (ok && !ok(a, b)) continue; const d = pen(a, b), s = a.side || ''; if (d > th && d > (w[s]?.d || 0)) w[s] = { d, j: a.s }; } for (const s in w) put(m, s, w[s].d - th, w[s].d, w[s].j); };
    pior(low, C.filter(x => x.k === 'T'), E.tronco, 'eu_tronco'); pior(low, C.filter(x => x.k === 'H'), E.cabeca, 'eu_cabeca'); pior(low, leg, E.perna, 'eu_perna'); pior(low, arm, E.braco, 'eu_braco', (a, b) => a.side !== b.side); pior(leg, leg, E.pernas, 'eu_pernas', (a, b) => a.side === 'l' && b.side === 'r' && !(a.up && b.up)); }
  // contato: quanto js/gfx/contact.js empurrou este membro para fora de um corpo neste quadro (desvio M da junta do meio + E da ponta), em cm. Serve para dizer de onde vem o defeito
  if (v.ctl?.find) for (const o of L) { const k = /^(ombro|cot|ante|punho|pele_ombro|pele_cot)/.test(o.m) ? 'a' : /^(quad|joe|pe_)/.test(o.m) ? 'l' : ''; if (!k || !o.s) continue; const c = v.ctl.find(q => q.k === k + o.s), e = c ? (c.M.length() + c.E.length()) * 100 : 0; if (e > 1) o.ct = +e.toFixed(1); }
  return { L, val, h };
}
const ID = Qn();
const JSEG = (n) => { const [j, s] = n.split('_'), k = { ombro: 'upperarm_', cot: 'lowerarm_', punho: 'hand_', quad: 'thigh_', joe: 'calf_', pe: 'foot_' }[j]; return k ? SI[k + s] : j === 'col' ? SI.spine_02 : SI.neck_01; };

// ---------- o que a luta está fazendo: [grupo de estado (linha da tabela), estado fino] ----------
export function estado(F, st, v, lab, anda, corte, cort) {
  const ph = st.ph, s = v.s || {}, A = s.act, D = st.duo, m = v.mode, sh = v.show;
  if (corte) return ['corte de cena', 'corte para ' + ph]; // o corpo é levado de um lugar a outro em 0,4 s (banco, volta do banco, veredito): não é movimento de luta
  if (st.rp) return ['replay', 'replay']; // a repetição do golpe em câmera lenta: os corpos vêm da gravação
  if (lab === 'juiz') return ['juiz', 'juiz ' + (sh?.on ? sh.kind + ':' + sh.id : 'anda')];
  if (sh?.on || m === 'show') { const id = `${sh.kind}:${sh.id}`; return [ph === 'entr' ? 'entrada' : ph === 'intro' ? 'apresentação' : sh.kind === 'win' ? 'comemoração' : 'pose do fim', (ph === 'entr' ? 'entrada ' : ph === 'intro' ? 'intro ' : '') + id]; }
  if (m === 'stool' || ph === 'break') return ['banco', 'banco'];
  if (m === 'rag') return ['nocaute (física)', 'rag ' + (v.rag?.st || '')];
  if (m === 'up') return ['levanta', 'up ' + (v.up?.go ? 'sobe' : 'caído')];
  if (ph === 'intro' || ph === 'entr') return ['apresentação', ph + ' em pé'];
  if (m === 'stand' && (st.rst || (st.rsd && ph === 'end'))) return ['descanso em pé', 'descanso em pé ' + (ph === 'end' ? 'decisão' : 'gongo')]; // depois do gongo, antes do banco ou do veredito (stage.js toRest, stand.js rs)
  if (ph === 'end' || ph === 'verdict') return ['pose do fim', ph + ' em pé'];
  if (!F) return ['pé', 'pé'];
  if (F.mode === 'grap' || (D?.on && (m === 'cl' || m === 'gr'))) {
    const top = F.isTop(s) ? '+' : '-', sq = D?.sq, pth = sq ? (sq.X?.n || sq.v || '') : '', stp = STANDP.includes(F.pos);
    if (F.mode !== 'grap') return ['separa', `separa ${D?.cur?.pos || ''}${top} ${pth}`];
    if (F.drop) return ['queda', `queda_${F.drop.kind}${top} ${pth}`];
    if (F.sub) return ['finalização', `fin_${F.sub.id}${top} ${F.pos}`];
    if (A?.k === 'str') return [stp ? 'clinch golpe' : 'chão golpe', `${F.pos}${top} ${A.id}`];
    if (F.tr || sq) return [stp ? 'clinch troca' : 'chão troca', `${F.pos}${top} ${F.tr ? '>' + F.tr.o[1] : ''} ${pth}`.trim()];
    return [stp ? 'clinch' : 'chão', F.pos + top];
  }
  if (A) { if (A.k === 'str') { const lb = A.s?.limb; return [lb === 'foot' || lb === 'knee' ? 'chute' : 'soco', A.id + (A.feint ? ' finta' : '')]; } return [A.k === 'td' ? 'bote' : 'entra no clinch', A.k + (A.kind ? ' ' + A.kind : '')]; }
  if (cort) return ['golpe cortado', 'cortado ' + cort];
  if (F.downI >= 0) return ['pé', 'pé (rival caído)'];
  if (s.hitT < .3) return ['pé', 'pé atingido'];
  return [s.block ? 'bloqueio' : s.rock > 0 ? 'tonto' : 'pé', s.block ? 'bloqueio ' + s.block : s.rock > 0 ? 'tonto' : anda ? 'pé andando' : 'pé parado'];
}
const ato = f => f.act ? `${f.act.k}:${f.act.id || f.act.kind || ''}@${(f.act.t * (f.act.sp || 1)).toFixed(2)}` : f.block ? 'bl' + f.block : '-';
/** uma linha sobre o instante, no jeito do tools/lab/dbg.mjs */
export const contexto = (F, st) => { const D = st.duo, s = D?.sq; return `${st.ph} t${F.t.toFixed(2)} ${F.mode}${F.pos ? ' ' + F.pos + ' top' + F.top : ''}${F.drop ? ' queda:' + F.drop.kind : ''}${F.sub ? ' fin:' + F.sub.id : ''}${F.tr ? ' troca>' + F.tr.o[1] : ''}${s ? ` caminho ${s.X?.n || s.v}@${(s.p ?? 0).toFixed(2)}` : ''} A ${ato(F.f[0])} B ${ato(F.f[1])}${F.downI >= 0 ? ' caído' + F.downI : ''}`; };

/** o segmento j aparece na tela de quem joga? (junta ou ponta do osso dentro do quadro da câmera do jogo) */
/** a junta j (ou a ponta do osso) cai dentro do quadro da câmera do jogo? Não sabe se outro corpo tapa: só diz se está no quadro */
const noQuadro = (cam, r, j) => { if (!cam || j === undefined || !r.P[j]) return false; for (const p of [r.P[j].clone(), r.tip(j, V())]) { p.project(cam); if (abs(p.x) < 1 && abs(p.y) < 1 && p.z > -1 && p.z < 1) return true; } return false; };
const naTela = (cam, r, j) => { if (!/arm|hand/.test(SEG[j])) return false; for (const p of [r.P[j].clone(), r.tip(j, V())]) { p.project(cam); if (abs(p.x) < .98 && abs(p.y) < .98 && p.z > -1 && p.z < 1) return true; } return false; };
// ---------- acumulador ----------
export class Juntas {
  constructor(o = {}) { this.lim = o.lim || LIM; this.n = 0; this.seg = 0; this.T = {}; this.Tk = {}; this.M = {}; this.G = {}; this.Gk = {}; this.top = {}; this.H = new Map(); this.K = o.casos || 8; this.ext = {}; this.sep = o.sep || 45; this.cena = [0, '']; this.ult = {}; this.gap = o.gap || 9; /* quadros sem a medida para contar como outra vez */ this.FP = { t: 0, M: {} }; /* o que aparece na tela de quem joga, pelos olhos do lutador */ }
  /** corpos: [[FighterView, rótulo]]. n: número do quadro */
  frame(F, st, corpos, dt, n) {
    this.n = n; this.seg += dt; const ctx = F ? contexto(F, st) : st.ph; if (st.ph !== this.ph) { this.corte = this.ph !== undefined && (st.ph === 'break' || st.ph === 'verdict' || st.ph === 'intro' || (st.ph === 'fight' && this.ph !== 'end')) ? n + 24 : 0; this.ph = st.ph; } { /* o replay troca os corpos de lugar num quadro (ida e volta): é corte de câmera, não é movimento */ const rp = st.rp ? 1 : 0; if (rp !== (this.rp || 0)) { this.rp = rp; this.corte = Math.max(this.corte || 0, n + 24); } }
    { /* corte de câmera (a câmera de fora anda macia: pulo de 1,5 m ou 60 graus num quadro é troca de câmera; dentro dos olhos não vale, lá a câmera é a cabeça de quem joga). O que muda de lugar junto com o corte não se vê: não conta como salto */
      const cam = st.cam, olho = st.inEye?.(); if (cam && this.camP && !(olho && this.camOlho) && (cam.position.distanceTo(this.camP) > 1.5 || 2 * Math.acos(Math.min(1, Math.abs(cam.quaternion.dot(this.camQ)))) * R2D > 60)) { this.troca = (this.troca || 0) + 1; this.corte = Math.max(this.corte || 0, n + 3); }
      if (cam) { (this.camP ||= cam.position.clone()).copy(cam.position); (this.camQ ||= cam.quaternion.clone()).copy(cam.quaternion); this.camOlho = olho; } }
    st.cam?.updateMatrixWorld?.(); const eu = F && st.inEye?.() && st.o?.human >= 0 ? st.views[st.o.human] : null; if (eu) this.FP.t += dt;
    for (const [v, lab] of corpos) {
      const fase = st.ph + (st.rp ? '+replay' : '') + '#' + (this.troca || 0); let H = this.H.get(v); if (!H || H.n !== n - 1 || H.ph !== fase) H = { L: [], hp: null }; H.n = n; H.ph = fase; this.H.set(v, H);
      // golpe cortado: o golpe sumiu antes de bater (o rival acertou primeiro). Vale por 0,6 s: é a volta para a guarda a partir do meio do golpe
      { const A = v.s?.act; if (A) { H.at = { id: A.id || (A.k + (A.kind ? ' ' + A.kind : '')), ok: A.done || A.feint, n }; H.cut = null; } else { if (H.at && !H.at.ok && H.at.n === n - 1) H.cut = { id: H.at.id, n }; H.at = null; } }
      const cort = H.cut && n - H.cut.n < 36 ? H.cut.id : '';
      const hip = v.rig.P[0], sp = H.hp ? Math.hypot(hip.x - H.hp.x, hip.z - H.hp.z) / dt : 0; H.sp = mix(H.sp || 0, sp, .2); H.hp = hip.clone();
      const [g, k] = estado(F, st, v, lab, H.sp > .25, n < this.corte, cort), R = medir(v, this.lim); this.T[g] = (this.T[g] || 0) + dt; this.Tk[k] = (this.Tk[k] || 0) + dt;
      const x = this.ext[g] ||= {}; for (const a in R.val) { const e = x[a] ||= [1e9, -1e9]; if (R.val[a] < e[0]) e[0] = R.val[a]; if (R.val[a] > e[1]) e[1] = R.val[a]; }
      const base = { c: this.cena[0], cn: this.cena[1], n, t: F ? +F.t.toFixed(3) : 0, i: lab, g, k, ctx }; for (const c of R.L) { c.tela = noQuadro(st.cam, v.rig, c.j) ? 1 : 0; this.soma(c, base, dt); if (v === eu && naTela(st.cam, v.rig, c.j)) this.soma(c, base, dt, this.FP.M); }
      // saltos: precisa de dois quadros antes e um depois; o caso vale para o quadro do meio (o anterior a este)
      R.h.vis = {}; if (st.cam) for (const jn of JN) { const sg = JSEG(jn); R.h.vis[sg] = noQuadro(st.cam, v.rig, sg) ? 1 : 0; } R.h.g = g; R.h.k = k; R.h.n = n; R.h.t = base.t; R.h.ctx = ctx; R.h.c = base.c; R.h.cn = base.cn; H.L.push(R.h); if (H.L.length > 5) H.L.shift(); if (H.L.length >= 4) this.saltos(H.L, lab, dt);
    }
  }
  saltos(Hs, lab, dt) {
    const N = Hs.length, h3 = Hs[N - 1], h2 = Hs[N - 2], h1 = Hs[N - 3], h0 = Hs[N - 4], hm = N > 4 ? Hs[N - 5] : null, lim = this.lim, base = { c: h2.c, cn: h2.cn, n: h2.n, t: h2.t, i: lab, g: h2.g, k: h2.k, ctx: h2.ctx };
    const vis = sg => (h2.vis?.[sg] || h1.vis?.[sg]) ? 1 : 0, pico = (dm, da, db, th) => dm >= th && dm >= lim.razao * Math.max(da, db) + lim.soma;
    for (const jn of JN) {
      const [j, s = ''] = jn.split('_'), a = h1.q[jn], b = h2.q[jn], th = lim.salto[j]; if (!a || !b) continue; const dm = angQ(a, b), da = angQ(h0.q[jn], a), db = angQ(b, h3.q[jn]), seg = JSEG(jn); let hit = 0;
      if (pico(dm, da, db, th)) { this.soma({ m: 'salto_' + j, s, e: dm - th, v: dm, j: seg, lim: th, tira: 1, tela: vis(seg) }, base, dt); hit = 1; }
      else if (hm) { const m2 = angQ(h0.q[jn], b), dA = angQ(hm.q[jn], h0.q[jn]); if (m2 >= th * 1.7 && m2 >= lim.razao * 2 * Math.max(dA, db) + lim.soma) { this.soma({ m: 'salto_' + j, s, e: m2 - th, v: m2, j: seg, lim: th, tira: 1, tela: vis(seg), dois: 1 }, base, dt); hit = 1; } }
      if (!hit && lim.veloz[j] && dm >= lim.veloz[j]) this.soma({ m: 'veloz_' + j, s, e: dm - lim.veloz[j], v: dm, j: seg, tira: 1, tela: vis(seg) }, base, dt);
      if (j === 'ombro' || j === 'quad') { const ax = j === 'ombro' ? X : Y, t = (p, q) => abs(tw(p.clone().invert().multiply(q), ax)), tm = t(a, b), ta = t(h0.q[jn], a), tb = t(b, h3.q[jn]), tt = lim.salto[j + '_gira']; if (pico(tm, ta, tb, tt)) this.soma({ m: `salto_${j}_gira`, s, e: tm - tt, v: tm, j: seg + 1, lim: tt, tira: 1, tela: vis(seg) }, base, dt); }
      if (j === 'punho') { const t = (p, q) => abs(tw(p.clone().invert().multiply(q), X)), tm = t(a, b), ta = t(h0.q[jn], a), tb = t(b, h3.q[jn]); if (pico(tm, ta, tb, lim.salto.ante)) this.soma({ m: 'salto_ante', s, e: tm - lim.salto.ante, v: tm, j: seg, lim: lim.salto.ante, tira: 1, tela: vis(seg) }, base, dt); }
      if (j === 'cot' || j === 'joe') { const d = (p, q) => p.distanceTo(q) * 100, pm = d(h1.p[jn], h2.p[jn]), pa = d(h0.p[jn], h1.p[jn]), pb = d(h2.p[jn], h3.p[jn]), th2 = lim.pulo[j]; if (pm >= th2 && pm >= lim.razao * Math.max(pa, pb) + 1) this.soma({ m: 'pulo_' + j, s, e: pm - th2, v: pm, j: seg, lim: th2, tira: 1, tela: vis(seg) }, base, dt); }
    }
    for (const s of 'lr') { // a pele troca de lado quando a torção passa de 180 graus (o slerp do Rig.apply pega o caminho curto)
      const du = abs(h2.a['tu_' + s] - h1.a['tu_' + s]), dp = abs(h2.a['pl_' + s] - h1.a['pl_' + s]); if (du > 180) { const e = .4 * du; if (e > lim.pele_vira) this.soma({ m: 'pele_vira_ombro', s, e: e - lim.pele_vira, v: e, j: SI['upperarm_' + s], tira: 1, tela: vis(SI['upperarm_' + s]) }, base, dt); }
      if (dp > 180) { const e = Math.min(.8 * dp, 360 - .8 * dp); if (e > lim.pele_vira) this.soma({ m: 'pele_vira_ante', s, e: e - lim.pele_vira, v: e, j: SI['lowerarm_' + s], tira: 1, tela: vis(SI['lowerarm_' + s]) }, base, dt); }
    }
  }
  /** FP: quando vem, soma só nessa tabela (medida > estado), sem mexer nas outras */
  soma(c, base, dt, FP) {
    const m = c.m, g = base.g, M = (FP || this.M)[m] ||= {}, e = M[g] ||= { t: 0, m: 0, ep: 0 }, grp = MED[m][0]; e.t += dt; const caso = { ...base, m, s: c.s, e: +c.e.toFixed(2), v: +c.v.toFixed(2), j: c.j, tira: c.tira || 0 }; if (c.lim !== undefined) caso.lim = +(+c.lim).toFixed(1); if (c.dois) caso.dois = 1; if (c.x) caso.x = c.x; if (c.ct) { caso.ct = c.ct; e.tc = (e.tc || 0) + dt; } if (c.tela) { caso.tela = 1; e.tq = (e.tq || 0) + dt; }
    if (c.e > e.m) { e.m = c.e; e.w = caso; }
    // vezes: a mesma medida no mesmo corpo e lado, depois de "gap" quadros sem ela, conta como outra vez
    const vez = (chave, o) => { const u = this.ult[chave], novo = !u || u.c !== base.c || base.n - u.n > this.gap; this.ult[chave] = { c: base.c, n: base.n }; if (novo) o.ep = (o.ep || 0) + 1; };
    vez(`${FP ? 'fp' : ''}${m}|${g}|${base.i}|${c.s}`, e); if (FP) return;
    if (grp !== 'aviso') { const G = this.G[grp] ||= {}, q = G[g] ||= { t: 0, m: 0, n: -1, ep: 0 }; if (q.n !== base.n || q.i !== base.i) { q.t += dt; q.n = base.n; q.i = base.i; } if (c.e > q.m) { q.m = c.e; q.w = caso; } vez(`G${grp}|${g}|${base.i}`, q); const K = this.Gk[grp] ||= {}, qk = K[base.k] ||= { t: 0, m: 0, n: -1, ep: 0 }; if (qk.n !== base.n || qk.i !== base.i) { qk.t += dt; qk.n = base.n; qk.i = base.i; } if (c.e > qk.m) { qk.m = c.e; qk.w = m; } vez(`K${grp}|${base.k}|${base.i}`, qk); }
    const L = this.top[m] ||= [], o = L.find(x => x.c === base.c && x.i === base.i && x.s === c.s && abs(x.n - base.n) <= this.sep); if (o) { if (c.e > o.e) Object.assign(o, caso); o.dur = (o.dur || 1) + 1; } else { caso.dur = 1; L.push(caso); } L.sort((a, b) => b.e - a.e); if (L.length > this.K) L.length = this.K;
  }
  dados() { return { seg: +this.seg.toFixed(2), quadros: this.n, T: this.T, Tk: this.Tk, M: this.M, G: this.G, Gk: this.Gk, top: this.top, ext: this.ext, FP: this.FP }; }
  /** texto curto: tabela de estado por junta e as medidas que mais pesam */
  texto() { return texto([this.dados()]); }
}
const pc = (a, b) => b > 0 ? (100 * a / b) : 0;
/** junta vários resultados (sementes, pares) num só */
export function juntar(Ds) {
  const o = { seg: 0, T: {}, Tk: {}, M: {}, G: {}, Gk: {}, top: {}, ext: {}, FP: { t: 0, M: {} } }; for (const d of Ds) { o.seg += d.seg; o.FP.t += d.FP?.t || 0; for (const k in d.T) o.T[k] = (o.T[k] || 0) + d.T[k]; for (const k in d.Tk) o.Tk[k] = (o.Tk[k] || 0) + d.Tk[k];
    for (const [A, B] of [[d.M, o.M], [d.G, o.G], [d.Gk, o.Gk], [d.FP?.M || {}, o.FP.M]]) for (const a in A) for (const g in A[a]) { const s = A[a][g], t = (B[a] ||= {})[g] ||= { t: 0, m: 0, ep: 0 }; t.t += s.t; t.ep += s.ep || 0; if (s.tc) t.tc = (t.tc || 0) + s.tc; if (s.tq) t.tq = (t.tq || 0) + s.tq; if (s.m > t.m) { t.m = s.m; t.w = typeof s.w === 'object' ? { ...s.w, de: d.de } : s.w; } }
    for (const m in d.top) { const L = o.top[m] ||= []; for (const c of d.top[m]) L.push({ ...c, de: d.de }); L.sort((a, b) => b.e - a.e); if (L.length > 12) L.length = 12; }
    for (const g in d.ext) for (const a in d.ext[g]) { const e = (o.ext[g] ||= {})[a] ||= [1e9, -1e9], s = d.ext[g][a]; e[0] = Math.min(e[0], s[0]); e[1] = Math.max(e[1], s[1]); } }
  return o;
}
export function texto(Ds, o = {}) {
  const d = juntar(Ds), out = [], est = Object.keys(d.T).sort((a, b) => d.T[b] - d.T[a]), col = GRUPOS, w = 17, tot = Object.values(d.T).reduce((a, b) => a + b, 0), un = c => c === 'corpo' ? 'cm' : '°';
  const cel = (t, m, ep, T, c) => `${pc(t, T).toFixed(pc(t, T) < 10 ? 1 : 0)}% ${m.toFixed(0)}${un(c)}${ep ? ' ' + ep + 'x' : ''}`.padStart(w);
  out.push(`medido: ${d.seg.toFixed(0)} s de cena, ${tot.toFixed(0)} s de lutador`); out.push('\nESTADO x JUNTA: % do tempo do estado com alguma medida fora do limite, pior caso (quanto passou do limite) e quantas vezes aconteceu (x)');
  out.push('estado'.padEnd(18) + 'tempo'.padStart(7) + ' ' + col.map(c => c.padStart(w)).join('')); for (const g of est) out.push(g.padEnd(18).slice(0, 18) + (d.T[g].toFixed(0) + 's').padStart(7) + ' ' + col.map(c => { const e = d.G[c]?.[g]; return e ? cel(e.t, e.m, e.ep, d.T[g], c) : '.'.padStart(w); }).join(''));
  out.push('todos'.padEnd(18) + (tot.toFixed(0) + 's').padStart(7) + ' ' + col.map(c => { let t = 0, m = 0, ep = 0; for (const g in d.G[c] || {}) { t += d.G[c][g].t; m = Math.max(m, d.G[c][g].m); ep += d.G[c][g].ep || 0; } return t ? cel(t, m, ep, tot, c) : '.'.padStart(w); }).join(''));
  out.push('\nMEDIDAS (da que mais passa do limite para a que menos passa). Em cada linha: estado, % do tempo do estado, quantas vezes, pior caso');
  const ordem = M => Object.keys(M).sort((a, b) => { const f = m => (MED[m][0] === 'aviso' ? -1e6 : 0) + Math.max(...Object.values(M[m]).map(e => e.m)) * (/cm/.test(MED[m][2]) ? 4 : 1); return f(b) - f(a); });
  const linha = (m, g, e, T) => { const c = e.w || {}; return `   ${g.padEnd(17).slice(0, 17)} ${pc(e.t, T).toFixed(1).padStart(5)}% ${String(e.ep || 0).padStart(4)}x | pior +${e.m.toFixed(1)}${MED[m][2]} (valor ${c.v}${c.lim !== undefined ? ', limite ' + c.lim : ''}${c.x ? ', ' + c.x : ''}${c.ct ? ', contato empurrou ' + c.ct + 'cm' : ''}) ${c.de ? c.de + ' ' : ''}${c.cn ? '[' + c.cn + '] ' : ''}quadro ${c.n} t=${c.t} ${c.i}${c.s ? ' lado ' + c.s : ''} | ${c.k} | ${c.ctx}${e.tc > 0 ? ` | contato empurrava em ${pc(e.tc, e.t).toFixed(0)}% desse tempo` : ''} | no quadro da câmera ${pc(e.tq || 0, e.t).toFixed(0)}% desse tempo${c.tela ? ' (o pior caso estava no quadro)' : ' (o pior caso estava FORA do quadro)'}`; };
  for (const m of ordem(d.M)) { const E = Object.entries(d.M[m]).sort((a, b) => b[1].m - a[1].m), T = E.reduce((a, e) => a + e[1].t, 0), N = E.reduce((a, e) => a + (e[1].ep || 0), 0); const TC = E.reduce((a, e) => a + (e[1].tc || 0), 0); const TQ = E.reduce((a, e) => a + (e[1].tq || 0), 0); out.push(`\n${m} [${MED[m][0]}] ${MED[m][1]}: ${pc(T, tot).toFixed(2)}% do tempo, ${N} vezes${TC > 0 ? `, ${pc(TC, T).toFixed(0)}% com o contato empurrando o membro` : ''}, ${pc(TQ, T).toFixed(0)}% dentro do quadro da câmera do jogo`);
    for (const [g, e] of E.slice(0, o.linhas || 5)) out.push(linha(m, g, e, d.T[g])); }
  // primeira pessoa: só o que está dentro da tela de quem joga (braços dele, vistos pelos olhos dele)
  if (d.FP?.t > 0) { const F = d.FP, ms = ordem(F.M).filter(m => MED[m][0] !== 'aviso'); out.push(`\nNA TELA DE QUEM JOGA (pelos olhos do lutador, ${F.t.toFixed(0)} s): braço do próprio jogador fora do limite e dentro da tela. % do tempo em primeira pessoa`);
    if (!ms.length) out.push('   nada'); for (const m of ms) { const E = Object.entries(F.M[m]).sort((a, b) => b[1].m - a[1].m), T = E.reduce((a, e) => a + e[1].t, 0), N = E.reduce((a, e) => a + (e[1].ep || 0), 0); out.push(`${m} [${MED[m][0]}] ${MED[m][1]}: ${pc(T, F.t).toFixed(2)}% do tempo, ${N} vezes`); for (const [g, e] of E.slice(0, 2)) out.push(linha(m, g, e, F.t)); } }
  return out.join('\n');
}

// ---------- fotos: de perto, com o membro marcado; os saltos ganham uma tira de 5 quadros com a câmera parada ----------
function ajuda(o, W, H) {
  const st = window.st, T = THREE;
  const cam = new T.PerspectiveCamera(30, W / H, .02, 40), todos = () => [...st.views, ...(st.walk || []), st.ref, st.coach].filter(Boolean), CAP = 30;
  const tira = (c2, so) => { window.draw = true; const bg = st.scene.background, A = todos(), vis = A.map(b => b.b.root.visible), ag = st.arena.g.visible; if (so) A.forEach(b => { if (b !== so) b.b.root.visible = false; }); else { st.ref.b.root.visible = false; if (st.coach) st.coach.b.root.visible = false; } st.arena.g.visible = false; window.flr.visible = window.lt.visible = true; st.scene.background = new T.Color('#aab4c4'); for (const v of st.views) v.b.hideHead(false); st.r.render(st.scene, c2); st.scene.background = bg; window.flr.visible = window.lt.visible = false; st.arena.g.visible = ag; A.forEach((b, i) => { b.b.root.visible = vis[i]; }); };
  const olha = (P, d, R) => { cam.position.copy(P).addScaledVector(d, R); if (cam.position.y < .1) cam.position.y = .1; cam.up.set(0, 1, 0); cam.lookAt(P); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  const perna = j => /thigh|calf|foot/.test(SEG[j]), centro = j => /pelvis|spine|neck|head/.test(SEG[j]);
  const rumos = (v, c) => { const r = v.rig, b = perna(c.j) ? 0 : SI.spine_03, q = r.W[b].clone().multiply(fixI(r)[b]), f = Z.clone().applyQuaternion(q), lat = X.clone().multiplyScalar(c.s === 'r' ? -1 : 1).applyQuaternion(q), alto = d => { if (d.y < .2) d.y = .2 + .5 * abs(d.y); return d.normalize(); }; return [alto(f.clone().multiplyScalar(.8).addScaledVector(lat, c.s ? .6 : .3)), alto(f.clone().multiplyScalar(-.3).addScaledVector(lat, .95))]; };
  const cadeia = j => { const n = SEG[j]; if (/arm|hand|clav/.test(n)) { const a = SI['upperarm_' + n.slice(-1)]; return [SI.spine_03, a, a + 1, a + 2, -(a + 2)]; } if (perna(j)) { const a = SI['thigh_' + n.slice(-1)]; return [0, a, a + 1, a + 2, -(a + 2)]; } return [0, 1, 2, 3, 4, 5, -5]; };
  const marca = (x, X0, Y0, v, c, raio = 12) => { const r = v.rig, pt = i => { const p = i < 0 ? r.tip(-i, V()) : r.P[i].clone(); p.project(cam); return [X0 + (p.x * .5 + .5) * W, Y0 + (1 - (p.y * .5 + .5)) * H]; }; x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip(); x.strokeStyle = 'rgba(255,235,0,.6)'; x.lineWidth = 1.5; x.beginPath(); cadeia(c.j).forEach((i, k) => { const [a, b] = pt(i); k ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); const [a, b] = pt(c.j); x.strokeStyle = '#f22'; x.lineWidth = 2; x.beginPath(); x.arc(a, b, raio, 0, 7); x.stroke(); x.restore(); };
  const rot = (x, X0, Y0, t) => { x.fillStyle = '#000b'; x.fillRect(X0, Y0, W, 13); x.fillStyle = '#ff0'; x.font = '10px sans-serif'; x.fillText(t, X0 + 3, Y0 + 10); };
  const fp = () => { window.draw = true; st.cam.aspect = W / H; st.cam.updateProjectionMatrix(); const v = st.views[st.o?.human ?? 0]; if (v) v.b.hideHead(st.isFp() && st.cam.position.distanceTo(v.rig.P[5]) < .42 * v.px.headR / .11); st.r.render(st.scene, st.cam); };
  const R0 = c => (/^pele_(vira_)?ombro/.test(c.m) ? .8 : perna(c.j) ? 1.5 : centro(c.j) ? 1.6 : 1.25) * (o.zoom || 1);
  return { cam, tira, olha, rumos, marca, rot, fp, R0, CAP };
}
// ---------- dentro da página do teste: mede as cenas e fotografa os casos pedidos ----------
/** o: opções do film.mjs. Sem "cenas", mede a cena que o film.mjs já armou por "juntas" segundos.
    cenas: [{nome, seed, a, b, sa, sb, pre, t0, until, skip, entr, intro, juntas: segundos, fim: segundos depois do resultado (comemoração e veredito), banco: segundos de intervalo,
             ate: para quando st.ph for esse, juiz: mede o árbitro, cada: código rodado a cada quadro}] : cada cena começa uma luta nova (go), por isso não depende das outras.
    fotos: [{c: cena, n: quadro, i: corpo, s: lado, j: segmento, m: medida, tira}] casos a fotografar, com os números que a medição deu; fw, fh: tamanho de cada foto */
export async function rodar(o) {
  const st = window.st, T = THREE, J = new Juntas(o), res = {}, W = o.fw || 250, H = o.fh || 250, t0 = performance.now(), fotos = o.fotos ? o.fotos.map(c => ({ ...c })) : null, cenas = o.cenas || [{ ...o, nome: o.nome || '', pronta: 1 }];
  const step = () => { window.draw = false; st.frame(1 / 60); };
  const arma = async c => { await window.go({ human: 0, seed: c.seed, a: c.a ?? o.a, b: c.b ?? o.b, sa: c.sa ?? o.sa, sb: c.sb ?? o.sb, arena: c.arena || o.arena || 'gym', p0: c.p0, p1: c.p1, fo: c.fo, entr: c.entr, intro: c.intro, belt: c.belt, outfit: c.outfit || o.outfit }); const F = window.F; if (c.pre) await (new Function('F', 'st', 'return (async()=>{' + c.pre + '})()'))(F, st); if (c.t0) { let g = 0; while (F.t < c.t0 && g++ < 60 * 400 && !F.res) step(); } if (c.until) { const U = new Function('F', 'st', 'return ' + c.until); let g = 0; while (!U(F, st) && g++ < 60 * 200 && !F.res) step(); } if (c.skip) for (let i = 0; i < Math.round(c.skip * 60); i++) step(); };
  const corpos = c => { const L = []; st.views.forEach((v, i) => { if (v && v.b.root.visible) L.push([v, 'L' + i]); }); (st.walk || []).forEach((v, i) => { if (v && v.b.root.visible) L.push([v, 'E' + i]); }); if (c.juiz && st.ref?.b.root.visible) L.push([st.ref, 'juiz']); return L; };
  const acha = lab => lab === 'juiz' ? st.ref : lab[0] === 'E' ? st.walk[+lab[1]] : st.views[+lab[1]];
  const { cam, tira, olha, rumos, marca, rot, fp, R0, CAP } = ajuda(o, W, H), [FA, FD, FP] = o.filmeQ || [10, 8, 2]; /* filme: quadros antes, depois e passo */ const GH = Math.round(2 * W * 9 / 16); /* terceira fileira do filme: a câmera do jogo, um quadro sim e um não */
  const jogo = (x, X, Y, w, h) => { st.r.setSize(w, h, false); window.draw = true; st.cam.aspect = w / h; st.cam.updateProjectionMatrix(); const eu = st.views[st.o?.human ?? 0]; if (eu) eu.b.hideHead(st.isFp() && st.cam.position.distanceTo(eu.rig.P[5]) < 0.42 * eu.px.headR / 0.11); st.r.render(st.scene, st.cam); x.drawImage(st.c, X, Y, w, h); st.r.setSize(W, H, false); };
  if (fotos) { st.r.setSize(W, H, false); st.c.style.cssText = ''; for (const c of fotos) { c.qs = c.tira ? [c.n - 2, c.n - 1, c.n, c.n + 1, c.n + 2] : [c.n]; c.cv = document.createElement('canvas'); c.cv.width = W * (c.tira ? 8 : 4); c.cv.height = H; c.tela = c.cv.getContext('2d'); c.tela.fillStyle = '#333'; c.tela.fillRect(0, 0, c.cv.width, H); if (c.filme) { c.fq = []; for (let q = c.n - FA; q <= c.n + FD; q += FP) c.fq.push(q); c.fv = document.createElement('canvas'); c.fv.width = W * c.fq.length; c.fv.height = 2 * H + 28 + GH; c.fx = c.fv.getContext('2d'); c.fx.fillStyle = '#222'; c.fx.fillRect(0, 0, c.fv.width, c.fv.height); } } }
  const filma = (c, k, v, n, F) => { const x = c.fx, luta = c.i[0] === 'L', op = luta ? st.views.find(w => w && w !== v && w.b.root.visible) : null;
    if (!c.fc) { const a = v.rig.P[0], b = op && op.rig.P[0].distanceTo(a) < 2.4 ? op.rig.P[0] : null, t = b ? a.clone().add(b).multiplyScalar(.5) : a.clone(), d = b ? b.clone().sub(a).setY(0) : Z.clone().applyQuaternion(v.rig.W[0]).setY(0); if (d.length() < .2) d.set(0, 0, 1); d.normalize(); const ch = t.y < .6; c.fc = { t: t.setY(ch ? .38 : 1.0), s: V(d.z, 0, -d.x), R: (ch ? 2.5 : 3.0) * (o.zoom || 1), y: ch ? 1.15 : 1.35 }; }
    [1, -1].forEach((sg, l) => { cam.position.copy(c.fc.t).addScaledVector(c.fc.s, sg * c.fc.R).setY(c.fc.y); cam.up.set(0, 1, 0); cam.lookAt(c.fc.t); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); tira(cam, luta ? null : v); const X0 = k * W, Y0 = 28 + l * H; x.drawImage(st.c, X0, Y0, W, H); marca(x, X0, Y0, v, c, 7); if (!l) rot(x, X0, Y0, `${n}${n === c.n ? ' <<<' : ''} t${F.t.toFixed(2)} A ${ato(F.f[0])} B ${ato(F.f[1])}`.slice(0, Math.floor(W / 5.2))); }); if (k % 2 === 0 && (k + 1) * W < c.fv.width) { const X0 = k * W, Y0 = 28 + 2 * H; jogo(x, X0, Y0, 2 * W, GH); rot(x, X0, Y0, `${n}${n === c.n ? ' <<<' : ''} ` + (st.inEye() ? 'tela de quem joga (1ª pessoa)' : 'tela de quem joga (câmera de fora)')); } c.fpronto = 1; };
  const fotografa = (ci, n, F) => { for (const c of fotos) { if ((c.c || 0) !== ci) continue; const v = acha(c.i); if (!v) continue; if (c.filme) { const kf = c.fq.indexOf(n); if (kf >= 0) filma(c, kf, v, n, F); } const k = c.qs.indexOf(n); if (k < 0) continue; const x = c.tela, P = v.rig.P[c.j].clone(); if (!c.d) { c.d = rumos(v, c); c.P = P.clone(); }
    const um = (X0, alvo, d, R, so, t) => { olha(alvo, d, R); tira(cam, so); x.drawImage(st.c, X0, 0, W, H); marca(x, X0, 0, v, c); rot(x, X0, 0, t); };
    if (c.tira) um(k * W, c.P, c.d[0], R0(c), v, `quadro ${n}${n === c.n ? ' <<<' : ''}`);
    if (n === c.n) { const X0 = c.tira ? 5 * W : 0, me = medir(v, J.lim).L.find(q => q.m === c.m && q.s === c.s); c.agora = me ? +me.v.toFixed(2) : null; c.ctx = contexto(F, st); c.pronto = 1; const op = st.views.find(w => w && w !== v && w.b.root.visible), meio = op ? P.clone().lerp(v.rig.P[3].clone().lerp(op.rig.P[3], .5), .6) : P;
      um(X0, meio, c.d[0], 2.6, null, 'os dois'); if (!c.tira) um(X0 + W, P, c.d[0], R0(c), v, 'só ele, de perto'); um(X0 + (c.tira ? W : 2 * W), P, c.d[1], R0(c), v, 'outro ângulo');
      const XF = X0 + (c.tira ? 2 * W : 3 * W); fp(); x.drawImage(st.c, XF, 0, W, H); rot(x, XF, 0, st.inEye() ? 'tela de quem joga (1ª pessoa)' : 'tela de quem joga (câmera de fora)'); } } };
  // ---- laço ----
  const paradas = [];
  for (let ci = 0; ci < cenas.length; ci++) {
    const c = cenas[ci], fs = fotos ? fotos.filter(f => (f.c || 0) === ci) : null; if (fotos && !fs.length) continue; if (!c.pronta) await arma(c); J.H.clear(); J.cena = [ci, c.nome || '']; J.ph = undefined; J.corte = 0; const F = window.F, max = fotos ? Math.max(...fs.map(f => f.n + (f.filme ? FD : 0))) + 3 : Math.round((c.juntas || 10) * 60), cada = c.cada ? new Function('F', 'st', c.cada) : null, seg0 = J.seg; let g = 0, fimT = 0, bancoT = 0, parou = '';
    while (g < max) {
      if (cada) cada(F, st); step(); g++;
      if (F.res && !c.fim) { parou = 'fim de luta'; break; } if (F.res && c.fim) { fimT += 1 / 60; if (fimT > c.fim) { parou = 'fim de luta + ' + c.fim + ' s'; break; } }
      if (F.brk) { if (c.banco && bancoT < c.banco) bancoT += 1 / 60; else { bancoT = 0; F.nextRound(); st.resume(); continue; } }
      if (c.ate && st.ph === c.ate) { parou = 'chegou em ' + c.ate; break; }
      if (st.ph !== 'break' || c.banco) J.frame(F, st, corpos(c), 1 / 60, g);
      if (fotos) fotografa(ci, g, F);
      if (g % 120 === 0) await new Promise(r => setTimeout(r, 0)); if (performance.now() - t0 > (o.max || 500) * 1000) { parou = 'tempo do relógio'; break; }
    }
    if (fotos) for (const f of fs) if (f.tira && f.pronto) { const q = (J.top[f.m] || []).find(x => x.c === ci && x.i === f.i && x.s === f.s && abs(x.n - f.n) <= 1); f.agora = q ? q.v : null; }
    paradas.push(`${c.nome || 'cena'}: ${(J.seg - seg0).toFixed(1)} s${parou ? ' (' + parou + ')' : ''}`); if (parou === 'tempo do relógio') break;
  }
  const D = J.dados(); D.de = o.de || ''; D.cenas = cenas.map(c => c.nome || ''); D.paradas = paradas; res.jj = JSON.stringify(D); res.jrep = `medido ${J.seg.toFixed(1)} s em ${((performance.now() - t0) / 1000).toFixed(0)} s de relógio | ${paradas.join(' | ')}\n` + (o.calado || fotos ? '' : J.texto());
  if (fotos) { const ok = fotos.filter(c => c.pronto), RH = H + CAP, per = o.linhas || 8, pos = [], idx = []; let px = 0, py = 0; for (const c of ok) { const w = c.tira ? 8 : 4; if (px + w > 8) { px = 0; py++; } pos.push([px, py]); px += w; if (px >= 8) { px = 0; py++; } } const rows = py + (px ? 1 : 0); res.jfotos = [];
    for (let s = 0; s * per < rows; s++) { const cv = document.createElement('canvas'), nr = Math.min(per, rows - s * per); cv.width = 8 * W; cv.height = nr * RH; const x = cv.getContext('2d'); x.fillStyle = '#222'; x.fillRect(0, 0, cv.width, cv.height);
      ok.forEach((c, i) => { const [qx, qy] = pos[i]; if (qy < s * per || qy >= (s + 1) * per) return; const X0 = qx * W, Y0 = (qy - s * per) * RH, w = (c.tira ? 8 : 4) * W, igual = c.v === undefined || (c.agora !== null && abs(c.agora - c.v) < .51); x.drawImage(c.cv, X0, Y0 + CAP); x.fillStyle = '#000'; x.fillRect(X0, Y0, w, CAP); x.fillStyle = '#fff'; x.font = '11px sans-serif';
        const l1 = c.v === undefined ? `${i + 1}. ${c.m}: ${MED[c.m]?.[1] || ''} | ${c.i}${c.s ? ' lado ' + c.s : ''} | ${c.agora === null ? 'dentro do limite neste quadro' : c.agora + (MED[c.m]?.[2] || '')}` : `${i + 1}. ${c.m}: ${MED[c.m]?.[1] || ''} | ${c.i}${c.s ? ' lado ' + c.s : ''} | ${c.v}${MED[c.m]?.[2] || ''}${c.lim !== undefined ? ' (limite ' + c.lim + ')' : ''}, passa ${c.e}${c.x ? ', ' + c.x : ''}${c.ct ? ', contato empurrou ' + c.ct + 'cm' : ''}${igual ? '' : ' | NA FOTO: ' + (c.agora ?? 'dentro do limite')}`, l2 = `${c.cn || ''} quadro ${c.n} | ${c.k || ''} | ${c.ctx}`; x.fillText(l1.slice(0, c.tira ? 330 : 165), X0 + 4, Y0 + 12); x.fillStyle = '#bcd'; x.fillText(l2.slice(0, c.tira ? 330 : 165), X0 + 4, Y0 + 25);
        idx.push({ k: i + 1, m: c.m, i: c.i, s: c.s, c: c.c || 0, cn: c.cn || '', n: c.n, v: c.v, e: c.e, agora: c.agora, igual, est: c.k, ctx: c.ctx, folha: s + 1, caixa: [X0, Y0, w, RH], filme: c.fpronto ? i + 1 : 0, l1, l2 }); });
      res.jfotos.push(cv.toDataURL('image/jpeg', .86)); }
    res.jfilmes = []; ok.forEach((c, i) => { if (!c.fpronto) return; const x = c.fx, q = idx.find(e => e.k === i + 1) || {}; x.fillStyle = '#000'; x.fillRect(0, 0, c.fv.width, 28); x.fillStyle = '#fff'; x.font = '11px sans-serif'; x.fillText((q.l1 || '').slice(0, Math.floor(c.fv.width / 5.6)), 4, 12); x.fillStyle = '#bcd'; x.fillText(('FILME de corpo inteiro, dos dois lados | ' + (q.l2 || '')).slice(0, Math.floor(c.fv.width / 5.6)), 4, 25); res.jfilmes.push([i + 1, c.fv.toDataURL('image/jpeg', .86)]); });
    res.jidx = JSON.stringify(idx); res.jrep += '\nFOTOS (folha, caixa x y l a)\n' + idx.map(q => `${q.k}. folha ${q.folha} [${q.caixa}] ${q.m} ${q.i}${q.s ? ' ' + q.s : ''} ${q.cn} quadro ${q.n}: medido ${q.v}, na foto ${q.agora}${q.igual ? '' : '  <<< DIFERENTE'} | ${q.est} | ${q.ctx}`).join('\n'); }
  return res;
}

// ---------- prova na página: poses impossíveis montadas de propósito no corpo de verdade (só na memória do teste; o jogo não muda) ----------
/** uso: node tests/film.mjs saida '{"n":0,"prova":1}' : devolve o texto (OK ou ERRO por pose) e uma folha de fotos. A guarda sem mexer tem de dar zero */
export async function prova(o) {
  const st = window.st, T = THREE, v = st.views[0], r = v.rig, W = o.fw || 240, H = o.fh || 240, D = Math.PI / 180, { cam, tira, olha, rumos, marca, rot, R0 } = ajuda(o, W, H), out = [];
  const Q = (x, y, z, a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), a * D), g = { l: 1, r: -1 }, dobra = (s, a) => Q(0, 1, 0, -g[s] * a), baixo = s => Q(0, 0, 1, -g[s] * 90);
  window.F.ctl = [null, null]; for (let i = 0; i < 90; i++) { window.draw = false; st.frame(1 / 60); }
  const fi = fixI(r), c0 = r.W.map((q, i) => q.clone().multiply(fi[i])), loc = {}, hip0 = r.hip.clone(), W0 = r.W.map(q => q.clone()); SEG.forEach((n, i) => { loc[n] = PARENT[i] < 0 ? c0[i].clone() : c0[PARENT[i]].clone().invert().multiply(c0[i]); });
  const poe = over => { const c = []; SEG.forEach((n, i) => { const l = over[n] || loc[n]; c[i] = PARENT[i] < 0 ? l.clone() : c[PARENT[i]].clone().multiply(l); r.W[i].copy(c[i]).multiply(r.fix[i]); }); r.hip.copy(hip0); r.fk(); };
  const mao = (s, alvo) => { poe({}); r.limb(SI['upperarm_' + s], alvo, r.P[SI['upperarm_' + s]].clone().add(new T.Vector3(g[s] * .3, -.3, -.1))); };
  const L = [
    ['guarda como o jogo deixou (tem de dar zero)', () => poe({}), null, SI.spine_03, ''],
    ['cotovelo esquerdo dobrando 60 ao contrário', () => poe({ lowerarm_l: dobra('l', -60) }), 'cot_avesso', SI.lowerarm_l, 'l'],
    ['cotovelo direito dobrando 45 para o lado', () => poe({ lowerarm_r: Q(0, 0, 1, 45) }), 'cot_lado', SI.lowerarm_r, 'r'],
    ['braço esquerdo solto com o cotovelo virado para a frente', () => poe({ upperarm_l: baixo('l').multiply(Q(1, 0, 0, 180)), lowerarm_l: dobra('l', 60) }), 'ombro_gira', SI.lowerarm_l, 'l'],
    ['braço direito reto para trás', () => poe({ upperarm_r: Q(0, 1, 0, -90), lowerarm_r: dobra('r', 15) }), 'ombro_tras', SI.upperarm_r, 'r'],
    ['braço esquerdo girado 170 para fora no próprio eixo', () => poe({ upperarm_l: loc.upperarm_l.clone().multiply(Q(1, 0, 0, 170)) }), 'ombro_gira', SI.lowerarm_l, 'l'],
    ['braço direito girado 150 para dentro no próprio eixo', () => poe({ upperarm_r: loc.upperarm_r.clone().multiply(Q(1, 0, 0, 150)) }), 'ombro_gira', SI.lowerarm_r, 'r'],
    ['mão esquerda girada 160 no antebraço', () => poe({ hand_l: Q(1, 0, 0, 160) }), 'ante_gira', SI.hand_l, 'l'],
    ['punho direito dobrado 100 para as costas da mão', () => poe({ hand_r: Q(0, 0, 1, -100) }), 'punho_dobra', SI.hand_r, 'r'],
    ['joelho esquerdo dobrando 45 para a frente', () => poe({ calf_l: Q(1, 0, 0, -45) }), 'joe_avesso', SI.calf_l, 'l'],
    ['joelho direito dobrando 35 para o lado', () => poe({ calf_r: Q(0, 0, 1, 35) }), 'joe_lado', SI.calf_r, 'r'],
    ['coxa esquerda girada 100 para fora', () => poe({ thigh_l: loc.thigh_l.clone().multiply(Q(0, 1, 0, 100)) }), 'quad_gira', SI.calf_l, 'l'],
    ['perna esquerda aberta 120 de lado', () => poe({ thigh_l: Q(0, 0, 1, 120) }), 'quad_abre', SI.thigh_l, 'l'],
    ['pé direito virado 90 para fora', () => poe({ foot_r: Q(0, 1, 0, -90) }), 'pe_vira', SI.foot_r, 'r'],
    ['cabeça virada 130', () => poe({ neck_01: Q(0, 1, 0, 65), head: Q(0, 1, 0, 65) }), 'pesc_gira', SI.head, ''],
    ['pescoço quebrado 100 para trás', () => poe({ neck_01: Q(1, 0, 0, -50), head: Q(1, 0, 0, -50) }), 'pesc_tras', SI.neck_01, ''],
    ['tronco torcido 100', () => poe({ spine_01: Q(0, 1, 0, 34), spine_02: Q(0, 1, 0, 33), spine_03: Q(0, 1, 0, 33) }), 'col_gira', SI.spine_02, ''],
    ['mão direita dentro do peito', () => mao('r', r.P[SI.spine_03].clone().lerp(r.P[SI.spine_02], .5)), 'eu_tronco', SI.lowerarm_r, 'r'],
    ['mão esquerda dentro da cabeça', () => mao('l', r.P[SI.head].clone().add(new T.Vector3(0, .09, .02))), 'eu_cabeca', SI.lowerarm_l, 'l'],
  ];
  st.r.setSize(W, H, false); st.c.style.cssText = ''; const C = 3, cv = document.createElement('canvas'); cv.width = 2 * W * C; cv.height = Math.ceil(L.length / C) * (H + 16); const x = cv.getContext('2d'); x.fillStyle = '#222'; x.fillRect(0, 0, cv.width, cv.height); let erros = 0;
  L.forEach(([nome, faz, quer, j, s], k) => { faz(); const R = medir(v).L.filter(c => MED[c.m][0] !== 'aviso'), tem = R.find(c => c.m === quer && c.s === s), ok = quer ? !!tem : !R.length; if (!ok) erros++; out.push(`${ok ? 'OK  ' : 'ERRO'} ${nome.padEnd(58)} acusou: ${R.map(c => `${c.m}${c.s ? '_' + c.s : ''} +${c.e.toFixed(0)}`).join(', ') || 'nada'}`);
    if (!quer) { const V2 = medir(v).val; out.push('     valores: ' + ['ombro_gira_l', 'ombro_gira_r', 'pele_ombro_l', 'pele_ombro_r', 'cot_l', 'cot_r', 'cot_torce_l', 'ante_l', 'ante_r', 'quad_abre_l', 'quad_gira_l', 'quad_gira_r', 'joe_l', 'joe_gira_l', 'pe_vira_l', 'pe_vira_r', 'col_frente', 'pesc_frente'].map(k => `${k} ${V2[k].toFixed(0)}`).join(', ')); }
    r.apply(); const c = { j, s, m: quer || '' }, d = rumos(v, c), X0 = (k % C) * 2 * W, Y0 = Math.floor(k / C) * (H + 16); [0, 1].forEach(a => { olha(r.P[j], d[a], R0(c) * 1.25); tira(cam, v); x.drawImage(st.c, X0 + a * W, Y0 + 16, W, H); marca(x, X0 + a * W, Y0 + 16, v, c); }); x.fillStyle = ok ? '#040' : '#800'; x.fillRect(X0, Y0, 2 * W, 16); x.fillStyle = '#fff'; x.font = '11px sans-serif'; x.fillText(`${ok ? 'acusou' : 'NÃO ACUSOU'}: ${nome}`.slice(0, 84), X0 + 4, Y0 + 12); void rot; });
  r.W.forEach((q, i) => q.copy(W0[i])); r.hip.copy(hip0); r.fk(); r.apply();
  return { jrep: out.join('\n') + (erros ? `\n${erros} ERRO(S)` : '\ntudo OK: o medidor acusa cada pose impossível e não acusa a guarda'), jfotos: [cv.toDataURL('image/jpeg', .88)], jidx: '[]' };
}
