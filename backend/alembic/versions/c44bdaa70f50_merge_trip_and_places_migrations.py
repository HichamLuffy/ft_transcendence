"""merge trip and places migrations

Revision ID: c44bdaa70f50
Revises: 0fbb0f1b8bfe, 30b291818a46
Create Date: 2026-09-16 19:36:29.947395

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = 'c44bdaa70f50'
down_revision: Union[str, Sequence[str], None] = ('0fbb0f1b8bfe', '30b291818a46')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
