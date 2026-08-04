from fastapi_mail import ConnectionConfig, NameEmail, FastMail, MessageSchema, MessageType
from app.core.config import( SMTP_USER, SMTP_PASSWORD, 
EMAILS_FROM_EMAIL,SMTP_PORT, SMTP_HOST)

from jinja2 import Environment, FileSystemLoader
from pathlib import Path


conf = ConnectionConfig(
    MAIL_USERNAME=SMTP_USER,
    MAIL_PASSWORD=SMTP_PASSWORD,
    MAIL_FROM=EMAILS_FROM_EMAIL,
    MAIL_PORT=SMTP_PORT,
    MAIL_SERVER=SMTP_HOST,
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

async def send_email(
        to: NameEmail,
        subject: str,
        body: str,
        html: str | None = None
                                ):
    message = MessageSchema(
        subject=subject,
        recipients=[to],
        body=html if html else body,
        subtype=MessageType.html if html else MessageType.plain
    )

    fast_mail = FastMail(config=conf)
    await fast_mail.send_message(message)



TEMPLATES_DIR = Path(__file__).resolve().parents[2] / "templates"
env = Environment(loader=FileSystemLoader(TEMPLATES_DIR))

def compose_html(name: str, context: dict):
    return env.get_template(name).render(context)