
from jose import JWTError, jwt

from app.core.config import settings
from app.services.connection_manager import notification_manager

router = APIRouter()


def verify_token(token: str) -> int | None:
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=["HS256"],
        )

        subject = payload.get("sub")
        if subject is None:
            return None

        user_id = int(subject)
        return user_id if user_id > 0 else None

    except (JWTError, ValueError, TypeError):
        return None