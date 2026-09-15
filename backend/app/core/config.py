import os

DB_URL = os.getenv("DB_URL")

JWT_EXPIRES_IN_MINUTES = 2000

JWT_SECRET_KEY= os.getenv("JWT_SECRET_KEY")

JWT_GENERATION_ALG = "HS256"



SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
EMAILS_FROM_EMAIL = os.getenv("EMAILS_FROM_EMAIL")
SMTP_PORT = os.getenv("SMTP_PORT")
SMTP_HOST = os.getenv("SMTP_HOST")

FRONTEND_URL = os.getenv("FRONTEND_URL") or "https://localhost:8443"


UPLOADS_BASE_UL = "https://localhost:8443/uploads"

GOOGLE_CLIENT_ID=os.getenv("GOOGLE_CLIENT_ID")




