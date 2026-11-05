from sqlmodel import Session, select, col, func, or_, and_

from app.models.user import( UserRead, User, UserCreate, UserProfile,
                             PasswordReset, ResetPassword, ProfileUpdate,
                             UserSettings, UserProfileMetaData)

from app.models.friendship import Friendship

from app.core.security import hash_password, verify_password
import uuid
from pathlib import Path
from fastapi import UploadFile
import uuid
from datetime import datetime, timedelta, UTC, timezone

from app.core.config import UPLOADS_BASE_UL, GOOGLE_CLIENT_ID


from google.auth.transport import requests as g_requests
from google.oauth2 import id_token



    

def get_user_by_email(session: Session, email: str) -> User | None:
    query = select(User).where(User.email == email)
    user = session.exec(query).first()
    return user


def create_user(session: Session, user: UserCreate):
    db_user = User.model_validate(
        user,
        update={
            "password_hash": hash_password(user.password),
            "username": user.email,
            "profile": UserProfile(full_name=user.full_name),
            "settings": UserSettings()
            }
    )

    session.add(db_user)
    
    session.commit()
    session.refresh(db_user)
    return db_user


DUMMY_HASH = hash_password("dummy")

def authenticate(session: Session, email: str, password: str):
    user = get_user_by_email(session, email)

    if user == None:
        verify_password(password, DUMMY_HASH)
        return None
    if not verify_password(password, user.password_hash):
        return None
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
MAX_FILE_SIZE = 3 * 1024 * 1024 # 3MB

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
    if len(update_data) == 0: return profile # no need to change anything

    for field, value in update_data.items():
        if value:
            setattr(profile, field, value)

    session.add(profile)
    session.commit()
    session.refresh(profile)
    return profile

def find_all_users(
    session: Session, 
    user_id: str, 
    q: str | None, 
    page: int, 
    page_size: int, 
    exclude_friends: bool | None,
    country: str | None
):
    def apply_filters(statement):
        statement = statement.where(UserProfile.user_id != user_id)
        
        if q and q.strip():
            pattern = f"%{q.strip()}%"
            statement = statement.where(col(UserProfile.full_name).ilike(pattern))
        if country and country.strip():
            pattern = f"%{country.strip()}%"
            statement = statement.where(col(UserProfile.country).ilike(pattern))

        if exclude_friends:
            from app.services.friends import get_user_frienships
            friends = get_user_frienships(session, user_id)
            if friends:
                ids = {
                    f.addresse_id if f.requester_id == user_id else f.requester_id
                    for f in friends
                }
                ids.discard(user_id)
                if ids:
                    statement = statement.where(col(UserProfile.user_id).not_in(list(ids)))
        return statement

    count_stmt = select(func.count()).select_from(UserProfile)
    count_stmt = apply_filters(count_stmt)
    total_count = session.exec(count_stmt).one()

    join_condition = or_(
        and_(
            Friendship.requester_id == user_id,
            Friendship.addresse_id == UserProfile.user_id,
        ),
        and_(
            Friendship.addresse_id == user_id,
            Friendship.requester_id == UserProfile.user_id,
        ),
    )

    query = select(UserProfile, Friendship).outerjoin(Friendship, join_condition)
    query = apply_filters(query)

    offset = (page - 1) * page_size
    users = session.exec(query.offset(offset).limit(page_size)).all()

    return users, total_count


def update_password(session: Session, user: User, old_password: str, new_password: str):

    if not user.password_hash:
        raise ValueError("Account is not associated with any password")

    if not verify_password(old_password, user.password_hash):
        raise ValueError("Wrong password, you can always reset it")

    if verify_password(new_password, user.password_hash):
        raise ValueError("The old and new passwords are identical")
    

    user.password_hash = hash_password(new_password)
    session.add(user)
    session.commit()



def get_user_by_id(session: Session, id: str):
    user = session.exec(select(User).where(User.id == id)).first()
    if not user: return None
    return user


def login_with_google(session: Session, credential: str):

    id_info = id_token.verify_oauth2_token(credential,
                                           g_requests.Request(),
                                           GOOGLE_CLIENT_ID
                                           )

    full_name = id_info.get("name", "")
    email = id_info.get("email", "")
    picture = id_info.get("picture", "")
    google_id= id_info.get("sub")

    is_new_user = False
    user = get_user_by_email(session, email)

    if  user is None:
        user = User(
            email=email,
            google_id=google_id
        )
        user.profile = UserProfile(full_name=full_name, image_url=picture)
        user.settings = UserSettings()
        session.add(user)
        session.commit()
        session.refresh(user)

        is_new_user = True
    else:
        if user.google_id is None:
            raise ValueError("This email is linked to a password")

    return user, is_new_user

    
def get_user_metadata(session: Session, user: User, user_id: str):
    from  app.services.trips.trip_service import get_user_trips
    total_friends = session.exec(select(func.count(Friendship.id)).where(or_(Friendship.addresse_id == user_id, Friendship.requester_id == user_id), Friendship.status == "accepted")).one()
    trips = get_user_trips(session, user, user_id)

    places = 0

    return UserProfileMetaData(total_friends=total_friends, total_trips=len(trips), total_places=0)



