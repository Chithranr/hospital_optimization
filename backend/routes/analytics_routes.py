from flask import Blueprint
from services.analytics_service import AnalyticsService
from utils.response import build_response

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/icu-utilization', methods=['GET'])
def icu_utilization():
    stats = AnalyticsService.icu_utilization()
    return build_response(True, 'ICU utilization statistics generated', stats)

@analytics_bp.route('/severity-distribution', methods=['GET'])
def severity_distribution():
    stats = AnalyticsService.emergency_severity_distribution()
    return build_response(True, 'Emergency severity distribution generated', stats)

@analytics_bp.route('/hospital-load', methods=['GET'])
def hospital_load():
    stats = AnalyticsService.hospital_load_comparison()
    return build_response(True, 'Hospital load comparison generated', stats)

@analytics_bp.route('/equipment-usage', methods=['GET'])
def equipment_usage():
    stats = AnalyticsService.equipment_usage_trends()
    return build_response(True, 'Equipment usage trends generated', stats)

@analytics_bp.route('/staff-workload', methods=['GET'])
def staff_workload():
    stats = AnalyticsService.staff_workload_analytics()
    return build_response(True, 'Staff workload analytics generated', stats)

@analytics_bp.route('/', methods=['GET'])
def analytics():
    stats = {
        'icu_utilization': AnalyticsService.icu_utilization(),
        'severity_distribution': AnalyticsService.emergency_severity_distribution(),
        'hospital_load': AnalyticsService.hospital_load_comparison(),
        'equipment_usage': AnalyticsService.equipment_usage_trends(),
        'staff_workload': AnalyticsService.staff_workload_analytics(),
    }
    return build_response(True, 'Combined analytics generated', stats)
