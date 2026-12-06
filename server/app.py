"""Личный сайт + страница /magic с авторизацией через VK ID и Яндекс ID.

Flask отдаёт готовую сборку Vite (dist-flask/) и добавляет поверх неё:
  /auth/vk, /auth/yandex   — кнопки входа
  /auth/*/callback         — колбэки OAuth
  /api/me                  — кто вошёл (имя, аватар, провайдер)
  /logout                  — выход
"""

import base64
import hashlib
import os
import secrets
import urllib.parse
from pathlib import Path

import requests
from dotenv import load_dotenv
from flask import Flask, abort, jsonify, redirect, request, send_from_directory, session

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
DIST = BASE_DIR / 'dist-flask'

app = Flask(__name__, static_folder=None)
app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-change-me')
app.config['SESSION_COOKIE_SAMESIT'] = 'Lax'
app.config['SESSION_COOKIE_HTTPONLY'] = True

VK_CLIENT_ID = os.environ.get('VK_CLIENT_ID', '')
VK_CLIENT_SECRET = os.environ.get('VK_CLIENT_SECRET', '')
VK_REDIRECT_URI = os.environ.get('VK_REDIRECT_URI', 'http://127.0.0.1:5000/auth/vk/callback')

YANDEX_CLIENT_ID = os.environ.get('YANDEX_CLIENT_ID', '')
YANDEX_CLIENT_SECRET = os.environ.get('YANDEX_CLIENT_SECRET', '')
YANDEX_REDIRECT_URI = os.environ.get('YANDEX_REDIRECT_URI', 'http://127.0.0.1:5000/auth/yandex/callback')

# Демо-режим без OAuth: если задано имя, /api/me всегда возвращает его.
FAKE_USER = os.environ.get('FAKE_USER', '').strip()

MAGIC_PATH = '/magic'


def _base64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode()


def _save_user(provider: str, first_name: str, name: str, avatar: str | None) -> None:
    """Храним обе записи (VK и Яндекс), если человек вошёл через оба сервиса."""
    users = session.setdefault('users', {})
    users[provider] = {'firstName': first_name, 'name': name, 'avatar': avatar}
    session['users'] = users


def _current_user() -> dict | None:
    users = session.get('users') or {}
    # Приоритет аватара: VK -> Яндекс (если вошёл через оба).
    return users.get('vk') or users.get('yandex')


# ---------------------------------------------------------------- VK ID

@app.get('/auth/vk')
def auth_vk():
    verifier = secrets.token_urlsafe(48)
    state = secrets.token_urlsafe(16)
    session['vk_verifier'] = verifier
    session['vk_state'] = state
    challenge = _base64url(hashlib.sha256(verifier.encode()).digest())
    params = urllib.parse.urlencode(
        {
            'response_type': 'code',
            'client_id': VK_CLIENT_ID,
            'redirect_uri': VK_REDIRECT_URI,
            'scope': 'vkid.personal_data',
            'state': state,
            'code_challenge': challenge,
            'code_challenge_method': 'S256',
        }
    )
    return redirect(f'https://id.vk.com/authorize?{params}')


@app.get('/auth/vk/callback')
def auth_vk_callback():
    if request.args.get('state') != session.get('vk_state'):
        return redirect(f'{MAGIC_PATH}?error=1')
    code = request.args.get('code')
    verifier = session.get('vk_verifier')
    if not code or not verifier:
        return redirect(f'{MAGIC_PATH}?error=1')

    try:
        token_response = requests.post(
            'https://id.vk.com/oauth2/auth',
            data={
                'grant_type': 'authorization_code',
                'code_verifier': verifier,
                'redirect_uri': VK_REDIRECT_URI,
                'client_id': VK_CLIENT_ID,
                'client_secret': VK_CLIENT_SECRET,
                'state': session.get('vk_state', ''),
                'code': code,
            },
            headers={'Content-Type': 'application/x-www-form-urlencoded'},
            timeout=15,
        )
        token_data = token_response.json()
        access_token = token_data.get('access_token')
        user_id = token_data.get('user_id')
        if not access_token or not user_id:
            raise ValueError(f'VK token error: {token_data}')

        info_response = requests.get(
            'https://id.vk.com/oauth2/user_info',
            params={'client_id': VK_CLIENT_ID, 'access_token': access_token, 'user_id': user_id},
            timeout=15,
        )
        info = info_response.json()
        user = info.get('user') or {}
        first = (user.get('first_name') or '').strip()
        last = (user.get('last_name') or '').strip()
        name = f'{first} {last}'.strip()
        avatar = user.get('avatar') or None
    except (requests.RequestException, ValueError):
        return redirect(f'{MAGIC_PATH}?error=1')

    _save_user('vk', first or name, name or first, avatar)
    session.pop('vk_verifier', None)
    session.pop('vk_state', None)
    return redirect(MAGIC_PATH)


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

    _save_user('yandex', first or name, name or first, avatar)
    session.pop('yandex_state', None)
    return redirect(MAGIC_PATH)


# ---------------------------------------------------------------- API

@app.get('/api/me')
def api_me():
    user = _current_user()
    if user:
        return jsonify({'user': user})
    if FAKE_USER:
        return jsonify({'user': {'firstName': FAKE_USER, 'name': FAKE_USER, 'avatar': None}})
    return jsonify({'user': None})


@app.get('/logout')
def logout():
    session.pop('users', None)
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
