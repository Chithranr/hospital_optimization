from flask import Blueprint, request
from services.qiskit_optimizer import QuantumOptimizer
from utils.response import build_response

optimization_bp = Blueprint('optimization', __name__)

@optimization_bp.route('/optimize', methods=['POST'])
@optimization_bp.route('/optimize-allocation', methods=['POST'])
def optimize_allocation():
    payload = request.get_json() or {}
    patient = payload.get('patient', {})
    hospitals = payload.get('hospitals', [])

    if not patient or not hospitals:
        return build_response(False, 'Patient and hospitals data are required for optimization'), 400

    recommendation = QuantumOptimizer.optimize_allocation(hospitals, patient)
    return build_response(True, 'Quantum Optimization Executed Successfully', recommendation)
