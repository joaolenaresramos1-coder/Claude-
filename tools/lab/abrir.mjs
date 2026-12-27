// Tempo de abrir o jogo (até window.ready: arquivos lidos e prontos), com o processador freado para parecer celular.
// uso: node tools/lab/abrir.mjs [freio=4] [vezes=3]       (rode na cópia de antes e na de depois e compare; a rede não entra na conta: é tudo local)
import { open } from '../../tests/shot.mjs'; const [, , rate = '4', n = '3'] = process.argv; const { p, close } = await open('index.html', 800, 380); await p.waitForFunction('window.ready', null, { timeout: 120000 }); const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +rate }); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }); const L = [];
for (let i = 0; i < +n; i++) { await p.reload(); await p.waitForFunction('window.ready', null, { timeout: 120000 }); L.push(Math.round(await p.evaluate(() => performance.now()))); }
console.log(`abrir com freio ${rate}x: ${L.join(', ')} ms (menor ${Math.min(...L)})`); await close();
