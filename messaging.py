"""
messaging.py

Central messaging dispatcher.

Supported:
- Email
- SMS
- WhatsApp
- Telegram
"""

from services.email_service import send_email
from services.sms_service import send_sms
from services.whatsapp_service import send_whatsapp
from services.telegram_service import send_telegram

def build_message(launch_link):
    """
    Creates the message that will be sent to users.
    """

    return f"""
Thank you for registering! $@! Periodic Table 
Your registration was successful.
Launch the Periodic Table using the link below:
{launch_link}
Enjoy learning!
"""

def send_notification(contact_method,
                      launch_link,
                      email=None,
                      phone=None,
                      telegram_chat_id=None):
    """
    Sends notification based on selected contact method.

    Parameters
    ----------
    contact_method : str
        email / sms / whatsapp / telegram

    launch_link : str
    email : str
    phone : str
    telegram_chat_id : str

    Returns
    -------
    bool
    """

    message = build_message(launch_link)
    method = contact_method.lower()

    if method == "email":
        if not email:
            raise ValueError("Email address missing.")
        return send_email(
            name=name,
            recipient_email=email,
            launch_link=launch_link
        )

    elif method == "sms":
        if not phone:
            raise ValueError("Phone number missing.")
        return send_sms(
            phone=phone,
            message=message
        )

    elif method == "whatsapp":
        if not phone:
            raise ValueError("Phone number missing.")
        return send_whatsapp(
            phone=phone,
            message=message
        )

    elif method == "telegram":
        if not telegram_chat_id:
            raise ValueError("Telegram Chat ID missing.")
        return send_telegram(
            chat_id=telegram_chat_id,
            message=message
        )

    else:
        raise ValueError(f"Unsupported contact method: {contact_method}")

