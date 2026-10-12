"""merge migration heads

Revision ID: 537dd63b419c
Revises: 27b5ecb64d5f, e52432a000dd
Create Date: 2026-10-12 10:27:39.271322

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '537dd63b419c'
down_revision: Union[str, Sequence[str], None] = ('27b5ecb64d5f', 'e52432a000dd')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
