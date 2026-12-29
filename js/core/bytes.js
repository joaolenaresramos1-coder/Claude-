// Malha e movimentos viajam como texto (base64 dentro de um JSON): todo visitante baixa sem restrição de tipo de arquivo.
export async function bytes(u) { const s = await (await fetch(u)).json(); if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s).buffer; const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b.buffer; }
