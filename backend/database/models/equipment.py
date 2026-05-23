from database.db import db

class MedicalEquipment(db.Model):
    __tablename__ = 'medical_equipment'

    equipment_id = db.Column(db.Integer, primary_key=True)
    hospital_id = db.Column(db.Integer, db.ForeignKey('hospitals.hospital_id'), nullable=False)
    hospital_name = db.Column(db.String(255), nullable=False)
    ventilators = db.Column(db.Integer, nullable=False, default=0)
    oxygen_units = db.Column(db.Integer, nullable=False, default=0)
    monitors = db.Column(db.Integer, nullable=False, default=0)
    availability_status = db.Column(db.String(50), nullable=False, default='Available')

    def to_dict(self):
        return {
            'equipment_id': self.equipment_id,
            'hospital_id': self.hospital_id,
            'hospital_name': self.hospital_name,
            'ventilators': self.ventilators,
            'oxygen_units': self.oxygen_units,
            'monitors': self.monitors,
            'availability_status': self.availability_status,
        }
