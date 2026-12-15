#!/bin/bash
# Prepara o ambiente (rodar 1x por sessão nova). Uso: bash setup.sh
set -e
D=$(cd "$(dirname "$0")/.." && pwd)
pip install -q faster-whisper numpy pillow 2>&1 | tail -1
node -e "require('playwright')" 2>/dev/null || echo "AVISO: playwright não encontrado (já vem instalado no ambiente cloud)"
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg)

echo "setup ok"
