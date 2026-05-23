from database import Hospital, Patient, MedicalEquipment, Staff
from sqlalchemy import func

class AnalyticsService:
    @staticmethod
    def icu_utilization():
        hospitals = Hospital.query.all()
        return {
            'total_hospitals': len(hospitals),
            'average_utilization': round(sum(hospital.hospital_load_percentage for hospital in hospitals) / max(len(hospitals), 1), 2),
            'breakdown': [hospital.to_dict() for hospital in hospitals],
        }

    @staticmethod
    def emergency_severity_distribution():
        distribution = {
            'Low': Patient.query.filter_by(severity='Low').count(),
            'Medium': Patient.query.filter_by(severity='Medium').count(),
            'Critical': Patient.query.filter_by(severity='Critical').count(),
        }
        return distribution

    @staticmethod
    def hospital_load_comparison():
        hospitals = Hospital.query.order_by(Hospital.hospital_load_percentage.desc()).all()
        return [
            {
                'hospital_name': hospital.hospital_name,
                'hospital_load_percentage': hospital.hospital_load_percentage,
                'available_icu_beds': hospital.available_icu_beds,
                'available_ventilators': hospital.available_ventilators,
            }
            for hospital in hospitals
        ]

    @staticmethod
    def equipment_usage_trends():
        equipment = MedicalEquipment.query.all()
        return [
            {
                'hospital_name': item.hospital_name,
                'ventilators': item.ventilators,
                'oxygen_units': item.oxygen_units,
                'monitors': item.monitors,
                'availability_status': item.availability_status,
            }
            for item in equipment
        ]

    @staticmethod
    def staff_workload_analytics():
        staff_rows = Staff.query.all()
        return [
            {
                'hospital_name': row.hospital_name,
                'doctors_available': row.doctors_available,
                'nurses_available': row.nurses_available,
                'staff_load_percentage': row.staff_load_percentage,
            }
            for row in staff_rows
        ]
