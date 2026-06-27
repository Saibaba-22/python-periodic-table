import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from config import Config


def send_email(name, recipient_email, launch_link):
    """
    Send launch link through Email
    """

    subject = "Periodic Table Launched"

    body = f"""
Hello {name},
Thank you for registering for $@! Periodic Table in visualization view.
Your Periodic Table is now available.
Launch Here:
{launch_link}
Thank you.
"""

    try:
        message = MIMEMultipart()
        message["From"] = Config.EMAIL_ADDRESS
        message["To"] = recipient_email
        message["Subject"] = subject

        message.attach(MIMEText(body, "plain"))

        server = smtplib.SMTP(Config.MAIL_SERVER, Config.MAIL_PORT)
        server.starttls()
        server.login(Config.MAIL_ADDRESS, Config.MAIL_PASSWORD)

        server.sendmail(
            Config.EMAIL_ADDRESS,
            recipient_email,
            message.as_string()
        )

        server.quit()

        return True

    except Exception as e:
        print("Email Error:", e)
        return False

