import secrets
import string

ALPHANUMERIC = string.ascii_letters + string.digits  # a-z, A-Z, 0-9
LENGHT = 7
def generate_id():
    return "".join(secrets.choice(ALPHANUMERIC) for _ in range(LENGHT))