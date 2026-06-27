import uuid
import secrets
import re
from datetime import datetime
from flask import current_app

def generate_launch_token():
    """
    Generate a secure unique token for each registered user.
    """
    return secrets.token_urlsafe(32)


def generate_uuid():
    """
    Generate a UUID string.
    """
    return str(uuid.uuid4())


def get_current_timestamp():
    """
    Return current UTC timestamp.
    """
    return datetime.utcnow()


def generate_launch_link(token):
    """
    Generate the periodic table launch URL.
    Example:
    http://YOUR_SERVER_IP/launch/<token>
    """
    base_url = current_app.config.get(
        "BASE_URL",
        "http://127.0.0.1:5000"
    )
    return f"{base_url}/launch/{token}"

def clean_string(value):
    """
    Remove leading/trailing whitespace.
    """
    if value is None:
        return ""
    return str(value).strip()

def is_valid_email(email):
    """
    Validate email address.
    """
    if not email:
        return False

    pattern = r'^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    return re.match(pattern, email) is not None

def is_valid_phone(phone):
    """
    Validate international phone number.
    Examples:
    +919876543210
    9876543210
    """
    if not phone:
        return False
    pattern = r'^\+?[1-9]\d{9,14}$'
    return re.match(pattern, phone) is not None

def is_valid_name(name):
    """
    Validate person's name.
    """
    if not name:
        return False
    return len(name.strip()) >= 2

def is_valid_age(age):
    """
    Validate age.
    """
    try:
        age = int(age)
        return 1 <= age <= 120
    except (ValueError, TypeError):
        return False

def format_datetime(dt):
    """
    Convert datetime object to readable string.
    """
    if dt is None:
        return ""
    return dt.strftime("%Y-%m-%d %H:%M:%S")

def success_response(message, data=None):
    """
    Standard success response.
    """
    return {
        "success": True,
        "message": message,
        "data": data or {}
    }

def error_response(message):
    """
    Standard error response.
    """
    return {
        "success": False,
        "message": message
    }

