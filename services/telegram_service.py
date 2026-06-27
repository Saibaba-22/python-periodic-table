import requests
from config import Config

def send_telegram(chat_id, launch_link):
    """
    Send launch link through Telegram Bot
    """
    message = f"""
Periodic Table is Ready.
Open Here:
{launch_link}
"""

    url = f"https://api.telegram.org/bot{Config.TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": message
    }

    try:
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            return True
        return False
    except Exception as e:
        print("Telegram Error:", e)
        return False

