from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from database import Patient, Hospital, db
from services.allocation_engine import AllocationEngine
from services.emergency_service import monitor_hospital_resources
from utils.response import build_response
from utils.validators import validate_patient_data

patient_bp = Blueprint('patient', __name__)

@patient_bp.route('/', methods=['GET'])
def get_patients():
    patients = [patient.to_dict() for patient in Patient.query.order_by(Patient.patient_id.desc()).all()]
    return build_response(True, 'Patient cases fetched successfully', patients)

@patient_bp.route('/<int:patient_id>', methods=['GET'])
def get_patient(patient_id):
    patient = Patient.query.get(patient_id)
    if not patient:
        return build_response(False, 'Patient not found'), 404
    return build_response(True, 'Patient fetched successfully', patient.to_dict())

@patient_bp.route('/', methods=['POST'])
@jwt_required()
def add_patient():
    payload = request.get_json() or {}
    valid, message = validate_patient_data(payload)
    if not valid:
        return build_response(False, message), 400

    available_hospitals = Hospital.query.filter(Hospital.available_icu_beds > 0).all()
    recommendation = AllocationEngine.recommend_hospital(available_hospitals, payload)

    patient = Patient(
        patient_name=payload['patient_name'],
        severity=payload['severity'],
        location=payload['location'],
        icu_required=payload.get('icu_required', True),
        ventilator_required=payload.get('ventilator_required', False),
        assigned_hospital=recommendation['hospital_name'],
        allocation_status='Assigned' if recommendation['hospital_name'] else 'Pending',
    )
    db.session.add(patient)
    db.session.commit()

    if recommendation['hospital_name']:
        assigned_hospital = Hospital.query.filter_by(hospital_name=recommendation['hospital_name']).first()
        if assigned_hospital:
            monitor_hospital_resources(assigned_hospital)

    result = patient.to_dict()
    result['recommendation'] = recommendation
    return build_response(True, 'Emergency patient created and assigned', result), 201

@patient_bp.route('/<int:patient_id>/severity', methods=['PUT'])
@jwt_required()
def update_severity(patient_id):
    payload = request.get_json() or {}
    patient = Patient.query.get(patient_id)
    if not patient:
        return build_response(False, 'Patient not found'), 404

    patient.severity = payload.get('severity', patient.severity)
    patient.allocation_status = payload.get('allocation_status', patient.allocation_status)
    db.session.commit()
    return build_response(True, 'Patient severity updated', patient.to_dict())

@patient_bp.route('/<int:patient_id>/allocation', methods=['PUT'])
@jwt_required()
def update_allocation_status(patient_id):
    payload = request.get_json() or {}
    patient = Patient.query.get(patient_id)
    if not patient:
        return build_response(False, 'Patient not found'), 404

    patient.allocation_status = payload.get('allocation_status', patient.allocation_status)
    if payload.get('assigned_hospital'):
        patient.assigned_hospital = payload['assigned_hospital']
    db.session.commit()
    return build_response(True, 'Patient allocation status updated', patient.to_dict())
