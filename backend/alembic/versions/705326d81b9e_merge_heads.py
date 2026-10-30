"""merge heads

Revision ID: 705326d81b9e
Revises: 1af5b15e2963, 56236231474a
Create Date: 2026-10-30 19:19:46.005813

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '705326d81b9e'
down_revision: Union[str, Sequence[str], None] = ('1af5b15e2963', '56236231474a')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
