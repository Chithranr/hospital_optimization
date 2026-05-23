from database.db import db

class Staff(db.Model):
    __tablename__ = 'staff'

    staff_id = db.Column(db.Integer, primary_key=True)
    hospital_id = db.Column(db.Integer, db.ForeignKey('hospitals.hospital_id'), nullable=False)
    hospital_name = db.Column(db.String(255), nullable=False)
    doctors_available = db.Column(db.Integer, nullable=False, default=0)
    nurses_available = db.Column(db.Integer, nullable=False, default=0)
    staff_load_percentage = db.Column(db.Float, nullable=False, default=0.0)

    def to_dict(self):
        return {
            'staff_id': self.staff_id,
            'hospital_id': self.hospital_id,
            'hospital_name': self.hospital_name,
            'doctors_available': self.doctors_available,
            'nurses_available': self.nurses_available,
            'staff_load_percentage': self.staff_load_percentage,
        }
