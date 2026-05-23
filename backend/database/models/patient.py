from datetime import datetime
from database.db import db

class Patient(db.Model):
    __tablename__ = 'patients'

    patient_id = db.Column(db.Integer, primary_key=True)
    patient_name = db.Column(db.String(255), nullable=False)
    severity = db.Column(db.Enum('Low', 'Medium', 'Critical', name='severity_levels'), nullable=False, default='Medium')
    location = db.Column(db.String(255), nullable=False)
    icu_required = db.Column(db.Boolean, default=True)
    ventilator_required = db.Column(db.Boolean, default=False)
    assigned_hospital = db.Column(db.String(255), nullable=True)
    allocation_status = db.Column(db.String(100), nullable=False, default='Pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'patient_id': self.patient_id,
            'patient_name': self.patient_name,
            'severity': self.severity,
            'location': self.location,
            'icu_required': self.icu_required,
            'ventilator_required': self.ventilator_required,
            'assigned_hospital': self.assigned_hospital,
            'allocation_status': self.allocation_status,
            'created_at': self.created_at.isoformat(),
        }
