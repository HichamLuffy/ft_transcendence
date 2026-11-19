"""empty message

Revision ID: 23bb78fee519
Revises: 05d288867a43, c1cd782d3647
Create Date: 2026-11-19 15:46:35.964155

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '23bb78fee519'
down_revision: Union[str, Sequence[str], None] = ('05d288867a43', 'c1cd782d3647')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
