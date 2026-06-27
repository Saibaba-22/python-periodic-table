# routes.py
from flask import Blueprint, render_template, request, jsonify
from models import db, User
from messaging import send_notification
from config import Config

main = Blueprint("main", __name__)

# Registration Page
@main.route("/", methods=["GET"])
def index():
    return render_template("registerpage.html")

# Register User
@main.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    name = data.get("name")
    age = data.get("age")
    purpose = data.get("purpose")
    contact_method = data.get("contact_method")
    email = data.get("email")
    phone = data.get("phone")
    telegram = data.get("telegram")

    # Basic Validation
    if not name:
        return jsonify({
            "success": False,
            "message": "Name is required."
        }), 400

    if not age:
        return jsonify({
            "success": False,
            "message": "Age is required."
        }), 400

    if not purpose:
        return jsonify({
            "success": False,
            "message": "Purpose is required."
        }), 400

    if contact_method not in [
        "email",
        "sms",
        "telegram",
        "whatsapp"
    ]:
        return jsonify({
            "success": False,
            "message": "Invalid contact method."
        }), 400

    # Save User
    user = User(
        name=name,
        age=age,
        purpose=purpose,
        contact_method=contact_method,
        email=email,
        phone=phone,
        telegram=telegram
    )

    db.session.add(user)
    db.session.commit()

    # Launch Link
    launch_link = f"{Config.BASE_URL}/periodic"

    # Send Message
    try:
        send_notification(
            method=contact_method,
            email=email,
            phone=phone,
            telegram=telegram,
            launch_link=launch_link
        )

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500
    return jsonify({
        "success": True,
        "message": "Registration successful.",
        "launch_link": launch_link
    })


# Periodic Table Page
@main.route("/periodic", methods=["GET"])
def periodic():
    return render_template("index.html")

# Health Check
@main.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "running"
    })

