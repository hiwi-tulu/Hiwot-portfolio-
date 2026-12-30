import logging
from typing import Annotated, NoReturn

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Certificate
from app.routers.auth import get_current_admin
from app.schemas.certificate import CertificateForm, CertificateResponse
from app.services.certificate_storage import (
    remove_certificate_file,
    store_certificate_upload,
)

logger = logging.getLogger(__name__)
router = APIRouter(
    prefix="/api/admin/certificates",
    tags=["admin certificates"],
    dependencies=[Depends(get_current_admin)],
)


def _raise_database_failure(
    db: Session,
    operation: str,
    detail: str,
    error: SQLAlchemyError,
    cleanup_file: str | None = None,
) -> NoReturn:
    try:
        db.rollback()
    except SQLAlchemyError as rollback_error:
        logger.error(
            "%s rollback failed (%s).", operation, type(rollback_error).__name__
        )
    if cleanup_file:
        try:
            remove_certificate_file(cleanup_file)
        except OSError as cleanup_error:
            logger.error(
                "%s cleanup failed (%s).", operation, type(cleanup_error).__name__
            )
    logger.error("%s failed (%s).", operation, type(error).__name__)
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail=detail,
    ) from None


def _certificate_response(certificate: Certificate) -> CertificateResponse:
    from app.routes.certificates import _response

    return _response(certificate)


def _set_metadata(certificate: Certificate, data: CertificateForm) -> None:
    certificate.title = data.title
    certificate.issuer = data.issuer
    certificate.issue_date = data.issue_date
    certificate.credential_id = data.credential_id
    certificate.credential_url = (
        str(data.credential_url) if data.credential_url is not None else None
    )


@router.post(
    "",
    response_model=CertificateResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_certificate(
    data: Annotated[CertificateForm, Form()],
    file: Annotated[UploadFile, File()],
    db: Session = Depends(get_db),
) -> CertificateResponse:
    stored_file = await store_certificate_upload(file)
    certificate = Certificate(
        title=data.title,
        issuer=data.issuer,
        issue_date=data.issue_date,
        credential_id=data.credential_id,
        credential_url=(
            str(data.credential_url) if data.credential_url is not None else None
        ),
        file_path=stored_file.filename,
    )
    try:
        db.add(certificate)
        db.commit()
        db.refresh(certificate)
    except SQLAlchemyError as exc:
        _raise_database_failure(
            db,
            "Certificate creation",
            "The certificate could not be saved.",
            exc,
            cleanup_file=stored_file.filename,
        )
    return _certificate_response(certificate)


@router.put("/{certificate_id}", response_model=CertificateResponse)
async def update_certificate(
    certificate_id: int,
    data: Annotated[CertificateForm, Form()],
    file: Annotated[UploadFile | None, File()] = None,
    db: Session = Depends(get_db),
) -> CertificateResponse:
    try:
        certificate = db.get(Certificate, certificate_id)
    except SQLAlchemyError as exc:
        _raise_database_failure(
            db,
            "Certificate lookup",
            "The certificate could not be loaded.",
            exc,
        )
    if certificate is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Certificate not found.",
        )

    old_file = certificate.file_path
    stored_file = await store_certificate_upload(file) if file is not None else None
    _set_metadata(certificate, data)
    if stored_file is not None:
        certificate.file_path = stored_file.filename

    try:
        db.commit()
        db.refresh(certificate)
    except SQLAlchemyError as exc:
        _raise_database_failure(
            db,
            "Certificate update",
            "The certificate could not be updated.",
            exc,
            cleanup_file=stored_file.filename if stored_file is not None else None,
        )

    if stored_file is not None:
        try:
            remove_certificate_file(old_file)
        except OSError as exc:
            logger.error("Replaced certificate cleanup failed (%s).", type(exc).__name__)
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="The certificate was updated, but its previous file could not be removed.",
            ) from None
    return _certificate_response(certificate)


@router.delete(
    "/{certificate_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_certificate(
    certificate_id: int,
    db: Session = Depends(get_db),
) -> None:
    try:
        certificate = db.get(Certificate, certificate_id)
        if certificate is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Certificate not found.",
            )
        stored_file = certificate.file_path
        db.delete(certificate)
        db.commit()
    except SQLAlchemyError as exc:
        _raise_database_failure(
            db,
            "Certificate deletion",
            "The certificate could not be deleted.",
            exc,
        )

    try:
        remove_certificate_file(stored_file)
    except OSError as exc:
        logger.error("Deleted certificate file cleanup failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The certificate record was deleted, but its file could not be removed.",
        ) from None
