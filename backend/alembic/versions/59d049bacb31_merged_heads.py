"""merged heads

Revision ID: 59d049bacb31
Revises: d8a6f183f64d, e55d58a23aa1
Create Date: 2026-10-31 17:58:38.752453

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '59d049bacb31'
down_revision: Union[str, Sequence[str], None] = ('d8a6f183f64d', 'e55d58a23aa1')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
