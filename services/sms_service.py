from twilio.rest import Client
from config import Config


def send_sms(phone_number, launch_link):
    """
    Send launch link using SMS
    """

    try:

        client = Client(
            Config.TWILIO_ACCOUNT_SID,
            Config.TWILIO_AUTH_TOKEN
        )

        client.messages.create(
            body=f"Periodic Table is Live!\n{launch_link}",
            from_=Config.TWILIO_PHONE,
            to=phone_number
        )

        return True

    except Exception as e:
        print("SMS Error:", e)
        return False

