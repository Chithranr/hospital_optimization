from datetime import datetime
from database import db, Hospital, Patient, Staff, MedicalEquipment, Ambulance, EmergencyAlert

SAMPLE_HOSPITALS = [
    {
        'hospital_name': 'Apollo Hospital',
        'location': 'Sector 18, Gurugram',
        'total_icu_beds': 120,
        'available_icu_beds': 28,
        'ventilators': 45,
        'available_ventilators': 12,
        'doctors_available': 32,
        'nurses_available': 78,
        'latitude': 28.4595,
        'longitude': 77.0266,
    },
    {
        'hospital_name': 'Fortis Hospital',
        'location': 'Kolkata',
        'total_icu_beds': 90,
        'available_icu_beds': 16,
        'ventilators': 32,
        'available_ventilators': 6,
        'doctors_available': 26,
        'nurses_available': 64,
        'latitude': 22.5726,
        'longitude': 88.3639,
    },
    {
        'hospital_name': 'Manipal Hospital',
        'location': 'Bangalore',
        'total_icu_beds': 110,
        'available_icu_beds': 34,
        'ventilators': 38,
        'available_ventilators': 10,
        'doctors_available': 29,
        'nurses_available': 59,
        'latitude': 12.9716,
        'longitude': 77.5946,
    },
    {
        'hospital_name': 'CityCare Medical',
        'location': 'Chennai',
        'total_icu_beds': 75,
        'available_icu_beds': 12,
        'ventilators': 24,
        'available_ventilators': 4,
        'doctors_available': 18,
        'nurses_available': 42,
        'latitude': 13.0827,
        'longitude': 80.2707,
    },
    {
        'hospital_name': 'Narayana Health',
        'location': 'Bangalore',
        'total_icu_beds': 88,
        'available_icu_beds': 22,
        'ventilators': 30,
        'available_ventilators': 9,
        'doctors_available': 34,
        'nurses_available': 65,
        'latitude': 12.9352,
        'longitude': 77.6245,
    },
]

SAMPLE_STAFF = [
    {'hospital_name': 'Apollo Hospital', 'doctors_available': 32, 'nurses_available': 78, 'staff_load_percentage': 65.0},
    {'hospital_name': 'Fortis Hospital', 'doctors_available': 26, 'nurses_available': 64, 'staff_load_percentage': 70.0},
    {'hospital_name': 'Manipal Hospital', 'doctors_available': 29, 'nurses_available': 59, 'staff_load_percentage': 58.0},
    {'hospital_name': 'CityCare Medical', 'doctors_available': 18, 'nurses_available': 42, 'staff_load_percentage': 72.0},
]

SAMPLE_EQUIPMENT = [
    {'hospital_name': 'Apollo Hospital', 'ventilators': 45, 'oxygen_units': 120, 'monitors': 68, 'availability_status': 'Available'},
    {'hospital_name': 'Fortis Hospital', 'ventilators': 32, 'oxygen_units': 90, 'monitors': 54, 'availability_status': 'Available'},
    {'hospital_name': 'Manipal Hospital', 'ventilators': 38, 'oxygen_units': 100, 'monitors': 60, 'availability_status': 'Available'},
    {'hospital_name': 'CityCare Medical', 'ventilators': 24, 'oxygen_units': 60, 'monitors': 40, 'availability_status': 'Available'},
]

SAMPLE_AMBULANCES = [
    {'current_location': 'Sector 18', 'status': 'Available', 'assigned_patient': None},
    {'current_location': 'Gariahat', 'status': 'On Duty', 'assigned_patient': 'Patient-102'},
    {'current_location': 'Hebbal', 'status': 'Available', 'assigned_patient': None},
]

SAMPLE_PATIENTS = [
    {'patient_name': 'Sonia Kapoor', 'severity': 'Critical', 'location': 'Sector 18', 'icu_required': True, 'ventilator_required': True, 'assigned_hospital': 'Apollo Hospital', 'allocation_status': 'Assigned'},
    {'patient_name': 'Rajat Sen', 'severity': 'Medium', 'location': 'Park Street', 'icu_required': False, 'ventilator_required': False, 'assigned_hospital': 'Fortis Hospital', 'allocation_status': 'Assigned'},
    {'patient_name': 'Anita Reddy', 'severity': 'Low', 'location': 'Indiranagar', 'icu_required': False, 'ventilator_required': False, 'assigned_hospital': 'Manipal Hospital', 'allocation_status': 'Assigned'},
    {'patient_name': 'Nikhil Sharma', 'severity': 'Critical', 'location': 'MG Road', 'icu_required': True, 'ventilator_required': True, 'assigned_hospital': 'CityCare Medical', 'allocation_status': 'Assigned'},
    {'patient_name': 'Priya Patel', 'severity': 'Medium', 'location': 'Jayanagar', 'icu_required': False, 'ventilator_required': True, 'assigned_hospital': 'Apollo Hospital', 'allocation_status': 'Assigned'},
]

SAMPLE_ALERTS = [
    {'hospital_name': 'Fortis Hospital', 'alert_type': '🚨 ICU Capacity Critical', 'alert_message': 'ICU occupancy above 85%. Immediate transfer recommended.', 'priority_level': 'Critical'},
    {'hospital_name': 'CityCare Medical', 'alert_type': '⚠ Ventilator Shortage', 'alert_message': 'Less than 5 ventilators available. Replenishment required.', 'priority_level': 'Critical'},
    {'hospital_name': 'Apollo Hospital', 'alert_type': '🚑 Emergency Surge Detected', 'alert_message': 'Patient inflow rising rapidly in the trauma unit.', 'priority_level': 'Medium'},
    {'hospital_name': 'Narayana Health', 'alert_type': '⚠ Staff Overload', 'alert_message': 'Support staff availability is below safe thresholds.', 'priority_level': 'Medium'},
]


def seed_sample_data():
    for row in SAMPLE_HOSPITALS:
        hospital = Hospital.query.filter_by(hospital_name=row['hospital_name']).first()
        if not hospital:
            hospital = Hospital(**row)
            hospital.update_load()
            hospital.update_status()
            db.session.add(hospital)
    db.session.commit()

    for row in SAMPLE_STAFF:
        hospital = Hospital.query.filter_by(hospital_name=row['hospital_name']).first()
        if hospital:
            staff = Staff.query.filter_by(hospital_name=row['hospital_name']).first()
            if not staff:
                staff = Staff(
                    hospital_id=hospital.hospital_id,
                    hospital_name=hospital.hospital_name,
                    doctors_available=row['doctors_available'],
                    nurses_available=row['nurses_available'],
                    staff_load_percentage=row['staff_load_percentage'],
                )
                db.session.add(staff)
    db.session.commit()

    for row in SAMPLE_EQUIPMENT:
        hospital = Hospital.query.filter_by(hospital_name=row['hospital_name']).first()
        if hospital:
            equipment = MedicalEquipment.query.filter_by(hospital_name=row['hospital_name']).first()
            if not equipment:
                equipment = MedicalEquipment(
                    hospital_id=hospital.hospital_id,
                    hospital_name=hospital.hospital_name,
                    ventilators=row['ventilators'],
                    oxygen_units=row['oxygen_units'],
                    monitors=row['monitors'],
                    availability_status=row['availability_status'],
                )
                db.session.add(equipment)
    db.session.commit()

    for row in SAMPLE_AMBULANCES:
        if not Ambulance.query.filter_by(current_location=row['current_location'], status=row['status']).first():
            ambulance = Ambulance(**row)
            db.session.add(ambulance)
    db.session.commit()

    for row in SAMPLE_PATIENTS:
        if not Patient.query.filter_by(patient_name=row['patient_name']).first():
            patient = Patient(**row)
            db.session.add(patient)
    db.session.commit()

    for row in SAMPLE_ALERTS:
        if not EmergencyAlert.query.filter_by(alert_message=row['alert_message']).first():
            alert = EmergencyAlert(
                hospital_name=row['hospital_name'],
                alert_type=row['alert_type'],
                alert_message=row['alert_message'],
                priority_level=row['priority_level'],
            )
            db.session.add(alert)
    db.session.commit()

    print('Seed data loaded successfully.')
