from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from database import Hospital, db
from services.emergency_service import monitor_hospital_resources
from utils.response import build_response
from utils.validators import validate_hospital_data

hospital_bp = Blueprint('hospital', __name__)

@hospital_bp.route('/', methods=['GET'])
def fetch_hospitals():
    hospitals = [hospital.to_dict() for hospital in Hospital.query.order_by(Hospital.hospital_id).all()]

    if not hospitals:
        sample_hospitals = [
            {
                'hospital_name': 'Apollo Hospital',
                'icu_beds': 5,
                'ventilators': 2,
                'doctors_available': 12,
                'status': 'Available',
            },
            {
                'hospital_name': 'Fortis Hospital',
                'icu_beds': 0,
                'ventilators': 1,
                'doctors_available': 8,
                'status': 'Full',
            },
        ]
        return build_response(True, 'Sample hospital data returned successfully', sample_hospitals)

    return build_response(True, 'Hospitals fetched successfully', hospitals)

@hospital_bp.route('/<int:hospital_id>', methods=['GET'])
def fetch_hospital(hospital_id):
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return build_response(False, 'Hospital not found'), 404
    return build_response(True, 'Hospital fetched successfully', hospital.to_dict())

@hospital_bp.route('/', methods=['POST'])
@jwt_required()
def create_hospital():
    payload = request.get_json() or {}
    valid, message = validate_hospital_data(payload)
    if not valid:
        return build_response(False, message), 400

    hospital = Hospital(
        hospital_name=payload['hospital_name'],
        location=payload['location'],
        total_icu_beds=payload.get('total_icu_beds', 0),
        available_icu_beds=payload.get('available_icu_beds', 0),
        ventilators=payload.get('ventilators', 0),
        available_ventilators=payload.get('available_ventilators', 0),
        doctors_available=payload.get('doctors_available', 0),
        nurses_available=payload.get('nurses_available', 0),
        latitude=payload.get('latitude'),
        longitude=payload.get('longitude'),
    )
    hospital.update_load()
    hospital.update_status()
    db.session.add(hospital)
    db.session.commit()

    monitor_hospital_resources(hospital)
    return build_response(True, 'Hospital added successfully', hospital.to_dict()), 201

@hospital_bp.route('/<int:hospital_id>', methods=['PUT'])
@jwt_required()
def update_hospital(hospital_id):
    payload = request.get_json() or {}
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return build_response(False, 'Hospital not found'), 404

    hospital.available_icu_beds = payload.get('available_icu_beds', hospital.available_icu_beds)
    hospital.available_ventilators = payload.get('available_ventilators', hospital.available_ventilators)
    hospital.doctors_available = payload.get('doctors_available', hospital.doctors_available)
    hospital.nurses_available = payload.get('nurses_available', hospital.nurses_available)
    hospital.latitude = payload.get('latitude', hospital.latitude)
    hospital.longitude = payload.get('longitude', hospital.longitude)
    hospital.update_load()
    hospital.update_status()
    db.session.commit()

    monitor_hospital_resources(hospital)
    return build_response(True, 'Hospital updated successfully', hospital.to_dict())

@hospital_bp.route('/<int:hospital_id>', methods=['DELETE'])
@jwt_required()
def delete_hospital(hospital_id):
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return build_response(False, 'Hospital not found'), 404

    db.session.delete(hospital)
    db.session.commit()
    return build_response(True, 'Hospital deleted successfully')

@hospital_bp.route('/<int:hospital_id>/icu', methods=['PUT'])
@jwt_required()
def update_icu_availability(hospital_id):
    payload = request.get_json() or {}
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return build_response(False, 'Hospital not found'), 404

    hospital.available_icu_beds = payload.get('available_icu_beds', hospital.available_icu_beds)
    hospital.update_load()
    hospital.update_status()
    db.session.commit()

    monitor_hospital_resources(hospital)
    return build_response(True, 'ICU availability updated', hospital.to_dict())

@hospital_bp.route('/<int:hospital_id>/ventilators', methods=['PUT'])
@jwt_required()
def update_ventilator_availability(hospital_id):
    payload = request.get_json() or {}
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return build_response(False, 'Hospital not found'), 404

    hospital.available_ventilators = payload.get('available_ventilators', hospital.available_ventilators)
    hospital.update_status()
    db.session.commit()

    monitor_hospital_resources(hospital)
    return build_response(True, 'Ventilator availability updated', hospital.to_dict())
