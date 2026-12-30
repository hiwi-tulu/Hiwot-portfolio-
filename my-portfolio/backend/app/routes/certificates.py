import logging
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Certificate
from app.schemas.certificate import CertificateResponse
from app.services.certificate_storage import (
    certificate_storage_path,
    certificate_type_for_filename,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/certificates", tags=["certificates"])


def _response(certificate: Certificate) -> CertificateResponse:
    _, file_type = certificate_type_for_filename(certificate.file_path)
    return CertificateResponse(
        id=certificate.id,
        title=certificate.title,
        issuer=certificate.issuer,
        issue_date=certificate.issue_date,
        credential_id=certificate.credential_id,
        credential_url=certificate.credential_url,
        file_url=f"/api/certificates/{certificate.id}/file",
        file_type=file_type,
        created_at=certificate.created_at,
    )


@router.get("", response_model=list[CertificateResponse])
def list_certificates(db: Session = Depends(get_db)) -> list[CertificateResponse]:
    statement = select(Certificate).order_by(
        Certificate.issue_date.desc(), Certificate.id.desc()
    )
    try:
        certificates = list(db.scalars(statement).all())
        return [_response(certificate) for certificate in certificates]
    except SQLAlchemyError as exc:
        logger.error("Certificate listing failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Certificates are temporarily unavailable.",
        ) from None


@router.get("/{certificate_id}/file")
def read_certificate_file(
    certificate_id: int,
    db: Session = Depends(get_db),
) -> FileResponse:
    try:
        certificate = db.get(Certificate, certificate_id)
    except SQLAlchemyError as exc:
        logger.error("Certificate file lookup failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Certificates are temporarily unavailable.",
        ) from None

    if certificate is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certificate not found.")

    try:
        file_path = certificate_storage_path(certificate.file_path)
        content_type, _ = certificate_type_for_filename(certificate.file_path)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certificate file not found.") from None

    if not file_path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certificate file not found.")

    suffix = Path(certificate.file_path).suffix.lower()
    return FileResponse(
        file_path,
        media_type=content_type,
        filename=f"certificate-{certificate.id}{suffix}",
        content_disposition_type="inline",
        headers={
            "Cache-Control": "no-store",
            "Content-Security-Policy": "sandbox; default-src 'none';",
            "X-Content-Type-Options": "nosniff",
        },
    )
