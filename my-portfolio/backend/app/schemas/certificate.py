from datetime import date, datetime
from typing import Literal

from pydantic import AnyHttpUrl, BaseModel, Field, field_validator


class CertificateForm(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    issuer: str = Field(min_length=1, max_length=255)
    issue_date: date
    credential_id: str | None = Field(default=None, max_length=255)
    credential_url: AnyHttpUrl | None = Field(default=None, max_length=2048)

    @field_validator("title", "issuer")
    @classmethod
    def required_text_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be blank.")
        return value

    @field_validator("credential_id", "credential_url", mode="before")
    @classmethod
    def blank_optional_fields_become_none(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value


class CertificateResponse(BaseModel):
    id: int
    title: str
    issuer: str
    issue_date: date
    credential_id: str | None
    credential_url: str | None
    file_url: str
    file_type: Literal["pdf", "image"]
    created_at: datetime
