
# from jose import JWTError, jwt
import jwt

# from config import settings
from app.config import JWT_SECRET_KEY, JWT_GENERATION_ALG

# def verify_token(token: str) -> int | None:
#     try:
#         payload = jwt.decode(
#             token,
#             settings.SECRET_KEY,
#             algorithms=["HS256"],
#         )

#         subject = payload.get("sub")
#         if subject is None:
#             return None

#         user_id = int(subject)
#         return user_id if user_id > 0 else None

#     except (JWTError, ValueError, TypeError):
#         return None


def verify_token(token: str) -> str | None:
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_GENERATION_ALG],
        )

        subject = payload.get("sub")
        if subject is None:
            return None

        print(f"After decoded the token: {subject}")

        return subject

    except (ValueError, TypeError):
        return None
    # except (JWTError, ValueError, TypeError):