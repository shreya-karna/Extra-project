from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.engine import Engine
from sqlalchemy.orm import sessionmaker

from .database import Base, engine
from .routers.notes import router as notes_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    Base.metadata.create_all(bind=app.state.database_engine)
    yield


def create_app(database_engine: Engine = engine) -> FastAPI:
    app = FastAPI(
        title="Vectrah Clinical Note Review API",
        lifespan=lifespan,
    )
    app.state.database_engine = database_engine
    app.state.session_factory = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=database_engine,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        allow_methods=["GET", "POST", "PUT", "PATCH"],
        allow_headers=["Content-Type"],
    )
    app.include_router(notes_router)

    @app.get("/health")
    def health_check() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
