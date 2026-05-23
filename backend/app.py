import atexit
import threading
import time
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database.db import db
from routes import register_routes
from seed.sample_data import seed_sample_data
from services.emergency_service import EmergencyService


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)
    JWTManager(app)
    db.init_app(app)

    register_routes(app)

    @app.route('/')
    @app.route('/api')
    def api_info():
        return jsonify({
            'project': 'MediSync Backend',
            'status': 'Running Successfully',
            'version': '1.0',
            'message': 'Flask backend is active. This is not an error; use the API endpoints below to connect your frontend.',
            'available_routes': [
                '/api/hospitals',
                '/api/patients',
                '/api/alerts',
                '/api/analytics',
                '/api/analytics/icu-utilization',
                '/api/analytics/severity-distribution',
                '/api/analytics/hospital-load',
                '/api/analytics/equipment-usage',
                '/api/analytics/staff-workload',
                '/api/alerts',
                '/api/optimize'
            ]
        })

    with app.app_context():
        db.create_all()
        seed_sample_data()
        setup_scheduler(app)

    return app


def setup_scheduler(app):
    stop_event = threading.Event()

    def scheduler_loop():
        while not stop_event.is_set():
            time.sleep(Config.SIMULATION_INTERVAL_SECONDS)
            with app.app_context():
                EmergencyService.simulate_dynamic_updates()

    thread = threading.Thread(target=scheduler_loop, daemon=True)
    thread.start()
    atexit.register(lambda: stop_event.set())


if __name__ == '__main__':
    app = create_app()
    print('\n' + '━' * 42)
    print('🚑 MediSync Backend Running')
    print('🌐 API: http://127.0.0.1:5000')
    print('📊 Hospitals API Ready')
    print('⚛ Qiskit Optimizer Ready')
    print('━' * 42 + '\n')
    app.run(host='0.0.0.0', port=5000, debug=app.config.get('FLASK_DEBUG', False))
