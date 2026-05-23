from datetime import datetime
from database.db import db

class EmergencyAlert(db.Model):
    __tablename__ = 'emergency_alerts'

    alert_id = db.Column(db.Integer, primary_key=True)
    hospital_id = db.Column(db.Integer, db.ForeignKey('hospitals.hospital_id'), nullable=True)
    hospital_name = db.Column(db.String(255), nullable=False)
    alert_type = db.Column(db.String(100), nullable=False)
    alert_message = db.Column(db.Text, nullable=False)
    priority_level = db.Column(db.Enum('Low', 'Medium', 'Critical', name='priority_levels'), nullable=False, default='Low')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'alert_id': self.alert_id,
            'hospital_id': self.hospital_id,
            'hospital_name': self.hospital_name,
            'alert_type': self.alert_type,
            'alert_message': self.alert_message,
            'priority_level': self.priority_level,
            'created_at': self.created_at.isoformat(),
        }
