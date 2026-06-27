import requests
from config import Config


def send_whatsapp(phone_number, launch_link):
    """
    Send launch link through WhatsApp Cloud API
    """

    url = f"https://graph.facebook.com/v20.0/{Config.WHATSAPP_PHONE_NUMBER_ID}/messages"

    headers = {
        "Authorization": f"Bearer {Config.WHATSAPP_ACCESS_TOKEN}",
        "Content-Type": "application/json"
    }

    payload = {
        "messaging_product": "whatsapp",
        "to": phone_number,
        "type": "text",
        "text": {
            "body": f"Periodic Table is Live!\n{launch_link}"
        }
    }

    try:

        response = requests.post(
            url,
            headers=headers,
            json=payload
        )

        if response.status_code in [200, 201]:
            return True

        print(response.text)
        return False

    except Exception as e:
        print("WhatsApp Error:", e)
        return False

