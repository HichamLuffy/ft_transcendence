
from datetime import timedelta, datetime, UTC
from app.core.config import JWT_SECRET_KEY, JWT_GENERATION_ALG
import jwt

from pwdlib import PasswordHash
from pwdlib.hashers.argon2 import Argon2Hasher


password_hasher = PasswordHash(
    (
        Argon2Hasher(),
    )
)






def hash_password(password: str) :
    return password_hasher.hash(password)


def verify_password(password: str, hash: str) -> bool:
    return password_hasher.verify(password=password, hash=hash)


def generate_jwt_token(user_id: str, expires_in: timedelta = timedelta(minutes=15), need_otp: bool = False) -> str:
    expire_at = datetime.now(UTC) + (expires_in)

    to_encode = {"exp": expire_at, "sub": user_id, "otp": need_otp}

    
    return jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_GENERATION_ALG)






