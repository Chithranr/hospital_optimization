import math

class AllocationEngine:
    @staticmethod
    def score_hospital(hospital, patient):
        icu_score = min(1.0, hospital.available_icu_beds / max(hospital.total_icu_beds, 1))
        vent_score = min(1.0, hospital.available_ventilators / max(hospital.ventilators, 1))
        load_penalty = 1.0 - min(1.0, hospital.hospital_load_percentage / 100.0)
        severity_factor = {'Low': 0.8, 'Medium': 1.0, 'Critical': 1.3}.get(patient.get('severity'), 1.0)

        distance_factor = 1.0
        if patient.get('location') and hasattr(hospital, 'location'):
            distance_factor = 1.0

        score = (icu_score * 0.45 + vent_score * 0.25 + load_penalty * 0.2 + distance_factor * 0.1) * severity_factor
        return round(score, 4)

    @staticmethod
    def recommend_hospital(hospitals, patient):
        if not hospitals:
            return {
                'hospital_name': None,
                'optimization_score': 0,
                'response_efficiency': 0,
                'notes': 'No hospitals available for assignment.'
            }

        best = None
        best_score = -math.inf
        for hospital in hospitals:
            score = AllocationEngine.score_hospital(hospital, patient)
            if score > best_score:
                best_score = score
                best = hospital

        efficiency = round(min(100, max(20, best_score * 80)), 2)
        return {
            'hospital_name': best.hospital_name,
            'optimization_score': best_score,
            'response_efficiency': efficiency,
            'notes': 'Recommended hospital based on ICU capacity, ventilators and load balancing.'
        }
