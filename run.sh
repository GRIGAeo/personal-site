#!/usr/bin/env bash
# Запуск сайта целиком: Python-окружение -> сборка фронтенда -> Flask.
set -euo pipefail
cd "$(dirname "$0")"

# Если в системе прописан SOCKS-прокси, pip без PySocks падает.
# Сеть доступна напрямую, поэтому для установки зависимостей прокси отключаем.
unset ALL_PROXY all_proxy HTTP_PROXY HTTPS_PROXY http_proxy https_proxy 2>/dev/null || true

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

if [ -n "${NVM_DIR:-}" ] && [ -s "$NVM_DIR/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh" >/dev/null 2>&1 || true
fi
nvm use 20 >/dev/null 2>&1 || true

npm run build:server

echo
echo "Сайт:     http://127.0.0.1:5000/"
echo "Магия:    http://127.0.0.1:5000/magic"
echo
flask --app server.app run --host 127.0.0.1 --port 5000
