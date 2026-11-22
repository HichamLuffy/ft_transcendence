import jwt
from app.config import JWT_SECRET_KEY, JWT_GENERATION_ALG

def verify_token(token: str) -> str | None:
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_GENERATION_ALG],
        )

        subject = payload.get("sub")
        if subject is None or payload.get("otp"):
            return None

        print(f"After decoded the token: {subject}")

        return subject

    except (ValueError, TypeError, jwt.PyJWTError):
        return None
    # except (JWTError, ValueError, TypeError):