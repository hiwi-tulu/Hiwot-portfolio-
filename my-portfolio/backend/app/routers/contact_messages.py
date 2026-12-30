import logging

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ContactMessage
from app.routers.auth import get_current_admin
from app.schemas.contact_message import (
    ContactMessagePage,
    ContactMessageResponse,
    ContactMessageStatusUpdate,
)

logger = logging.getLogger(__name__)
router = APIRouter(
    prefix="/api/admin/contact-messages",
    tags=["admin contact messages"],
    dependencies=[Depends(get_current_admin)],
)


@router.get("", response_model=ContactMessagePage)
def list_contact_messages(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> ContactMessagePage:
    try:
        total = db.scalar(select(func.count()).select_from(ContactMessage)) or 0
        unread_count = (
            db.scalar(
                select(func.count())
                .select_from(ContactMessage)
                .where(ContactMessage.status == "unread")
            )
            or 0
        )
        messages = db.scalars(
            select(ContactMessage)
            .order_by(ContactMessage.created_at.desc(), ContactMessage.id.desc())
            .limit(limit)
            .offset(offset)
        ).all()
    except SQLAlchemyError as exc:
        logger.error("Contact message listing failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Contact messages are temporarily unavailable.",
        ) from None

    return ContactMessagePage(
        items=messages,
        total=total,
        unread_count=unread_count,
        limit=limit,
        offset=offset,
    )


@router.patch("/{message_id}/status", response_model=ContactMessageResponse)
def update_contact_message_status(
    message_id: int,
    status_update: ContactMessageStatusUpdate,
    db: Session = Depends(get_db),
) -> ContactMessage:
    try:
        message = db.get(ContactMessage, message_id)
        if message is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contact message not found.",
            )
        message.status = status_update.status
        db.commit()
        db.refresh(message)
    except SQLAlchemyError as exc:
        try:
            db.rollback()
        except SQLAlchemyError as rollback_error:
            logger.error(
                "Contact message status rollback failed (%s).",
                type(rollback_error).__name__,
            )
        logger.error(
            "Contact message status update failed (%s).", type(exc).__name__
        )
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The contact message status could not be updated.",
        ) from None
    return message
