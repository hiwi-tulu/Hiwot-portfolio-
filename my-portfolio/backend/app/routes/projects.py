import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Project
from app.schemas.project import ProjectResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.get("", response_model=list[ProjectResponse])
def list_projects(db: Session = Depends(get_db)) -> list[Project]:
    statement = select(Project).order_by(Project.created_at.desc(), Project.id.desc())
    try:
        return list(db.scalars(statement).all())
    except SQLAlchemyError as exc:
        logger.error("Project listing failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=503,
            detail="Projects are temporarily unavailable.",
        ) from None


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)) -> Project:
    try:
        project = db.get(Project, project_id)
    except SQLAlchemyError as exc:
        logger.error("Project lookup failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=503,
            detail="Projects are temporarily unavailable.",
        ) from None
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found.")
    return project
