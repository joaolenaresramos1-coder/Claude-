// Entrevista no centro da grade, logo depois de uma luta jogada na carreira. A cena é de js/gfx/interview.js (st.talk); aqui ficam o painel de baixo
// (pergunta, três respostas, reação e o que mudou) e a regra: cada resposta entra com Career.answer uma vez só, sai da fila e é salva na hora.
// Fechar o jogo no meio e voltar abre a entrevista do estúdio (tela 'press' de career.js) com as perguntas que sobraram na fila (c.q).
import { Career } from '../world/career.js'; import { tomDe } from '../gfx/interview.js'; import { esc, num, $ } from './app.js'; import { ela } from './calls.js'; import { SFX } from '../core/audio.js';
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
/** o que Career.answer mudou de verdade, em uma linha */
const fx = x => { const e = Object.fromEntries(Object.entries(x || {}).map(([k, v]) => [k, Math.round(v)])), N = [['hype', 'Fama'], ['morale', 'Moral'], ['fans', 'Fãs'], ['heat', 'Rivalidade'], ['ol', 'Olheiro']].filter(([k]) => e[k]); return N.map(([k, n]) => `<span class="${e[k] > 0 ? 'up' : 'dn'}">${n} ${e[k] > 0 ? '+' : ''}${num(e[k])}</span>`).join(' '); };
/**
 * roda a entrevista na arena da luta que acabou de terminar. Devolve uma promessa: 1 quando a pessoa respondeu tudo, 0 quando a cena não pôde ser montada
 * (aí as perguntas continuam na fila e saem no estúdio). Se a luta for desmontada no meio (app.leaveBout), a promessa não se resolve: quem desmontou já seguiu em frente.
 * app, w: mundo da carreira, F: a luta, save: grava a carreira
 */
export function entrevista(app, w, F, save) {
  return new Promise(fim => {
    const st = app.st, c = w.c, me = w.f[c.id], el = t => ela(t, me.g === 'f'); if (!c.q?.length || !F?.res || st.mode !== 'match' || st.F !== F) return fim(0);
    let vivo = 1, i = 0, r = null, t0 = 0, iv = null, m = c.q.length; /* m: perguntas que faltam */ const n = m; try { iv = st.talk({ i: 0, onEnd: () => { if (vivo) { vivo = 0; app.over.onclick = null; } }, onReact: () => mostra() }); /* a reação escrita aparece na hora em que a torcida reage */ } catch (e) { console.error(e); try { st.iv?.end(); } catch { /* já saiu */ } st.iv = null; } if (!iv) return fim(0);
    const mostra = () => { if (r && !r.ja) { r.ja = 1; $('.iv-r', app.over)?.classList.add('ja'); } };
    const ask = () => { const q = c.q[0], t = el(q.q); iv.ask(cl(1.2 + t.length * .05, 1.8, 4.2), i === 0); app.voice.say(t, { rate: 1.02, pitch: .9, cut: 1 }); t0 = performance.now(); };
    const draw = () => {
      const q = c.q?.[0], B = r ? `<div class="iv-s"><div><p class="iv-t">“${esc(el(r.t))}”</p><div class="iv-r${r.ja ? ' ja' : ''}"><p class="note k">${esc(el(r.r))}</p><p class="iv-fx">${fx(r.x)}</p></div></div><button class="btn r w" data-z="ok">${m ? 'Próxima pergunta' : 'Sair da grade'}</button></div>`
        : `<h2 class="iv-q">${esc(el(q.q))}</h2><div class="iv-a">${q.a.map((a, j) => `<button class="act" data-z="a:${j}"><b>“${esc(el(a.t))}”</b></button>`).join('')}</div>`;
      app.over.innerHTML = `<div class="res iv" data-pg="${i}${r ? 'r' : ''}"><section class="panel" role="dialog" aria-label="Entrevista ${i}${r ? 'r' : ''}"><p class="iv-h"><b>Entrevista na grade</b><span>${r ? 'Você disse' : `Pergunta ${i + 1} de ${n}`}</span></p>${B}</section></div>`; st.side = $('.res .panel', app.over); $('[data-z]', app.over)?.focus({ preventScroll: true });
    };
    app.over.onclick = e => {
      const b = e.target.closest('[data-z]'); if (!b || !vivo) return; const [k, v] = b.dataset.z.split(':'), now = e.timeStamp > 0 ? e.timeStamp : performance.now(); /* a hora em que o dedo tocou, não a hora em que a página conseguiu atender: num aparelho engasgado o segundo toque de um toque duplo chega atrasado */
      if (k === 'a' && !r) { if (now - t0 < 450) return; /* o toque que fechou a tela anterior não responde por engano */ const a = c.q[0].a[+v]; if (!a) return; const x = Career.answer(w, a.e), riv = a.e.call && w.f[a.e.call]?.look; c.q.shift(); m = c.q.length; if (!m) { if (!c.next) Career.afterCall(w); c.q = null; } /* a última resposta já fecha a conta: fechar o jogo na tela da reação não perde a proposta do rival nem deixa a fila presa */ save(); app.voice.stop(); SFX.ui(); if (riv) iv.rival(riv, a.e.call === c.last?.op); /* o desafiado aparece na beira da grade; se é o rival desta luta, ele já está ali dentro e responde de onde está */ r = { ...a, x, t1: now }; iv.answer(tomDe(a, x), cl(1.5 + el(a.t).length * .04, 2.2, 3.8)); draw(); }
      else if (k === 'ok' && r) {
        const u = now - r.t1; if (u < 700) return; /* o segundo toque de um toque duplo cai em cima deste botão: não pula a reação */
        if (!r.ja) { mostra(); r.t1 = now - 250; return; } /* seguiu antes de a torcida reagir: a reação e o que mudou aparecem na hora, e só o toque seguinte segue */
        r = null; i++; SFX.ui(); if (m) { ask(); return draw(); } vivo = 0; app.over.onclick = null; fim(1);
      }
    };
    ask(); draw();
  });
}
