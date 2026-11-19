"""merge multiple migration heads

Revision ID: 2fd9dd2f4c38
Revises: 3c8b6857251f, c78b21e555aa
Create Date: 2026-11-19 10:32:21.421826

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '2fd9dd2f4c38'
down_revision: Union[str, Sequence[str], None] = ('3c8b6857251f', 'c78b21e555aa')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
