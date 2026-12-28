// Entrevista no centro da grade, logo depois de uma luta jogada na carreira. A cena é de js/gfx/interview.js (st.talk); aqui ficam o painel de baixo
// (pergunta, três respostas, reação e o que mudou) e a regra: cada resposta entra com Career.answer uma vez só, sai da fila e é salva na hora.
// Fechar o jogo no meio e voltar abre a entrevista do estúdio (tela 'press' de career.js) com as perguntas que sobraram na fila (c.q).
import { Career } from '../world/career.js'; import { tomDe } from '../gfx/interview.js'; import { esc, num, $ } from './app.js'; import { ela } from './calls.js'; import { SFX } from '../core/audio.js';
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
/** o que Career.answer mudou de verdade, em uma linha */
const fx = x => { const e = Object.fromEntries(Object.entries(x || {}).map(([k, v]) => [k, Math.round(v)])), N = [['hype', 'Fama'], ['morale', 'Moral'], ['fans', 'Fãs'], ['heat', 'Rivalidade']].filter(([k]) => e[k]); return N.map(([k, n]) => `<span class="${e[k] > 0 ? 'up' : 'dn'}">${n} ${e[k] > 0 ? '+' : ''}${num(e[k])}</span>`).join(' '); };
/**
 * roda a entrevista na arena da luta que acabou de terminar. Devolve uma promessa: 1 quando a pessoa respondeu tudo, 0 quando a cena não pôde ser montada
 * (aí as perguntas continuam na fila e saem no estúdio). Se a luta for desmontada no meio (app.leaveBout), a promessa não se resolve: quem desmontou já seguiu em frente.
 * app, w: mundo da carreira, F: a luta, save: grava a carreira
 */
export function entrevista(app, w, F, save) {
  return new Promise(fim => {
    const st = app.st, c = w.c, me = w.f[c.id], el = t => ela(t, me.g === 'f'); if (!c.q?.length || !F?.res || st.mode !== 'match' || st.F !== F) return fim(0);
    let vivo = 1, i = 0, r = null, t0 = 0, iv = null; const n = c.q.length; try { iv = st.talk({ i: 0, onEnd: () => { if (vivo) { vivo = 0; app.over.onclick = null; } } }); } catch (e) { console.error(e); try { st.iv?.end(); } catch { /* já saiu */ } st.iv = null; } if (!iv) return fim(0);
    const ask = () => { const q = c.q[0], t = el(q.q); iv.ask(cl(1.2 + t.length * .05, 1.8, 4.2), i === 0); app.voice.say(t, { rate: 1.02, pitch: .9, cut: 1 }); t0 = performance.now(); };
    const draw = () => {
      const q = c.q[0], B = r ? `<div class="iv-s"><div><p class="iv-t">“${esc(el(r.t))}”</p><div class="iv-r" style="--d:${r.at.toFixed(2)}s"><p class="note k">${esc(el(r.r))}</p><p class="iv-fx">${fx(r.x)}</p></div></div><button class="btn r w" data-z="ok">${c.q.length ? 'Próxima pergunta' : 'Sair da grade'}</button></div>`
        : `<h2 class="iv-q">${esc(el(q.q))}</h2><div class="iv-a">${q.a.map((a, j) => `<button class="act" data-z="a:${j}"><b>“${esc(el(a.t))}”</b></button>`).join('')}</div>`;
      app.over.innerHTML = `<div class="res iv" data-pg="${i}${r ? 'r' : ''}"><section class="panel" role="dialog" aria-label="Entrevista ${i}${r ? 'r' : ''}"><p class="iv-h"><b>Entrevista na grade</b><span>${r ? 'Você disse' : `Pergunta ${i + 1} de ${n}`}</span></p>${B}</section></div>`; st.side = $('.res .panel', app.over); $('[data-z]', app.over)?.focus({ preventScroll: true });
    };
    app.over.onclick = e => {
      const b = e.target.closest('[data-z]'); if (!b || !vivo) return; const [k, v] = b.dataset.z.split(':');
      if (k === 'a' && !r) { if (performance.now() - t0 < 450) return; /* o toque que fechou a tela anterior não responde por engano */ const a = c.q[0].a[+v]; if (!a) return; const x = Career.answer(w, a.e); c.q.shift(); save(); i++; app.voice.stop(); SFX.ui(); if (a.e.call && w.f[a.e.call]?.look) iv.rival(w.f[a.e.call].look); /* o desafiado aparece na beira da grade */ r = { ...a, x, at: iv.answer(tomDe(a, x), cl(1.5 + el(a.t).length * .04, 2.2, 3.8)) }; draw(); }
      else if (k === 'ok' && r) { r = null; SFX.ui(); if (c.q.length) { ask(); return draw(); } vivo = 0; app.over.onclick = null; if (!c.next) Career.afterCall(w); c.q = null; save(); fim(1); }
    };
    ask(); draw();
  });
}
