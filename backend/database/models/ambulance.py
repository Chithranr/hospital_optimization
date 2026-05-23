from database.db import db

class Ambulance(db.Model):
    __tablename__ = 'ambulances'

    ambulance_id = db.Column(db.Integer, primary_key=True)
    current_location = db.Column(db.String(255), nullable=False)
    status = db.Column(db.Enum('Available', 'On Duty', 'Maintenance', name='ambulance_statuses'), nullable=False, default='Available')
    assigned_patient = db.Column(db.String(255), nullable=True)

    def to_dict(self):
        return {
            'ambulance_id': self.ambulance_id,
            'current_location': self.current_location,
            'status': self.status,
            'assigned_patient': self.assigned_patient,
        }
