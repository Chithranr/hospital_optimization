from flask import Blueprint, request
from flask_jwt_extended import create_access_token
from utils.response import build_response

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    payload = request.get_json() or {}
    username = payload.get('username')
    password = payload.get('password')

    admin_user = {
        'username': 'admin',
        'password': 'admin123'
    }

    if username == admin_user['username'] and password == admin_user['password']:
        access_token = create_access_token(identity=username)
        return build_response(True, 'Login successful', {'access_token': access_token})

    return build_response(False, 'Invalid login credentials', None), 401
