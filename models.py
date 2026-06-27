# models.py

from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    # User Information
    name = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    purpose = db.Column(db.String(255), nullable=False)

    # Contact Preference
    contact_method = db.Column(db.String(20), nullable=False)

    # Contact Details
    email = db.Column(db.String(150), nullable=True)
    phone = db.Column(db.String(20), nullable=True)
    telegram = db.Column(db.String(100), nullable=True)

    # Link Sent
    launch_link = db.Column(db.String(500), nullable=True)

    # Registration Time
    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    def __repr__(self):
        return f"<User {self.id} - {self.name}>"

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "age": self.age,
            "purpose": self.purpose,
            "contact_method": self.contact_method,
            "email": self.email,
            "phone": self.phone,
            "telegram": self.telegram,
            "launch_link": self.launch_link,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S")
        }

