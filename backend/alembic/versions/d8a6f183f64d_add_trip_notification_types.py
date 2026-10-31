"""add trip notification types

Revision ID: d8a6f183f64d
Revises: 8902972af853
Create Date: 2026-10-31 17:37:35.429262

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = 'd8a6f183f64d'
down_revision: Union[str, Sequence[str], None] = '8902972af853'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.get_context().autocommit_block():
        op.execute("ALTER TYPE notificationtype ADD VALUE IF NOT EXISTS 'TRIP'")
        op.execute("ALTER TYPE notificationtype ADD VALUE IF NOT EXISTS 'TRIP_INVITATIONS'")


def downgrade() -> None:
    """Downgrade schema."""
    pass
