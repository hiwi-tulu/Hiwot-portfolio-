import logging
import os
from urllib.parse import urlsplit

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine
from app.routes import certificates_router, contacts_router, projects_router
from app.routers import (
    admin_certificates_router,
    admin_contact_messages_router,
    admin_router,
    auth_router,
)

app = FastAPI(title="Hiwot Tulu Portfolio API")
logger = logging.getLogger(__name__)


def _allowed_origins() -> list[str]:
    configured_origins = os.getenv("CORS_ALLOWED_ORIGINS")
    if configured_origins is None:
        return ["http://localhost:5173", "http://127.0.0.1:5173"]

    origins = [origin.strip().rstrip("/") for origin in configured_origins.split(",")]
    if not origins or any(not origin or origin == "*" for origin in origins):
        raise ValueError("CORS_ALLOWED_ORIGINS must contain explicit origins.")

    local_hosts = {"localhost", "127.0.0.1", "::1"}
    for origin in origins:
        try:
            parsed = urlsplit(origin)
            hostname = parsed.hostname
            parsed.port
        except ValueError as exc:
            raise ValueError("CORS_ALLOWED_ORIGINS contains an invalid origin.") from exc

        if (
            parsed.scheme not in {"http", "https"}
            or not hostname
            or parsed.username is not None
            or parsed.password is not None
            or parsed.path
            or parsed.query
            or parsed.fragment
        ):
            raise ValueError("CORS_ALLOWED_ORIGINS contains an invalid origin.")
        if parsed.scheme != "https" and hostname.lower() not in local_hosts:
            raise ValueError("Non-local CORS origins must use HTTPS.")

    return list(dict.fromkeys(origins))


app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(projects_router)
app.include_router(contacts_router)
app.include_router(certificates_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(admin_certificates_router)
app.include_router(admin_contact_messages_router)


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "Portfolio backend is running!"}


@app.get("/health")
def health_check() -> dict[str, str]:
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1")).scalar_one()
    except SQLAlchemyError as exc:
        logger.error("Database health check failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"status": "unhealthy", "database": "unavailable"},
        ) from None
    return {"status": "healthy", "database": "ok"}
