from .auth_routes import auth_bp
from .hospital_routes import hospital_bp
from .patient_routes import patient_bp
from .alert_routes import alert_bp
from .analytics_routes import analytics_bp
from .optimization_routes import optimization_bp


def register_routes(app):
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(hospital_bp, url_prefix='/api/hospitals')
    app.register_blueprint(patient_bp, url_prefix='/api/patients')
    app.register_blueprint(alert_bp, url_prefix='/api/alerts')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(optimization_bp, url_prefix='/api')
