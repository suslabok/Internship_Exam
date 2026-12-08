"""match models"""
from alembic import op
import sqlalchemy as sa


revision = 'e71fa6021928'
down_revision = '909b71a3603b'
branch_labels = None
depends_on = None


def upgrade():
    # users: rename the old column and make email longer
    op.alter_column("users", "password", new_column_name="password_hash")
    op.alter_column("users", "email", type_=sa.String(255))
    op.alter_column("users", "created_at", server_default=sa.func.now())

    # tasks: add updated_at and make the text columns longer
    op.add_column(
        "tasks",
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.alter_column("tasks", "title", type_=sa.String(150))
    op.alter_column("tasks", "status", type_=sa.String(20))
    op.alter_column("tasks", "priority", type_=sa.String(20))
    op.alter_column("tasks", "created_at", server_default=sa.func.now())


def downgrade():
    op.drop_column("tasks", "updated_at")
    op.alter_column("users", "password_hash", new_column_name="password")