"""add new trip notification types

Revision ID: 785511490402
Revises: 91513c3e25e2
Create Date: 2026-11-14 12:53:27.168221

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '785511490402'
down_revision: Union[str, Sequence[str], None] = '91513c3e25e2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
