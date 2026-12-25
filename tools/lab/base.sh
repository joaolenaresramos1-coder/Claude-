# base.sh: onde fica cada coisa. LAB = esta pasta, S = pasta das saídas (não vai para o git), depois entra na raiz do projeto
LAB=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); S=$LAB/saida; mkdir -p "$S"; cd "$LAB/../.."; P=tools/pose; MED=$P/dados/medidas.json; GUI=$P/guides.json
