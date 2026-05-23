from .db import db
from .models.hospital import Hospital
from .models.patient import Patient
from .models.alerts import EmergencyAlert
from .models.staff import Staff
from .models.equipment import MedicalEquipment
from .models.ambulance import Ambulance

__all__ = [
    'db',
    'Hospital',
    'Patient',
    'EmergencyAlert',
    'Staff',
    'MedicalEquipment',
    'Ambulance',
]
