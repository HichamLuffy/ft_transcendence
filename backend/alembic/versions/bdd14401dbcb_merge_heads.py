"""merge heads

Revision ID: bdd14401dbcb
Revises: 279a317f178a, 4658c3c2bbcc
Create Date: 2026-10-17 10:19:33.814587

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = 'bdd14401dbcb'
down_revision: Union[str, Sequence[str], None] = ('279a317f178a', '4658c3c2bbcc')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
