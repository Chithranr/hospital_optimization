import math
import numpy as np

SCALING = {
    'Low': 0.8,
    'Medium': 1.0,
    'Critical': 1.2,
}

class QuantumOptimizer:
    @staticmethod
    def build_scores(hospitals, patient):
        severity_factor = SCALING.get(patient.get('severity', 'Medium'), 1.0)
        icu_required = bool(patient.get('icu_required', False))
        ventilator_required = bool(patient.get('ventilator_required', False))
        scores = []

        for hospital in hospitals:
            available_icu = hospital.get('available_icu_beds', 0)
            total_icu = max(hospital.get('total_icu_beds', 1), 1)
            available_ventilators = hospital.get('available_ventilators', hospital.get('ventilators', 0))
            total_ventilators = max(hospital.get('ventilators', 1), 1)
            distance = hospital.get('distance', 0)

            icu_ratio = available_icu / total_icu
            vent_ratio = min(1.0, available_ventilators / max(1.0, total_ventilators))
            load_balance = 1.0 - min(1.0, (total_icu - available_icu) / total_icu)
            distance_score = max(0.0, 1.0 - min(1.0, distance / 30.0))

            score = (icu_ratio * 0.45 + vent_ratio * 0.25 + load_balance * 0.2 + distance_score * 0.1) * severity_factor

            if icu_required and available_icu == 0:
                score = 0.01
            if ventilator_required and available_ventilators == 0:
                score = 0.01

            scores.append(max(score, 0.01))

        return scores

    @staticmethod
    def optimize_allocation(hospitals, patient):
        if not hospitals:
            return {
                'hospital_name': None,
                'optimization_score': 0,
                'resource_efficiency': 0,
                'recommendations': [],
                'reason': 'No hospitals available to optimize.'
            }

        scores = QuantumOptimizer.build_scores(hospitals, patient)
        max_score = max(scores) if scores else 1.0
        sorted_indices = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)
        top_indices = sorted_indices[:3]

        recommendations = []
        for index in top_indices:
            hospital = hospitals[index]
            score = float(scores[index])
            chance = int(round((score / max_score) * 100)) if max_score else 0
            recommendations.append({
                'hospital_name': hospital.get('hospital_name') or hospital.get('name') or 'Unknown',
                'available_icu_beds': hospital.get('available_icu_beds', 0),
                'available_ventilators': hospital.get('available_ventilators', hospital.get('ventilators', 0)),
                'distance': hospital.get('distance', 0),
                'score': round(score, 4),
                'chance_percentage': chance,
                'status': f'{chance}% chance of getting a bed',
            })

        selected_index = top_indices[0]
        selected = hospitals[selected_index]
        selected_score = float(scores[selected_index])
        selected_chance = int(round((selected_score / max_score) * 100)) if max_score else 0

        reason = 'Top hospitals are chosen based on ICU availability, ventilators, load balance and proximity to the patient.'
        if patient.get('severity') == 'Critical':
            reason += ' Critical cases prioritize available ICU capacity and rapid transfer.'

        best_index = selected_index
        try:
            from qiskit import QuantumCircuit
            from qiskit_aer import AerSimulator

            qubit_count = max(1, math.ceil(math.log2(len(scores))))
            padded_length = 2 ** qubit_count
            amplitudes = np.array(scores, dtype=float)
            norm = np.linalg.norm(amplitudes)
            if norm > 0:
                amplitudes = amplitudes / norm
            padded = np.zeros(padded_length, dtype=complex)
            padded[: len(amplitudes)] = amplitudes
            padded /= np.linalg.norm(padded)

            qc = QuantumCircuit(qubit_count)
            qc.initialize(padded, qc.qubits)
            qc.save_statevector()

            backend = AerSimulator(method='statevector')
            result = backend.run(qc).result()
            state = result.get_statevector()
            probabilities = np.abs(state) ** 2
            best_index = int(np.argmax(probabilities[: len(scores)]))
        except Exception:
            best_index = selected_index

        if best_index != selected_index:
            selected = hospitals[best_index]
            selected_score = float(scores[best_index])
            selected_chance = int(round((selected_score / max_score) * 100)) if max_score else 0

        return {
            'hospital_name': selected.get('hospital_name') or selected.get('name') or 'Unknown',
            'optimization_score': round(selected_score, 4),
            'resource_efficiency': round(min(100.0, selected_score * 80.0), 2),
            'selected_chance_percentage': selected_chance,
            'recommendations': recommendations,
            'reason': reason,
        }
