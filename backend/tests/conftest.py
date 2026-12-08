import os
from wsgiref import headers

# Set before importing the app, so tests never touch your real database or secret
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["JWT_SECRET"] = "testsecret"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app

@pytest.fixture
def gql():
    """A function that sends GraphQL requests to the app with a fresh database."""
    engine = create_engine(
         "sqlite:///", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)

    def test_db():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = test_db
    client = TestClient(app)

    def send(query, variables=None, tokens=None):
        headers = {"Authorization": f"Bearer {tokens}"} if tokens else {}
        body = {"query": query, "variables": variables}
        return client.post("/graphql", json=body, headers=headers)

    yield send
    app.dependency_overrides.clear()
