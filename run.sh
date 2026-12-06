#!/usr/bin/env bash
# Запуск сайта целиком: Python-окружение -> сборка фронтенда -> Flask.
set -euo pipefail
cd "$(dirname "$0")"

# Если в системе прописан SOCKS-прокси, pip без PySocks падает.
# Сеть доступна напрямую, поэтому для установки зависимостей прокси отключаем.
unset ALL_PROXY all_proxy HTTP_PROXY HTTPS_PROXY http_proxy https_proxy 2>/dev/null || true

# ---------------------------------------------------------------- Node 20+
# Vite 8 требует Node 20.19+. Ищем подходящий Node в трёх местах:
# 1) уже активный, 2) nvm, 3) бинарники ~/.nvm/versions/node/*/bin.
node_ok() {
  node -e 'process.exit(+(process.versions.node.split(".")[0] < 20))' 2>/dev/null
}

if ! node_ok; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [ -s "$NVM_DIR/nvm.sh" ]; then
    # shellcheck disable=SC1091
    . "$NVM_DIR/nvm.sh" >/dev/null 2>&1 || true
  fi
  if command -v nvm >/dev/null 2>&1; then
    nvm use 20 >/dev/null 2>&1 || true
  fi
  if ! node_ok; then
    for candidate in "$NVM_DIR"/versions/node/*/bin; do
      if [ -x "$candidate/node" ] && "$candidate/node" -e 'process.exit(+(process.versions.node.split(".")[0] < 20))' 2>/dev/null; then
        PATH="$candidate:$PATH"
        export PATH
        break
      fi
    done
  fi
  if ! node_ok; then
    echo "Нужен Node.js 20.19+, а доступен $(node -v 2>/dev/null || echo 'ничего')." >&2
    echo "Установи: nvm install 20  (или поправь PATH вручную)." >&2
    exit 1
  fi
fi
echo "Node: $(node -v)"

# ---------------------------------------------------------------- Python
if [ ! -d .venv ]; then
  python3 -m venv .venv
fi
# shellcheck disable=SC1091
. .venv/bin/activate
pip install -q -r server/requirements.txt

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Создан .env — заполни в нём ключи OAuth (инструкция в README)."
fi

# ---------------------------------------------------------------- Сборка
npm run build:server

echo
echo "Сайт:     http://127.0.0.1:5000/"
echo "Магия:    http://127.0.0.1:5000/magic"
echo
flask --app server.app run --host 127.0.0.1 --port 5000
