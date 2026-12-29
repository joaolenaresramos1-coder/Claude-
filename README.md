# Na Grade

Jogo de MMA em primeira pessoa que roda no navegador, feito com three.js. Todos os lutadores, nomes, marcas e músicas são inventados.

## Rodar

```bash
python3 -m http.server 8080
```

Depois abra `http://localhost:8080`. Não precisa instalar nem compilar nada.

## Modos

- **Lutar agora**: luta avulsa em primeira pessoa, com câmera de TV, só assistindo ou no comando do córner.
- **Carreira**: um lutador que começa em 0-0, com treinador, camp, pesagem, entrevistas, ranking e contratos.
- **Academia**: você é o treinador, busca talentos, treina e dá ordens durante a luta.
- **Criar lutador** e **Elenco**: atletas novos para o jogo, com cartel, nível e visual livres.
- **Treino e botões**: aulas de cada golpe com o treinador.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `js/sim` | Motor da luta e inteligência dos rivais, sem gráfico e sempre igual para a mesma semente |
| `js/gfx` | Corpo, roupa, luvas, animação, física das quedas, arena e câmera |
| `js/world` | Carreira, academia, elenco, ranking e conversas |
| `js/ui` | Telas, placar, comandos, tutorial e narração |
| `js/core` | Som, música, salvamento e sorteio |
| `assets` | Malha do corpo e movimentos já prontos |
| `tools` | Scripts que esculpem o corpo e preparam os movimentos |
| `docs` | Situação do projeto, erros conhecidos e ideias (comece pelo `CLAUDE.md`) |

## Testes

```bash
node tests/sim.mjs 30              # prova que cada ordem do córner muda a luta
node tests/world.mjs 7 carreira    # joga anos de carreira (ou academia)
node tests/cloud.mjs               # salvamento em dois aparelhos
node tests/ui.mjs roteiro.js pasta # abre o jogo e tira fotos das telas
```

Os créditos dos movimentos e dos ícones estão em Opções, dentro do jogo.
