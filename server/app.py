"""Личный сайт + страница /magic с авторизацией через Яндекс ID.

Flask отдаёт готовую сборку Vite (dist-flask/) и добавляет поверх неё:
  /auth/yandex          — кнопка входа
  /auth/yandex/callback — колбэк OAuth
  /api/me               — кто вошёл (имя, аватар)
  /logout               — выход
"""

import os
import secrets
import urllib.parse
from pathlib import Path

import requests
from dotenv import load_dotenv
from flask import Flask, abort, jsonify, redirect, request, send_from_directory, session

BASE_DIR = Path(__file__).resolve().parent.parent
DIST = BASE_DIR / 'dist-flask'

load_dotenv(BASE_DIR / '.env')

app = Flask(__name__, static_folder=None)
app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-change-me')
app.config['SESSION_COOKIE_SAMESIT'] = 'Lax'
app.config['SESSION_COOKIE_HTTPONLY'] = True

YANDEX_CLIENT_ID = os.environ.get('YANDEX_CLIENT_ID', '')
YANDEX_CLIENT_SECRET = os.environ.get('YANDEX_CLIENT_SECRET', '')
YANDEX_REDIRECT_URI = os.environ.get('YANDEX_REDIRECT_URI', 'http://127.0.0.1:5000/auth/yandex/callback')

# Демо-режим без OAuth: если задано имя, /api/me всегда возвращает его.
FAKE_USER = os.environ.get('FAKE_USER', '').strip()

MAGIC_PATH = '/magic'


# ---------------------------------------------------------------- Яндекс ID

@app.get('/auth/yandex')
def auth_yandex():
    state = secrets.token_urlsafe(16)
    session['yandex_state'] = state
    params = urllib.parse.urlencode(
        {
            'response_type': 'code',
            'client_id': YANDEX_CLIENT_ID,
            'redirect_uri': YANDEX_REDIRECT_URI,
            'state': state,
        }
    )
    return redirect(f'https://oauth.yandex.ru/authorize?{params}')


@app.get('/auth/yandex/callback')
def auth_yandex_callback():
    if request.args.get('state') != session.get('yandex_state'):
        return redirect(f'{MAGIC_PATH}?error=1')
    code = request.args.get('code')
    if not code:
        return redirect(f'{MAGIC_PATH}?error=1')

    try:
        token_response = requests.post(
            'https://oauth.yandex.ru/token',
            data={
                'grant_type': 'authorization_code',
                'code': code,
                'client_id': YANDEX_CLIENT_ID,
                'client_secret': YANDEX_CLIENT_SECRET,
            },
            timeout=15,
        )
        token_data = token_response.json()
        access_token = token_data.get('access_token')
        if not access_token:
            raise ValueError(f'Yandex token error: {token_data}')

        info = requests.get(
            'https://login.yandex.ru/info?format=json',
            headers={'Authorization': f'OAuth {access_token}'},
            timeout=15,
        ).json()
        first = (info.get('first_name') or '').strip()
        last = (info.get('last_name') or '').strip()
        name = f'{first} {last}'.strip()
        avatar_id = info.get('default_avatar_id')
        avatar = f'https://avatars.yandex.net/get-yapic/{avatar_id}/islands-200' if avatar_id else None
    except (requests.RequestException, ValueError):
        return redirect(f'{MAGIC_PATH}?error=1')

    session['user'] = {'firstName': first or name, 'name': name or first, 'avatar': avatar}
    session.pop('yandex_state', None)
    return redirect(MAGIC_PATH)


# ---------------------------------------------------------------- API

@app.get('/api/me')
def api_me():
    user = session.get('user')
    if user:
        return jsonify({'user': user})
    if FAKE_USER:
        return jsonify({'user': {'firstName': FAKE_USER, 'name': FAKE_USER, 'avatar': None}})
    return jsonify({'user': None})


@app.get('/logout')
def logout():
    session.pop('user', None)
    return redirect(MAGIC_PATH)


# ---------------------------------------------------------------- Статика

@app.get('/')
def index():
    return send_from_directory(DIST, 'index.html')


@app.get('/magic')
@app.get('/magic.html')
def magic_page():
    return send_from_directory(DIST, 'magic.html')


@app.get('/<path:path>')
def static_files(path: str):
    candidate = (DIST / path).resolve()
    if candidate.is_file() and candidate.is_relative_to(DIST.resolve()):
        return send_from_directory(DIST, path)
    abort(404)


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
