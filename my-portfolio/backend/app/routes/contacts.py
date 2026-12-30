import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ContactMessage
from app.schemas.contact_message import ContactMessageCreate, ContactMessageResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/contact", tags=["contact"])


@router.post(
    "",
    response_model=ContactMessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_contact_message(
    message_data: ContactMessageCreate,
    db: Session = Depends(get_db),
) -> ContactMessage:
    message = ContactMessage(
        name=message_data.name,
        email=str(message_data.email),
        subject=message_data.subject,
        message=message_data.message,
    )
    try:
        db.add(message)
        db.commit()
        db.refresh(message)
    except SQLAlchemyError as exc:
        try:
            db.rollback()
        except SQLAlchemyError as rollback_error:
            logger.error(
                "Contact message rollback failed (%s).",
                type(rollback_error).__name__,
            )
        logger.error("Contact message save failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Your message could not be saved right now. Please try again.",
        ) from None
    return message
