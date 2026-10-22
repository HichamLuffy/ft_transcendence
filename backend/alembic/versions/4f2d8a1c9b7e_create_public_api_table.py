"""create public api table

Revision ID: 4f2d8a1c9b7e
Revises: 32e60e3f813b
Create Date: 2026-10-22

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "4f2d8a1c9b7e"
down_revision: Union[str, Sequence[str], None] = "32e60e3f813b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "public_api",
        sa.Column("user_id", sa.String(length=7), nullable=False),
        sa.Column("hash_key", sa.String(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
        ),
        sa.Column(
            "last_used_at",
            sa.DateTime(timezone=True),
            nullable=True,
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("user_id"),
        sa.UniqueConstraint("hash_key"),
    )


def downgrade() -> None:
    op.drop_table("public_api")