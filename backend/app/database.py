from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import DATABASE_URL

# Create the SQLAlchemy engine, which manages the connection pool to the database
engine = create_engine(DATABASE_URL)

# Create a configured "Session" factory; calling SessionLocal() creates a new database session
SessionLocal = sessionmaker(bind=engine)


# Base class that all ORM database models will inherit from to map classes to tables
class Base(DeclarativeBase):
    pass


# Dependency function (commonly used in frameworks like FastAPI) to manage session lifecycles
def get_db():
    """Give each request its own session and always close it afterwards."""
    # Instantiate a new database session for the incoming request
    db = SessionLocal()
    try:
        # Provide the active session to the caller/route handler
        yield db
    finally:
        db.close()
