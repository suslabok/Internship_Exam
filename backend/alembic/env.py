from alembic import context

from app import models  # noqa: F401  (import models so Alembic can see the tables)
from app.database import Base, engine

# Reuse the app's engine, so the database URL lives only in .env
with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
