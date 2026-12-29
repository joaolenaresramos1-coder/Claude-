// Narração curta: texto na tela e, nos momentos grandes, a voz do locutor. O resultado de cada golpe não vira legenda: só o golpe muito forte ganha a voz.
import { STR, POS, SUBS } from '../sim/data.js';
const P = a => a[Math.random() * a.length | 0], art = n => (/ada$|ada no|ada na|elada/i.test(n) ? 'a ' : 'o ') + n.toLowerCase();
/** legenda escrita: só o que muda a luta, e a luta parada */
const L = {
  rock: ['{b} BALANÇOU! {a} vai atrás!', '{b} está com as pernas moles!', 'Abalado! {b} precisa se segurar!'], kd: ['CAIU! {b} foi para a lona!', 'QUE GOLPE! {b} no chão!'], td: ['{a} levou para o chão!', 'Queda bonita de {a}.', '{a} derruba {b}.'], cut: ['Abriu um corte em {b}: {l}.', 'Tem sangue. {b} está com um corte {n} {l}.'], esc: ['{a} escapou da finalização!', 'Saiu! {a} respira de novo.'], idle: ['Os dois se estudam.', 'Distância longa, ninguém quer errar.', 'A torcida pede mais ação.', '{a} mexe os pés e procura a brecha.', '{b} troca a guarda e pensa no próximo passo.']
};
/** golpe muito forte: só a voz do locutor, nada escrito */
const V = { big: ['{g} de {a} entrou limpo!', 'Que pancada de {a}!', '{b} sentiu {g}!', '{a} acertou em cheio!'], cnt: ['No contragolpe! {a} leu tudo!', '{a} esperou e respondeu com {g}!'], leg: ['{g} de {a} machuca a perna de {b}.', 'Mais um na perna. {b} já pisa diferente.', 'A canela de {a} estala na coxa.'], body: ['{g}! Isso cobra lá na frente.' /* o nome do golpe já diz "no corpo" */, '{a} investe no corpo de {b}.', '{b} dobrou com o golpe no corpo.'] };
/** ajusta o texto quando se fala de uma mulher */
export const ela = (t, f) => f ? t.replace(/\bele\b/g, 'ela').replace(/\bEle\b/g, 'Ela').replace(/\bdele\b/g, 'dela').replace(/Abalado/g, 'Abalada').replace(/\b([Oo]|[Dd]o|[Nn]o|[Pp]elo|[Aa]o) rival\b/g, (_, a) => ({ ao: 'à', Ao: 'À' }[a] || a.slice(0, -1) + { o: 'a', O: 'A' }[a.at(-1)]) + ' rival') : t;
export class Calls {
  constructor(F, put, say) { this.F = F; this.put = put; this.voice = say; this.t = 0; this.vt = 0; this.n = [0, 1].map(i => F.f[i].def.short || F.f[i].def.name.split(' ').pop()); }
  /** sorteia uma frase da lista e põe os nomes no lugar */
  txt(a, x) { return ela(P(a).replace(/\{(\w)\}/g, (_, c) => x[c] ?? '').replace(/\.\.$/, '.').replace(/^./, c => c.toUpperCase()), this.F.f[0].def.g === 'f'); }
  line(k, x, pr = 1, voice) { if (this.t > 0 && pr <= this.pr) return; const t = this.txt(L[k], x); this.put(t); this.pr = pr; this.t = 2.2 + pr * .5; if (voice) this.voice(t, { cut: pr > 3, rate: 1.12 }); }
  /** só a voz, sem legenda. Não fala por cima de um momento maior, nem de novo logo depois de outro golpe forte */
  shout(k, x) { if (this.vt > 0 || (this.t > 0 && this.pr > 2)) return; this.vt = 3.2; this.voice(this.txt(V[k], x), { rate: 1.12 }); }
  tick(dt) { this.t -= dt; this.vt -= dt; if (this.t < -7 && this.F.mode === 'stand' && !this.F.res) { this.line('idle', { a: this.n[0], b: this.n[1] }, 0); } }
  on(e) {
    const n = this.n, A = n[e.f], B = n[e.o ?? 1 - e.f], x = { a: A, b: B }; if (e.s && STR[e.s]) x.g = art(STR[e.s].n);
    switch (e.type) {
      // golpe que pega, para na guarda ou é esquivado não vira legenda. Só zera a espera da frase de luta parada, e o muito forte ganha a voz
      case 'hit': this.t = Math.max(this.t, 0); if (e.why !== 'block' && e.dm > 9) this.shout(e.cnt ? 'cnt' : e.tgt === 'leg' ? 'leg' : e.tgt === 'body' ? 'body' : 'big', x); break;
      case 'miss': if (e.why === 'slip') this.t = Math.max(this.t, 0); break;
      // queda defendida e passagem barrada no chão também não viram legenda (pedido do dono): quem conta é o corpo, o som (stage.js) e a vibração (pad.js)
      case 'stuff': case 'deny': this.t = Math.max(this.t, 0); break;
      case 'rock': this.line('rock', { a: n[1 - e.o], b: n[e.o] }, 3, 1); break; case 'kd': this.line('kd', x, 4, 1); break; case 'td': this.line('td', { a: A, b: n[1 - e.f] }, 3, 1); break; case 'cut': this.line('cut', { b: n[e.o], n: /^boc/.test(e.loc) ? 'na' : 'no', l: e.loc.replace('esq.', /bochecha/.test(e.loc) ? 'esquerda' : 'esquerdo').replace('dir.', /bochecha/.test(e.loc) ? 'direita' : 'direito') }, 3); break; case 'subEsc': this.line('esc', { a: A }, 3, 1); break;
      case 'sub': this.t = 0; this.put(`${SUBS[e.id].n} encaixando! ${A} aperta!`); this.voice(`${SUBS[e.id].n}! ${A} aperta!`, { cut: 1, rate: 1.15 }); this.t = 4; this.pr = 4; break; case 'trans': if (POS[e.to]) { this.put(`${A}: ${e.n.toLowerCase()}.`); this.t = 2.4; this.pr = 2; } break; case 'refStand': this.put('O árbitro manda levantar.'); this.t = 2.5; this.pr = 2; break; case 'refBreak': this.put('O árbitro separa os dois.'); this.t = 2.5; this.pr = 2; break;
    }
  }
}
const OR = { KO: 'nocaute', TKO: 'nocaute técnico', SUB: 'finalização', DEC: 'decisão' };
export const how = r => r.method === 'DEC' ? 'Decisão ' + (r.detail === 'Empate' ? 'dos juízes' : r.detail) : r.method === 'SUB' ? 'Finalização: ' + r.detail.toLowerCase() : (r.method === 'KO' ? 'Nocaute' : 'Nocaute técnico') + (r.detail && !/^nocaute( técnico)?$/i.test(r.detail) ? ': ' + r.detail.toLowerCase() : ''); /* sem repetir a palavra quando o detalhe é só o nome do método */ export const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/** fala da apresentação: o azul é chamado primeiro e o vermelho por último. d.corner ('r' ou 'b') vem do palco; sem ele vale o índice (0 = vermelho). Curta, para caber nos 3,5 s de cada um: cartel, altura e peso ficam na faixa da tela */
export const intro = (d, i) => `${(d.corner ? d.corner === 'r' : !i) ? 'E no córner vermelho' : 'No córner azul'}... ${d.nick ? d.nick + '... ' : ''}${d.name}!`;
export const winner = (d, r) => r.w < 0 ? 'Senhoras e senhores, empate!' : `${d.g === 'f' ? 'A vencedora' : 'O vencedor'}, por ${OR[r.method]}${r.method === 'SUB' ? ', ' + r.detail : ''}, no ${r.round}º round... ${d.name}!`;
