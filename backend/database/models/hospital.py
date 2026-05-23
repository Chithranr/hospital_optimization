from datetime import datetime
from sqlalchemy.ext.hybrid import hybrid_property
from database.db import db

class Hospital(db.Model):
    __tablename__ = 'hospitals'

    hospital_id = db.Column(db.Integer, primary_key=True)
    hospital_name = db.Column(db.String(255), nullable=False, unique=True)
    location = db.Column(db.String(255), nullable=False)
    total_icu_beds = db.Column(db.Integer, nullable=False, default=0)
    available_icu_beds = db.Column(db.Integer, nullable=False, default=0)
    ventilators = db.Column(db.Integer, nullable=False, default=0)
    available_ventilators = db.Column(db.Integer, nullable=False, default=0)
    doctors_available = db.Column(db.Integer, nullable=False, default=0)
    nurses_available = db.Column(db.Integer, nullable=False, default=0)
    hospital_load_percentage = db.Column(db.Float, nullable=False, default=0.0)
    emergency_status = db.Column(db.String(50), nullable=False, default='Normal')
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    staff = db.relationship('Staff', backref='hospital', lazy='dynamic')
    equipment = db.relationship('MedicalEquipment', backref='hospital', lazy='dynamic')
    alerts = db.relationship('EmergencyAlert', backref='hospital', lazy='dynamic')

    def update_load(self):
        if self.total_icu_beds > 0:
            occupied = max(0, self.total_icu_beds - self.available_icu_beds)
            self.hospital_load_percentage = min(100.0, round((occupied / self.total_icu_beds) * 100, 2))
        else:
            self.hospital_load_percentage = 0.0

    def update_status(self):
        if self.available_icu_beds <= 0 or self.available_ventilators <= 0:
            self.emergency_status = 'Critical'
        elif self.hospital_load_percentage >= 80:
            self.emergency_status = 'High'
        elif self.hospital_load_percentage >= 50:
            self.emergency_status = 'Medium'
        else:
            self.emergency_status = 'Normal'

    def to_dict(self):
        return {
            'hospital_id': self.hospital_id,
            'hospital_name': self.hospital_name,
            'location': self.location,
            'total_icu_beds': self.total_icu_beds,
            'available_icu_beds': self.available_icu_beds,
            'ventilators': self.ventilators,
            'available_ventilators': self.available_ventilators,
            'doctors_available': self.doctors_available,
            'nurses_available': self.nurses_available,
            'hospital_load_percentage': self.hospital_load_percentage,
            'emergency_status': self.emergency_status,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'created_at': self.created_at.isoformat(),
        }
