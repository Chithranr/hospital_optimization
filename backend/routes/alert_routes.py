from flask import Blueprint
from database import EmergencyAlert
from utils.response import build_response

alert_bp = Blueprint('alerts', __name__)

@alert_bp.route('/', methods=['GET'])
def fetch_alerts():
    alerts = [alert.to_dict() for alert in EmergencyAlert.query.order_by(EmergencyAlert.created_at.desc()).limit(20).all()]
    return build_response(True, 'Latest alerts fetched successfully', alerts)
