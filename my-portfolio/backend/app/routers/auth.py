import logging
import secrets

import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Admin
from app.schemas.auth import AccessTokenResponse, AdminResponse
from app.security import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    create_access_token,
    decode_access_token,
    hash_password,
    oauth2_scheme,
    verify_password,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth", tags=["authentication"])
_DUMMY_PASSWORD_HASH = hash_password(secrets.token_urlsafe(32))


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Incorrect username or password.",
        headers={"WWW-Authenticate": "Bearer"},
    )


@router.post("/login", response_model=AccessTokenResponse)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
) -> AccessTokenResponse:
    try:
        admin = db.scalar(
            select(Admin).where(Admin.username == form_data.username.strip())
        )
    except SQLAlchemyError as exc:
        logger.error("Admin login lookup failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is temporarily unavailable.",
        ) from None

    stored_hash = admin.password_hash if admin is not None else _DUMMY_PASSWORD_HASH
    password_matches = verify_password(form_data.password, stored_hash)
    if admin is None or not password_matches:
        raise _unauthorized()

    return AccessTokenResponse(
        access_token=create_access_token(str(admin.id)),
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


def get_current_admin(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> Admin:
    try:
        subject = decode_access_token(token)
        admin_id = int(subject)
        if admin_id < 1:
            raise ValueError("Invalid administrator ID.")
    except (jwt.InvalidTokenError, ValueError):
        raise _unauthorized() from None

    try:
        admin = db.get(Admin, admin_id)
    except SQLAlchemyError as exc:
        logger.error("Authenticated admin lookup failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is temporarily unavailable.",
        ) from None

    if admin is None:
        raise _unauthorized()
    return admin


@router.get("/me", response_model=AdminResponse)
def read_current_admin(
    current_admin: Admin = Depends(get_current_admin),
) -> Admin:
    return current_admin
