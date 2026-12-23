from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import URL, create_engine
from sqlalchemy.engine import Engine

from app.main import create_app


@pytest.fixture
def client(tmp_path) -> Iterator[TestClient]:
    test_database_path = tmp_path / "test_clinical_notes.db"
    test_engine: Engine = create_engine(
        URL.create("sqlite", database=str(test_database_path)),
        connect_args={"check_same_thread": False},
    )
    test_app = create_app(database_engine=test_engine)

    try:
        with TestClient(test_app) as test_client:
            yield test_client
    finally:
        test_engine.dispose()
