"""sync places columns with model

Revision ID: 30b291818a46
Revises: 29f5f6340fdf
Create Date: 2026-09-16 14:08:15.129071

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = '30b291818a46'
down_revision: Union[str, Sequence[str], None] = '29f5f6340fdf'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        'city',
        sa.Column('city', sqlmodel.sql.sqltypes.AutoString(), nullable=True)
    )
    op.add_column(
        'places',
        sa.Column('tags', sa.JSON(), nullable=True)
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('places', 'tags')
    op.drop_column('city', 'city')
