"""merge migration heads

Revision ID: 4c47ad861c44
Revises: 32e60e3f813b, 7292b8d7e457
Create Date: 2026-10-23 12:50:19.834958

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '4c47ad861c44'
down_revision: Union[str, Sequence[str], None] = ('32e60e3f813b', '7292b8d7e457')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
