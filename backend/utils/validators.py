VALID_SEVERITY = {'Low', 'Medium', 'Critical'}


def validate_hospital_data(payload):
    if not payload.get('hospital_name'):
        return False, 'Hospital name is required.'
    if not payload.get('location'):
        return False, 'Hospital location is required.'
    if payload.get('total_icu_beds', 0) < 0:
        return False, 'Total ICU beds cannot be negative.'
    return True, 'Valid payload.'


def validate_patient_data(payload):
    if not payload.get('patient_name'):
        return False, 'Patient name is required.'
    if not payload.get('location'):
        return False, 'Patient location is required.'
    severity = payload.get('severity', 'Medium')
    if severity not in VALID_SEVERITY:
        return False, 'Severity must be one of {}.'.format(', '.join(sorted(VALID_SEVERITY)))
    return True, 'Valid payload.'
