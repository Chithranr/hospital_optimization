from database import Hospital


def hospital_snapshot(hospital):
    return {
        'hospital_name': hospital.hospital_name,
        'available_icu_beds': hospital.available_icu_beds,
        'available_ventilators': hospital.available_ventilators,
        'hospital_load_percentage': hospital.hospital_load_percentage,
        'emergency_status': hospital.emergency_status,
    }


def find_hospital_by_name(name):
    return Hospital.query.filter_by(hospital_name=name).first()
