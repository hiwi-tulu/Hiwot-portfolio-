import logging
from typing import NoReturn

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Project
from app.routers.auth import get_current_admin
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectUpdate

logger = logging.getLogger(__name__)
router = APIRouter(
    prefix="/api/admin/projects",
    tags=["admin projects"],
    dependencies=[Depends(get_current_admin)],
)


def _raise_database_failure(
    db: Session, operation: str, detail: str, error: SQLAlchemyError
) -> NoReturn:
    try:
        db.rollback()
    except SQLAlchemyError as rollback_error:
        logger.error(
            "%s rollback failed (%s).", operation, type(rollback_error).__name__
        )
    logger.error("%s failed (%s).", operation, type(error).__name__)
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail=detail,
    ) from None


@router.post(
    "",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
) -> Project:
    project = Project(**project_data.model_dump())
    try:
        db.add(project)
        db.commit()
        db.refresh(project)
    except SQLAlchemyError as exc:
        _raise_database_failure(
            db, "Project creation", "The project could not be created.", exc
        )
    return project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
) -> Project:
    try:
        project = db.get(Project, project_id)
        if project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found.",
            )

        for field, value in project_data.model_dump(exclude_unset=True).items():
            setattr(project, field, value)
        db.commit()
        db.refresh(project)
    except SQLAlchemyError as exc:
        _raise_database_failure(
            db, "Project update", "The project could not be updated.", exc
        )
    return project


@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    try:
        project = db.get(Project, project_id)
        if project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found.",
            )
        db.delete(project)
        db.commit()
    except SQLAlchemyError as exc:
        _raise_database_failure(
            db, "Project deletion", "The project could not be deleted.", exc
        )
    return {"message": "Project deleted successfully."}
