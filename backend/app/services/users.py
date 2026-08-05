from sqlmodel import Session, select

from app.models import UserRead, User, UserCreate, UserProfile, PasswordReset, ResetPassword, ProfileUpdate

from app.core.security import hash_password, verify_password
import uuid
from pathlib import Path
from fastapi import UploadFile
import uuid
from datetime import datetime, timedelta, UTC, timezone

from app.core.config import UPLOADS_BASE_UL

def get_user_by_email(session: Session, email: str) -> User | None:
    query = select(User).where(User.email == email)
    user = session.exec(query).first()
    return user


def create_user(session: Session, user: UserCreate):
    db_user = User.model_validate(
        user,
        update={
            "password_hash": hash_password(user.password),
            "username": user.email
            }
    )

    db_profile = UserProfile(full_name=user.full_name, user=db_user)

    session.add(db_user)
    session.add(db_profile)
    
    session.commit()
    session.refresh(db_user)
    return db_user


DUMMY_HASH = "42277ef5fe0bc17ebe841be7054c1bb4e9d28c10c6d7b34b9e15e67b8d699208"

def authenticate(session: Session, email: str, password: str):
    user = get_user_by_email(session, email)

    if user == None:
        verify_password(password, DUMMY_HASH)
        return None
    valid = verify_password(password, user.password_hash)

    if not valid: return None

    return user



def create_reset_token(session: Session, id: str):
    query = select(PasswordReset).where(PasswordReset.user_id == id)

    entity = session.exec(query).first()

    now = datetime.now(timezone.utc).replace(tzinfo=None)

    if entity and entity.created_at > (now - timedelta(minutes=9)):
        # leave 1 minute gap
        return entity.token_hash

    token = str(uuid.uuid4())
    expire_at = now + timedelta(minutes=10)

    if not entity:
        entity = PasswordReset(
            user_id=id,
            token_hash=token,
            expires_at=expire_at,
            used_at=None
            )
    else:
        entity.token_hash = token
        entity.expires_at = expire_at
        entity.used_at = None

    session.add(entity)
    session.commit()
    # no need to refresh
    return token




def reset_password(session: Session, req: ResetPassword ):
    # this will throw Exception

    query = select(PasswordReset).where(PasswordReset.token_hash == req.token)

    entity = session.exec(query).first()


    if not entity:
        raise ValueError("Invalid token")

    if entity.used_at is not None:
        raise ValueError("Token Already used")

    now = datetime.now(timezone.utc).replace(tzinfo=None)

    if entity.expires_at < now:
        raise ValueError("The token has expired please request a new one")
    user = entity.user
    user.password_hash = hash_password(req.password)
    entity.used_at = now

    session.add(user)
    session.add(entity)
    session.commit()


    
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/jpg"}
UPLOAD_DIR = Path("/app/uploads")
MAX_FILE_SIZE = 3 * 1024 * 1024 * 1024 # 3MB

async def upload_image_and_get_url(image: UploadFile):
    if image.content_type  not in ALLOWED_TYPES:
        raise ValueError("File type is not allowed")
    contents = await image.read()

    if len(contents) > MAX_FILE_SIZE:
        raise ValueError("File size must not exceed 3MB")

    ext = Path(image.filename or "").suffix.lower()

    if ext not in {".png", ".jpg", ".jpeg"}:
        ext = ".jpg"

    filename = f"{uuid.uuid4().hex}{ext}"

    file_path = UPLOAD_DIR / filename


    with open(file_path, "wb") as f:
        f.write(contents)

    return f"{UPLOADS_BASE_UL}/{filename}"



def delete_image(url : str | None):
    if not url: return

    filename = Path(url).name
    path = UPLOAD_DIR / filename

    if path.exists():
        path.unlink()



async def update_profile(session: Session, user :User, payload: ProfileUpdate, image: UploadFile | None):
    profile = user.profile

    if not profile:
        raise ValueError("profile was not found")

    update_data = payload.model_dump(exclude_unset=True)

    if image and image.filename:
        new_image_url = await upload_image_and_get_url(image)

        delete_image(profile.image_url)

        update_data["image_url"] = new_image_url

    for field, value in update_data.items():
        if value:
            setattr(profile, field, value)

    session.add(profile)
    session.commit()
    session.refresh(profile)
    return profile

    









        
