// Locutor da arena: usa a voz em português do próprio navegador, quando existe.
let V = null, on = true, last = 0; const S = globalThis.speechSynthesis;
const pick = () => { try { const L = S.getVoices().filter(v => /^pt/i.test(v.lang)); V = L.find(v => /BR/i.test(v.lang) && /natural|google|luciana|felipe|antonio/i.test(v.name)) || L.find(v => /BR/i.test(v.lang)) || L[0] || null; } catch { V = null; } }; if (S) { pick(); S.addEventListener?.('voiceschanged', pick); }
export const Voice = {
  has: () => !!V, set(v) { on = !!v; if (!on) this.stop(); }, stop() { try { S?.cancel(); } catch { /* sem voz */ } },
  /** fala. o: rate, pitch, cut (interrompe a fala anterior) */
  say(t, o = {}) { if (!on || !V) return; try { if (o.cut) S.cancel(); else if (S.speaking && performance.now() - last < 2500) return; const u = new SpeechSynthesisUtterance(t); u.voice = V; u.lang = V.lang; u.rate = o.rate ?? 1; u.pitch = o.pitch ?? .8; u.volume = o.vol ?? 1; last = performance.now(); S.speak(u); } catch { /* sem voz */ } }
};
