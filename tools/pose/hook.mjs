// deixa os módulos do jogo rodarem no node: 'three' vem da pasta vendor
import { registerHooks } from 'node:module'; const T = new URL('../../vendor/three.module.min.js', import.meta.url).href; registerHooks({ resolve: (s, c, n) => s === 'three' ? { url: T, shortCircuit: true } : n(s, c) });
