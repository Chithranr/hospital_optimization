import math
import numpy as np
from qiskit import QuantumCircuit
from qiskit_aer import Aer, AerSimulator

SCALING = {
    "Low": 0.8,
    "Medium": 1.0,
    "Critical": 1.2
}


def build_scores(hospitals, severity):
    severity_factor = SCALING.get(severity, 1.0)
    results = []
    for hospital in hospitals:
        distance = hospital.get("distance", 5)
        ico_score = hospital.get("available_icu_beds", 0) / max(hospital.get("total_icu_beds", 1), 1)
        vent_score = min(1.0, hospital.get("ventilators", 0) / max(10.0, hospital.get("total_icu_beds", 1)))
        load_score = 1.0 - min(1.0, (hospital.get("total_icu_beds", 0) - hospital.get("available_icu_beds", 0)) / max(1.0, hospital.get("total_icu_beds", 1)))
        distance_score = max(0.0, 1.0 - min(1.0, distance / 20.0))
        score = (ico_score * 0.45 + vent_score * 0.2 + load_score * 0.2 + distance_score * 0.15) * severity_factor
        results.append(max(score, 0.01))
    return results


def run_quantum_optimization(hospitals, patient):
    if not hospitals:
        return {
            "hospital": "No hospitals configured",
            "reason": "No hospital data available for optimization.",
            "priority": "Critical"
        }

    scores = build_scores(hospitals, patient.get("severity", "Medium"))
    norm = np.linalg.norm(scores)
    amplitudes = np.array(scores) / norm if norm else np.ones(len(scores)) / math.sqrt(len(scores))

    qubit_count = max(1, math.ceil(math.log2(len(scores))))
    padded_size = 2 ** qubit_count
    padded = np.zeros(padded_size, dtype=complex)
    padded[: len(amplitudes)] = amplitudes
    padded /= np.linalg.norm(padded)

    qc = QuantumCircuit(qubit_count)
    qc.initialize(padded, qc.qubits)

    backend = AerSimulator(method="statevector")
    result = backend.run(qc).result()
    state = result.get_statevector(qc)
    probabilities = np.abs(state) ** 2
    best_index = int(np.argmax(probabilities[: len(scores)]))
    selected = hospitals[best_index]

    reason = []
    if selected.get("available_icu_beds", 0) == 0:
        reason.append("Selected hospital has no ICU capacity; recommending the best available backup.")
    else:
        reason.append("Optimal balance of ICU availability, ventilator support and emergency load.")
    if selected.get("distance") is not None:
        reason.append("Proximity metric prioritized for fast transfer.")

    return {
        "hospital": selected.get("hospital_name", "Unknown"),
        "reason": " ".join(reason),
        "priority": "High" if patient.get("severity") == "Critical" else "Medium"
    }
