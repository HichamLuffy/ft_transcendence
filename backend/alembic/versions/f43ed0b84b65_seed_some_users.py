"""seed some users

Revision ID: f43ed0b84b65
Revises: 1d678a538af9
Create Date: 2026-10-11 14:20:06.699644

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel
from datetime import datetime, timezone


# revision identifiers, used by Alembic.
revision: str = 'f43ed0b84b65'
down_revision: Union[str, Sequence[str], None] = '1d678a538af9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

users_table = sa.table(
    'users',
    sa.Column('id', sa.String(), primary_key=True),
    sa.Column('email', sa.String()),
    sa.Column('password_hash', sa.String()),
    sa.Column('created_at', sa.DateTime()),
    sa.Column('updated_at', sa.DateTime()),
    sa.Column('google_id', sa.String())
)

profiles_table = sa.table(
    'user_profiles',
    sa.Column('id', sa.Integer(), primary_key=True),
    sa.Column('user_id', sa.String()),
    sa.Column('full_name', sa.String()),
    sa.Column('bio', sa.String()),
    sa.Column('image_url', sa.String()),
    sa.Column('country', sa.String()),
    sa.Column('travel_style', sa.JSON()),
    sa.Column('updated_at', sa.DateTime())
)




def upgrade() -> None:

    now = datetime.now(timezone.utc)
        
    op.bulk_insert(
        users_table,
        [
            {
                "id": "usr0001",
                "email": "alice.smith@example.com",
                "password_hash": "dummy_hash_1",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0002",
                "email": "bob.jones@example.com",
                "password_hash": "dummy_hash_2",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0003",
                "email": "claire.morel@example.com",
                "password_hash": "dummy_hash_3",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0004",
                "email": "david.kim@example.com",
                "password_hash": "dummy_hash_4",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0005",
                "email": "elena.rostova@example.com",
                "password_hash": "dummy_hash_5",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0006",
                "email": "fatima.zahra@example.com",
                "password_hash": "dummy_hash_6",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0007",
                "email": "giovanni.rossi@example.com",
                "password_hash": "dummy_hash_7",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0008",
                "email": "hana.tanaka@example.com",
                "password_hash": "dummy_hash_8",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0009",
                "email": "liam.oconnor@example.com",
                "password_hash": "dummy_hash_9",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            },
            {
                "id": "usr0010",
                "email": "maya.lin@example.com",
                "password_hash": "dummy_hash_10",
                "created_at": now,
                "updated_at": now,
                "google_id": None
            }
        ]
    )
    op.bulk_insert(
        profiles_table,
        [
            {
                "user_id": "usr0001",
                "full_name": "Alice Smith",
                "bio": "Chasing mountain peaks and hidden trails.",
                "image_url": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
                "country": "Morocco",
                "travel_style": ["Adventure", "Nature & Wildlife"],
                "updated_at": now
            },
            {
                "user_id": "usr0002",
                "full_name": "Bob Jones",
                "bio": "Capturing street life and architecture one frame at a time.",
                "image_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
                "country": "France",
                "travel_style": ["Photography", "City Exploration"],
                "updated_at": now
            },
            {
                "user_id": "usr0003",
                "full_name": "Claire Morel",
                "bio": "Passionate about local cuisines and night markets.",
                "image_url": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
                "country": "Canada",
                "travel_style": ["Food & Culinary", "City Exploration"],
                "updated_at": now
            },
            {
                "user_id": "usr0004",
                "full_name": "David Kim",
                "bio": "History buff exploring ancient ruins and heritage sites.",
                "image_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
                "country": "South Korea",
                "travel_style": ["History & Heritage"],
                "updated_at": now
            },
            {
                "user_id": "usr0005",
                "full_name": "Elena Rostova",
                "bio": "Sunsets, coastal breezes, and barefoot beach days.",
                "image_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
                "country": "Spain",
                "travel_style": ["Beach Getaways", "Chill & Relax"],
                "updated_at": now
            },
            {
                "user_id": "usr0006",
                "full_name": "Fatima Zahra",
                "bio": "Seeking peace, yoga retreats, and mountain wellness.",
                "image_url": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
                "country": "Morocco",
                "travel_style": ["Wellness & Retreat", "Nature & Wildlife"],
                "updated_at": now
            },
            {
                "user_id": "usr0007",
                "full_name": "Giovanni Rossi",
                "bio": "Wandering through ancient alleys and museums.",
                "image_url": "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150",
                "country": "Italy",
                "travel_style": ["History & Heritage", "City Exploration", "Food & Culinary"],
                "updated_at": now
            },
            {
                "user_id": "usr0008",
                "full_name": "Hana Tanaka",
                "bio": "Wildlife photographer tracking rare species.",
                "image_url": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150",
                "country": "Japan",
                "travel_style": ["Photography", "Nature & Wildlife"],
                "updated_at": now
            },
            {
                "user_id": "usr0009",
                "full_name": "Liam O'Connor",
                "bio": "Just looking for a quiet beach hammock to disconnect.",
                "image_url": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
                "country": "Ireland",
                "travel_style": ["Chill & Relax", "Beach Getaways"],
                "updated_at": now
            },
            {
                "user_id": "usr0010",
                "full_name": "Maya Lin",
                "bio": "Backpacking across continents for extreme thrills.",
                "image_url": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
                "country": "United States",
                "travel_style": ["Adventure", "Photography", "Nature & Wildlife"],
                "updated_at": now
            }
        ]
    )



    


def downgrade() -> None:
    """Downgrade schema."""
    pass
