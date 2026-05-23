from flask import Blueprint, jsonify, request
from database import fetch_all, execute_query
from qiskit_optimizer import run_quantum_optimization

api_bp = Blueprint("api", __name__)


def normalize_status(hospital):
    available = hospital.get("available_icu_beds", 0)
    if available > 5:
        return "Available"
    if available > 0:
        return "Critical"
    return "Full"


@api_bp.route("/hospitals", methods=["GET"])
def get_hospitals():
    hospitals = fetch_all("SELECT * FROM hospitals ORDER BY hospital_id")
    for hospital in hospitals:
        hospital["emergency_status"] = normalize_status(hospital)
    return jsonify(hospitals)


@api_bp.route("/hospital", methods=["POST"])
def add_hospital():
    payload = request.json or {}
    query = "INSERT INTO hospitals (hospital_name, location, total_icu_beds, available_icu_beds, ventilators, doctors_available, emergency_status, latitude, longitude) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)"
    params = (
        payload.get("hospital_name"),
        payload.get("location"),
        payload.get("total_icu_beds", 0),
        payload.get("available_icu_beds", 0),
        payload.get("ventilators", 0),
        payload.get("doctors_available", 0),
        normalize_status(payload),
        payload.get("latitude", 0),
        payload.get("longitude", 0)
    )
    hospital_id = execute_query(query, params)
    return jsonify({"hospital_id": hospital_id}), 201


@api_bp.route("/hospital/<int:hospital_id>", methods=["PUT"])
def update_hospital(hospital_id):
    payload = request.json or {}
    query = "UPDATE hospitals SET available_icu_beds = %s, ventilators = %s, doctors_available = %s, emergency_status = %s WHERE hospital_id = %s"
    params = (
        payload.get("available_icu_beds", 0),
        payload.get("ventilators", 0),
        payload.get("doctors_available", 0),
        normalize_status(payload),
        hospital_id
    )
    execute_query(query, params)
    return jsonify({"status": "updated"})


@api_bp.route("/patients", methods=["GET"])
def get_patients():
    patients = fetch_all("SELECT * FROM patients ORDER BY patient_id DESC")
    return jsonify(patients)


@api_bp.route("/patient", methods=["POST"])
def add_patient():
    payload = request.json or {}
    hospital_data = fetch_all("SELECT * FROM hospitals")
    recommendation = run_quantum_optimization(hospital_data, payload)
    query = "INSERT INTO patients (patient_name, severity, location, icu_required, assigned_hospital) VALUES (%s, %s, %s, %s, %s)"
    params = (
        payload.get("patient_name"),
        payload.get("severity"),
        payload.get("location"),
        bool(payload.get("icu_required", True)),
        recommendation.get("hospital")
    )
    patient_id = execute_query(query, params)
    return jsonify({"patient_id": patient_id, "assigned_hospital": recommendation.get("hospital")}), 201


@api_bp.route("/optimize", methods=["POST"])
def optimize():
    payload = request.json or {}
    hospitals = payload.get("hospitals", [])
    patient = payload.get("patient", {})
    recommendation = run_quantum_optimization(hospitals, patient)
    return jsonify(recommendation)
