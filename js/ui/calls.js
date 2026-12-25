// Narração curta: texto na tela e, nos momentos grandes, a voz do locutor.
import { STR, POS, SUBS } from '../sim/data.js';
const P = a => a[Math.random() * a.length | 0], art = n => (/ada$|ada no|ada na|elada/i.test(n) ? 'a ' : 'o ') + n.toLowerCase();
const L = {
  big: ['{g} de {a} entrou limpo!', 'Que pancada de {a}!', '{b} sentiu {g}!', '{a} acertou em cheio!'], cnt: ['No contragolpe! {a} leu tudo!', '{a} esperou e respondeu com {g}!'], leg: ['{g} de {a} machuca a perna de {b}.', 'Mais um na perna. {b} já pisa diferente.', 'A canela de {a} estala na coxa.'], body: ['{g} no corpo! Isso cobra lá na frente.', '{a} investe no corpo de {b}.', '{b} dobrou com o golpe no corpo.'], block: ['{b} bloqueou bem.', 'Guarda firme de {b}.'], slip: ['Bonita esquiva de {b}!', '{b} saiu na hora certa.', 'Passou no vazio.'], rock: ['{b} BALANÇOU! {a} vai atrás!', '{b} está com as pernas moles!', 'Abalado! {b} precisa se segurar!'], kd: ['CAIU! {b} foi para a lona!', 'QUE GOLPE! {b} no chão!'], td: ['{a} levou para o chão!', 'Queda bonita de {a}.', '{a} derruba {b}.'], stuff: ['{b} defendeu a queda.', 'Não caiu! {b} segura em pé.'], cut: ['Abriu um corte em {b}: {l}.', 'Tem sangue. {b} está com um corte {n} {l}.'], esc: ['{a} escapou da finalização!', 'Saiu! {a} respira de novo.'], deny: ['{a} não deixou passar.', 'Defesa firme de {a} no chão.'], leg2: ['{b} está mancando.'], idle: ['Os dois se estudam.', 'Distância longa, ninguém quer errar.', 'A torcida pede mais ação.', '{a} mexe os pés e procura a brecha.', '{b} troca a guarda e pensa no próximo passo.']
};
/** ajusta o texto quando se fala de uma mulher */
export const ela = (t, f) => f ? t.replace(/\bele\b/g, 'ela').replace(/\bEle\b/g, 'Ela').replace(/\bdele\b/g, 'dela').replace(/Abalado/g, 'Abalada').replace(/\b([Oo]|[Dd]o|[Nn]o|[Pp]elo|[Aa]o) rival\b/g, (_, a) => ({ ao: 'à', Ao: 'À' }[a] || a.slice(0, -1) + { o: 'a', O: 'A' }[a.at(-1)]) + ' rival') : t;
export class Calls {
  constructor(F, put, say) { this.F = F; this.put = put; this.voice = say; this.t = 0; this.n = [0, 1].map(i => F.f[i].def.short || F.f[i].def.name.split(' ').pop()); }
  line(k, x, pr = 1, voice) { if (this.t > 0 && pr <= this.pr) return; const t = ela(P(L[k]).replace(/\{(\w)\}/g, (_, c) => x[c] ?? '').replace(/\.\.$/, '.').replace(/^./, c => c.toUpperCase()), this.F.f[0].def.g === 'f'); this.put(t); this.pr = pr; this.t = 2.2 + pr * .5; if (voice) this.voice(t, { cut: pr > 3, rate: 1.12 }); }
  tick(dt) { this.t -= dt; if (this.t < -7 && this.F.mode === 'stand' && !this.F.res) { this.line('idle', { a: this.n[0], b: this.n[1] }, 0); } }
  on(e) {
    const n = this.n, A = n[e.f], B = n[e.o ?? 1 - e.f], x = { a: A, b: B }; if (e.s && STR[e.s]) x.g = art(STR[e.s].n);
    switch (e.type) {
      case 'hit': if (e.why === 'block') { if (Math.random() < .12) this.line('block', x, 1); } else if (e.dm > 5.5) this.line(e.cnt ? 'cnt' : e.tgt === 'leg' ? 'leg' : e.tgt === 'body' ? 'body' : 'big', x, 2, e.dm > 9); else if (e.dm > 3 && Math.random() < .3) this.line(e.tgt === 'leg' ? 'leg' : e.tgt === 'body' ? 'body' : 'big', x, 1); break;
      case 'miss': if (e.why === 'slip' && Math.random() < .35) this.line('slip', x, 1); break;
      case 'rock': this.line('rock', { a: n[1 - e.o], b: n[e.o] }, 3, 1); break; case 'kd': this.line('kd', x, 4, 1); break; case 'td': this.line('td', { a: A, b: n[1 - e.f] }, 3, 1); break; case 'stuff': this.line('stuff', { a: A, b: n[e.o] }, 2); break; case 'cut': this.line('cut', { b: n[e.o], n: /^boc/.test(e.loc) ? 'na' : 'no', l: e.loc.replace('esq.', /bochecha/.test(e.loc) ? 'esquerda' : 'esquerdo').replace('dir.', /bochecha/.test(e.loc) ? 'direita' : 'direito') }, 3); break; case 'subEsc': this.line('esc', { a: A }, 3, 1); break; case 'deny': this.line('deny', { a: A }, 2); break;
      case 'sub': this.t = 0; this.put(`${SUBS[e.id].n} encaixando! ${A} aperta!`); this.voice(`${SUBS[e.id].n}! ${A} aperta!`, { cut: 1, rate: 1.15 }); this.t = 4; this.pr = 4; break; case 'trans': if (POS[e.to]) { this.put(`${A}: ${e.n.toLowerCase()}.`); this.t = 2.4; this.pr = 2; } break; case 'refStand': this.put('O árbitro manda levantar.'); this.t = 2.5; this.pr = 2; break; case 'refBreak': this.put('O árbitro separa os dois.'); this.t = 2.5; this.pr = 2; break;
    }
  }
}
const OR = { KO: 'nocaute', TKO: 'nocaute técnico', SUB: 'finalização', DEC: 'decisão' };
export const how = r => r.method === 'DEC' ? 'Decisão ' + (r.detail === 'Empate' ? 'dos juízes' : r.detail) : r.method === 'SUB' ? 'Finalização: ' + r.detail.toLowerCase() : (r.method === 'KO' ? 'Nocaute' : 'Nocaute técnico') + (r.detail ? ': ' + r.detail.toLowerCase() : ''); export const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const intro = (d, i) => `${i ? 'E no córner azul' : 'No córner vermelho'}, com ${d.w ?? 0} vitórias e ${d.l ?? 0} derrotas, pesando ${Math.round(d.kg)} quilos... ${d.nick ? d.nick + '... ' : ''}${d.name}!`;
export const winner = (d, r) => r.w < 0 ? 'Senhoras e senhores, empate!' : `${d.g === 'f' ? 'A vencedora' : 'O vencedor'}, por ${OR[r.method]}${r.method === 'SUB' ? ', ' + r.detail : ''}, no ${r.round}º round... ${d.name}!`;
