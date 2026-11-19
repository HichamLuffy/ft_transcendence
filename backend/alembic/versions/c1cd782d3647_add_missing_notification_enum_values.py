
"""add missing notification enum values

Revision ID: c1cd782d3647
Revises: 2fd9dd2f4c38
Create Date: 2026-11-19 15:08:06.845306
"""

from typing import Sequence, Union

from alembic import op

revision: str = 'c1cd782d3647'
down_revision: Union[str, Sequence[str], None] = '2fd9dd2f4c38'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    values = [
        "TRIP_JOIN_REQUEST",
        "TRIP_JOINED",
        "TRIP_LEFT",
        "TRIP_MEMBER_JOINED",
        "TRIP_MEMBER_LEFT",
        "CITY_RATE",
    ]

    with op.get_context().autocommit_block():
        for value in values:
            op.execute(
                f"ALTER TYPE notificationtype "
                f"ADD VALUE IF NOT EXISTS '{value}'"
            )


def downgrade() -> None:
    # PostgreSQL does not support directly removing ENUM values.
    pass
