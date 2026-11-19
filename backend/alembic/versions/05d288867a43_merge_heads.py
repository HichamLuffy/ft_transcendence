"""merge heads

Revision ID: 05d288867a43
Revises: 2fd9dd2f4c38, ed3320f231a9
Create Date: 2026-11-19 15:03:16.596408

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '05d288867a43'
down_revision: Union[str, Sequence[str], None] = ('2fd9dd2f4c38', 'ed3320f231a9')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
