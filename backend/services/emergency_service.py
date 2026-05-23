import random
from database import EmergencyAlert, Hospital, Staff, MedicalEquipment, db

class EmergencyService:
    @staticmethod
    def generate_alert(hospital, alert_type, message, priority):
        alert = EmergencyAlert(
            hospital_id=hospital.hospital_id if hospital else None,
            hospital_name=hospital.hospital_name if hospital else 'Unknown',
            alert_type=alert_type,
            alert_message=message,
            priority_level=priority,
        )
        db.session.add(alert)
        db.session.commit()
        return alert

    @staticmethod
    def monitor_hospital_resources(hospital):
        if not hospital:
            return

        if hospital.available_icu_beds <= 2:
            EmergencyService.generate_alert(
                hospital,
                'ICU Capacity',
                'ICU availability is critically low. Immediate patient redistribution required.',
                'Critical',
            )

        if hospital.available_ventilators <= 1:
            EmergencyService.generate_alert(
                hospital,
                'Ventilator Shortage',
                'Ventilator count has fallen below the safe threshold for current emergency load.',
                'Critical' if hospital.available_ventilators == 0 else 'Medium',
            )

        if hospital.hospital_load_percentage >= 90:
            EmergencyService.generate_alert(
                hospital,
                'Hospital Overload',
                'Hospital load is above 90%, request additional support and patient transfers.',
                'Critical',
            )

    @staticmethod
    def simulate_dynamic_updates():
        hospitals = Hospital.query.all()
        if not hospitals:
            return

        hospital = random.choice(hospitals)
        change = random.choice([-2, -1, 0, 1, 2])
        hospital.available_icu_beds = max(0, min(hospital.total_icu_beds, hospital.available_icu_beds + change))
        hospital.available_ventilators = max(0, min(hospital.ventilators, hospital.available_ventilators + random.choice([-1, 0, 1])))
        hospital.doctors_available = max(0, hospital.doctors_available + random.choice([-1, 0, 1]))
        hospital.nurses_available = max(0, hospital.nurses_available + random.choice([-1, 0, 1]))
        hospital.update_load()
        hospital.update_status()
        db.session.commit()
        EmergencyService.monitor_hospital_resources(hospital)

        if random.random() < 0.2:
            EmergencyService.generate_alert(
                hospital,
                'Dynamic Update',
                'Automated simulation updated hospital resource availability for operational monitoring.',
                'Low',
            )

monitor_hospital_resources = EmergencyService.monitor_hospital_resources
