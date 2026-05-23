from flask import jsonify


def build_response(success, message, data=None, errors=None):
    payload = {
        'success': success,
        'message': message,
        'data': data if data is not None else {},
    }
    if errors:
        payload['errors'] = errors
    return jsonify(payload)
