# Engenharia reversa: UFC Undisputed 2010 (PSP)

Estudo das mecânicas do jogo (a partir do dump do UMD do próprio dono) para
servir de referência a um jogo de MMA **original**. Nenhum arquivo do jogo
(ISO, executável, dados) é guardado neste repositório: só ferramentas e notas.

## Passo a passo para reproduzir

1. Extrair a ISO (ex.: `pycdlib` em Python).
2. Descriptografar `PSP_GAME/SYSDIR/EBOOT.BIN` (formato `~PSP`) com
   [pspdecrypt](https://github.com/John-K/pspdecrypt):
   `pspdecrypt EBOOT.BIN -o EBOOT.elf`
   (`BOOT.BIN` no disco está zerado, não serve.)
3. Abrir os pacotes `PSP_GAME/USRDIR/DAT/*.ppk` com `ferramentas/ppk.py` e
   recuperar nomes com `ferramentas/extract_named.py`.

## O que já sabemos

### Executável
- ELF32 MIPS (Allegrex), flags `0x10a23001`, entrada `0x08868000`.
- Parte do código fica em overlays carregados em tempo de execução:
  `GameCore.bin`, `MenuCore.bin`, `InGame1P.bin`, `CafCareer.bin`,
  `TopMenu.bin`, `Adhoc.bin` (vazios no ELF).
- Tem um interpretador **Lua** embutido. Funções registradas para scripts:
  `SetFighterParam`, `DefFighterParam`, `SubmissionCommand`,
  `SubmissionCommand2`, `ForceSubmissionComp`, `GetParam`, `AddParam`,
  `PercentParam`, `ChangeParam` etc.

### Formato `.ppk`
```
0x00  u32 ?            (1)
0x04  u32 ?            (0x14)
0x08  u32 n_arquivos
0x800 u32 ?, u32 ?     (8 bytes)
0x808 n × { u32 hash_do_nome, u32 setor (×0x800), u32 tamanho }
```
- `hash_do_nome` = **FNV-1 32 bits** (base `0x811c9dc5`, primo `0x01000193`,
  multiplica e depois faz XOR) sobre o caminho exato, ex.: `careermode/career_param.bin`.
- `data.ppk` tem 7423 arquivos. Padrões de nome achados no executável:
  `chara/%03d/%03d.cms`, `chara/%03d/%03d.pac`, `stage/%04d.pac`,
  `motion/common_%1d.mpc`, `roster/%03d` etc.

### Arquivos interessantes para mecânicas
| Arquivo | Provável conteúdo |
|---|---|
| `caf/cafdata_yz.mpc` | Tabela `ParamTab` do Criar Lutador: faixas de atributo (30/60/70/80/90/95/100) e custos de evolução (5/10/15/25/40/60/80): hipótese, a confirmar |
| `caf/TecTemp.bin` | Modelos de técnicas (golpes) |
| `ai/ai.pac` | Parâmetros da IA |
| `careermode/*.bin` | Modo carreira (treino, ranking, eventos) |
| `chara/fighter_cmn.pac` | Dados comuns dos lutadores |
| `motion/*.mpc` | Animações / golpes |

## Próximos passos
- Decodificar `ParamTab` (cafdata_yz.mpc) e listar os atributos.
- Achar os scripts Lua compilados e o código que usa `SetFighterParam`.
- Extrair e descriptografar os overlays (`GameCore.bin` etc.).
- Documentar as fórmulas (dano, cansaço, finalização) em linguagem própria,
  para usar no jogo original.

## Do estudo para o jogo original (`jogo/index.html`)
Conceitos aproveitados (com valores e nomes próprios, nada copiado):
- Atributos base + habilidades, com custo de evolução que cresce por faixa.
- Defesa alta/baixa (`UpperGuard`/`LowerGuard`), estado atordoado (`Rocked`),
  contragolpe.
- Posições de chão em escada (guarda → meia-guarda → cem-quilos → montada →
  costas), com custo de fôlego para transição (`Position Cost`) e reversões.
- Finalização como cabo de guerra (`Submission_Seesaw`).
