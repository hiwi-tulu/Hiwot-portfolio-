from datetime import datetime, timedelta, timezone
from pathlib import Path
from types import SimpleNamespace
import secrets
import struct
import zlib

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app import main, security
from app.database import _mysql_connect_args, get_db
from app.models import Admin, Certificate, ContactMessage, Project
from app.services import certificate_storage
from app.services.certificate_storage import MAX_CERTIFICATE_SIZE


_test_password = secrets.token_urlsafe(24)
_test_password_hash = security.hash_password(_test_password)


class FakeResult:
    def __init__(self, values):
        self.values = values

    def all(self):
        return self.values


class FakeSession:
    def __init__(self):
        self.admin = SimpleNamespace(
            id=1,
            username="test-admin",
            email="admin@example.com",
            password_hash=_test_password_hash,
            created_at=datetime.now(timezone.utc),
        )
        self.projects = {}
        self.certificates = {}
        self.messages = {}
        self.pending_add = []
        self.pending_delete = []
        self.rollback_count = 0
        self.fail_commit = False
        self.fail_read = False

    def scalar(self, statement):
        if self.fail_read:
            raise SQLAlchemyError("simulated read failure")
        entity = statement.column_descriptions[0].get("entity")
        if entity is Admin:
            return self.admin
        if "contactmessages.status" in str(statement):
            return sum(message.status == "unread" for message in self.messages.values())
        return len(self.messages)

    def scalars(self, statement):
        if self.fail_read:
            raise SQLAlchemyError("simulated read failure")
        entity = statement.column_descriptions[0].get("entity")
        if entity is Certificate:
            records = self.certificates
        elif entity is ContactMessage:
            records = self.messages
        else:
            records = self.projects
        values = list(records.values())
        if entity is ContactMessage:
            values.sort(
                key=lambda message: (
                    message.created_at or datetime.min.replace(tzinfo=timezone.utc),
                    message.id or 0,
                ),
                reverse=True,
            )
        limit = getattr(statement, "_limit_clause", None)
        offset = getattr(statement, "_offset_clause", None)
        start = getattr(offset, "value", 0) if offset is not None else 0
        end = start + limit.value if limit is not None else None
        return FakeResult(values[start:end])

    def get(self, model, record_id):
        if self.fail_read:
            raise SQLAlchemyError("simulated read failure")
        if model is Admin:
            return self.admin if record_id == self.admin.id else None
        if model is Certificate:
            records = self.certificates
        elif model is Project:
            records = self.projects
        elif model is ContactMessage:
            records = self.messages
        else:
            records = {}
        return records.get(record_id)

    def add(self, record):
        self.pending_add.append(record)

    def delete(self, record):
        self.pending_delete.append(record)

    def commit(self):
        if self.fail_commit:
            raise SQLAlchemyError("simulated commit failure")

        for record in self.pending_add:
            if isinstance(record, Certificate):
                records = self.certificates
            elif isinstance(record, Project):
                records = self.projects
            else:
                records = self.messages
            record.id = max(records, default=0) + 1
            if isinstance(record, ContactMessage):
                record.status = "unread"
            records[record.id] = record
        for record in self.pending_delete:
            if isinstance(record, Certificate):
                records = self.certificates
            elif isinstance(record, Project):
                records = self.projects
            else:
                records = self.messages
            records.pop(record.id, None)
        self.pending_add.clear()
        self.pending_delete.clear()

    def refresh(self, record):
        if not hasattr(record, "id") or record.id is None:
            raise AssertionError("Fake commit did not assign a primary key.")
        if getattr(record, "created_at", None) is None:
            record.created_at = datetime.now(timezone.utc)

    def rollback(self):
        self.rollback_count += 1
        self.pending_add.clear()
        self.pending_delete.clear()


@pytest.fixture
def api(tmp_path, monkeypatch):
    session = FakeSession()
    monkeypatch.setattr(certificate_storage, "CERTIFICATE_STORAGE_DIR", tmp_path)

    def override_db():
        yield session

    main.app.dependency_overrides[get_db] = override_db
    with TestClient(main.app) as client:
        yield client, session
    main.app.dependency_overrides.clear()


def _admin_token(client):
    response = client.post(
        "/api/auth/login",
        data={"username": "test-admin", "password": _test_password},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["token_type"] == "bearer"
    assert payload["expires_in"] > 0
    return payload["access_token"]


def _png_fixture():
    def chunk(name, data):
        body = name + data
        return (
            struct.pack(">I", len(data))
            + body
            + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)
        )

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(b"\x00\x00\x00\x00\xff"))
        + chunk(b"IEND", b"")
    )


def _jpeg_fixture():
    return (
        b"\xff\xd8"
        + b"\xff\xc0\x00\x0b\x08\x00\x01\x00\x01\x01\x01\x11\x00"
        + b"\xff\xda\x00\x08\x01\x01\x00\x00\x3f\x00\x00"
        + b"\xff\xd9"
    )


def _pdf_fixture():
    return b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"


def _certificate_form(**overrides):
    fields = {
        "title": "Automated certificate test",
        "issuer": "Test fixture only",
        "issue_date": "2026-01-02",
        "credential_id": "",
        "credential_url": "",
    }
    fields.update(overrides)
    return fields


def _upload_certificate(client, headers, filename, content):
    return client.post(
        "/api/admin/certificates",
        data=_certificate_form(),
        files={"file": (filename, content, "application/octet-stream")},
        headers=headers,
    )


def test_health_uses_database_and_returns_safe_status(api, monkeypatch):
    class Connection:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def execute(self, statement):
            return SimpleNamespace(scalar_one=lambda: 1)

    monkeypatch.setattr(main, "engine", SimpleNamespace(connect=Connection))
    client, _ = api
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "database": "ok"}


def test_public_projects_and_missing_project(api):
    client, _ = api
    assert client.get("/api/projects").json() == []
    missing = client.get("/api/projects/999")
    assert missing.status_code == 404


def test_project_read_database_errors_return_safe_503(api):
    client, session = api
    session.fail_read = True
    listing = client.get("/api/projects")
    lookup = client.get("/api/projects/1")
    assert listing.status_code == 503
    assert lookup.status_code == 503
    assert "simulated" not in listing.text + lookup.text


def test_contact_validation_and_success_are_isolated(api):
    client, session = api
    invalid_email = client.post(
        "/api/contact",
        json={
            "name": "Test",
            "email": "not-an-email",
            "subject": "Test",
            "message": "Test message",
        },
    )
    missing_fields = client.post("/api/contact", json={"name": "Test"})
    assert invalid_email.status_code == 422
    assert missing_fields.status_code == 422
    assert not session.pending_add

    response = client.post(
        "/api/contact",
        json={
            "name": "Test Contact",
            "email": "contact@example.com",
            "subject": "Isolated test",
            "message": "Stored only in the fake test session.",
        },
    )
    assert response.status_code == 201
    assert response.json()["status"] == "unread"
    assert len(session.messages) == 1


def test_contact_database_failure_rolls_back(api):
    client, session = api
    session.fail_commit = True
    response = client.post(
        "/api/contact",
        json={
            "name": "Test Contact",
            "email": "contact@example.com",
            "subject": "Failure test",
            "message": "This uses only the fake session.",
        },
    )
    assert response.status_code == 503
    assert session.rollback_count == 1
    assert session.messages == {}


def test_admin_contact_messages_listing_and_status_requires_auth(api):
    client, session = api
    unauthorized = client.get("/api/admin/contact-messages")
    assert unauthorized.status_code == 401
    assert client.patch(
        "/api/admin/contact-messages/1/status",
        json={"status": "read"},
    ).status_code == 401

    headers = {"Authorization": f"Bearer {_admin_token(client)}"}
    empty = client.get("/api/admin/contact-messages", headers=headers)
    assert empty.status_code == 200
    assert empty.json() == {
        "items": [],
        "total": 0,
        "unread_count": 0,
        "limit": 50,
        "offset": 0,
    }

    submitted = client.post(
        "/api/contact",
        json={
            "name": "Admin messages test sender",
            "email": "messages-test@example.com",
            "subject": "Test-only contact message",
            "message": "Clearly identified test record; fake session only.",
        },
    )
    assert submitted.status_code == 201
    message_id = submitted.json()["id"]
    assert submitted.json()["status"] == "unread"

    listed = client.get(
        "/api/admin/contact-messages?limit=1&offset=0",
        headers=headers,
    )
    assert listed.status_code == 200
    assert listed.json()["total"] == 1
    assert listed.json()["unread_count"] == 1
    assert listed.json()["items"][0]["id"] == message_id
    assert listed.json()["items"][0]["message"] == (
        "Clearly identified test record; fake session only."
    )
    assert client.get(f"/api/contact-messages/{message_id}").status_code == 404

    invalid_status = client.patch(
        f"/api/admin/contact-messages/{message_id}/status",
        json={"status": "archived"},
        headers=headers,
    )
    assert invalid_status.status_code == 422
    missing = client.patch(
        "/api/admin/contact-messages/999/status",
        json={"status": "read"},
        headers=headers,
    )
    assert missing.status_code == 404

    updated = client.patch(
        f"/api/admin/contact-messages/{message_id}/status",
        json={"status": "read"},
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "read"
    refreshed = client.get("/api/admin/contact-messages", headers=headers)
    assert refreshed.json()["items"][0]["status"] == "read"
    assert refreshed.json()["unread_count"] == 0
    assert session.messages[message_id].status == "read"


def test_login_me_and_invalid_credentials(api):
    client, _ = api
    invalid = client.post(
        "/api/auth/login",
        data={"username": "test-admin", "password": _test_password + "-wrong"},
    )
    assert invalid.status_code == 401

    token = _admin_token(client)
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["username"] == "test-admin"
    assert "email" in me.json()
    assert "password_hash" not in me.json()


def test_expired_and_untrusted_tokens_are_rejected(api):
    client, _ = api
    now = datetime.now(timezone.utc)
    expired = jwt.encode(
        {"sub": "1", "iat": now - timedelta(minutes=2), "exp": now - timedelta(minutes=1)},
        security.JWT_SECRET_KEY,
        algorithm=security.JWT_ALGORITHM,
    )
    untrusted = jwt.encode(
        {"sub": "1", "iat": now, "exp": now + timedelta(minutes=1)},
        secrets.token_urlsafe(48),
        algorithm=security.JWT_ALGORITHM,
    )
    for token in (expired, untrusted):
        response = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 401


def test_admin_project_crud_requires_auth_and_persists_in_fake_session(api):
    client, session = api
    project_payload = {
        "title": "Isolated project",
        "description": "Fake session only",
        "technologies": "React, FastAPI",
        "image": None,
        "github_url": None,
        "demo_url": None,
    }
    unauthorized = client.post("/api/admin/projects", json=project_payload)
    assert unauthorized.status_code == 401

    headers = {"Authorization": f"Bearer {_admin_token(client)}"}
    created = client.post("/api/admin/projects", json=project_payload, headers=headers)
    assert created.status_code == 201
    project_id = created.json()["id"]
    assert project_id in session.projects
    assert client.get(f"/api/projects/{project_id}").status_code == 200

    updated = client.put(
        f"/api/admin/projects/{project_id}",
        json={"title": "Updated isolated project"},
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated isolated project"

    missing = client.delete("/api/admin/projects/999", headers=headers)
    assert missing.status_code == 404
    deleted = client.delete(f"/api/admin/projects/{project_id}", headers=headers)
    assert deleted.status_code == 200
    assert project_id not in session.projects


def test_certificate_public_list_and_admin_crud(api):
    client, session = api
    assert client.get("/api/certificates").status_code == 200
    assert client.get("/api/certificates").json() == []
    headers = {"Authorization": f"Bearer {_admin_token(client)}"}

    created = _upload_certificate(client, headers, "test.pdf", _pdf_fixture())
    assert created.status_code == 201
    certificate = created.json()
    certificate_id = certificate["id"]
    stored_path = certificate_storage.CERTIFICATE_STORAGE_DIR / session.certificates[
        certificate_id
    ].file_path
    assert certificate["title"] == "Automated certificate test"
    assert certificate["file_type"] == "pdf"
    assert "file_path" not in certificate
    assert stored_path.is_file()

    public_list = client.get("/api/certificates")
    assert public_list.status_code == 200
    assert public_list.json()[0]["id"] == certificate_id
    public_file = client.get(certificate["file_url"])
    assert public_file.status_code == 200
    assert public_file.content == _pdf_fixture()
    assert public_file.headers["content-type"] == "application/pdf"
    assert public_file.headers["x-content-type-options"] == "nosniff"
    assert "sandbox" in public_file.headers["content-security-policy"]

    updated = client.put(
        f"/api/admin/certificates/{certificate_id}",
        data=_certificate_form(
            title="Updated automated certificate test",
            credential_id="TEST-ONLY-001",
            credential_url="https://example.com/verify/test",
        ),
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated automated certificate test"
    assert updated.json()["credential_id"] == "TEST-ONLY-001"
    assert updated.json()["credential_url"] == "https://example.com/verify/test"
    assert stored_path.is_file()

    replacement = client.put(
        f"/api/admin/certificates/{certificate_id}",
        data=_certificate_form(title="Replaced automated certificate test"),
        files={"file": ("test.png", _png_fixture(), "image/png")},
        headers=headers,
    )
    assert replacement.status_code == 200
    assert replacement.json()["file_type"] == "image"
    assert not stored_path.exists()

    new_path = certificate_storage.CERTIFICATE_STORAGE_DIR / session.certificates[
        certificate_id
    ].file_path
    deleted = client.delete(
        f"/api/admin/certificates/{certificate_id}",
        headers=headers,
    )
    assert deleted.status_code == 204
    assert certificate_id not in session.certificates
    assert not new_path.exists()
    assert client.get("/api/certificates").json() == []


@pytest.mark.parametrize(
    ("filename", "content", "expected_type", "content_type"),
    [
        ("test.png", _png_fixture(), "image", "image/png"),
        ("test.jpg", _jpeg_fixture(), "image", "image/jpeg"),
        ("test.pdf", _pdf_fixture(), "pdf", "application/pdf"),
    ],
)
def test_certificate_upload_accepts_supported_file_contents(
    api, filename, content, expected_type, content_type
):
    client, session = api
    headers = {"Authorization": f"Bearer {_admin_token(client)}"}
    response = _upload_certificate(client, headers, filename, content)
    assert response.status_code == 201
    certificate_id = response.json()["id"]
    file_response = client.get(response.json()["file_url"])
    assert file_response.status_code == 200
    assert file_response.headers["content-type"] == content_type
    assert response.json()["file_type"] == expected_type
    assert client.delete(
        f"/api/admin/certificates/{certificate_id}",
        headers=headers,
    ).status_code == 204
    assert session.certificates == {}


@pytest.mark.parametrize(
    ("filename", "content", "expected_status"),
    [
        ("program.exe", b"MZ\x00\x00not a certificate", 415),
        ("renamed.png", _pdf_fixture(), 415),
        ("broken.pdf", b"%PDF-1.4 but no end marker", 415),
    ],
)
def test_certificate_upload_rejects_unsupported_or_mismatched_files(
    api, filename, content, expected_status
):
    client, session = api
    headers = {"Authorization": f"Bearer {_admin_token(client)}"}
    response = _upload_certificate(client, headers, filename, content)
    assert response.status_code == expected_status
    assert session.certificates == {}
    assert list(certificate_storage.CERTIFICATE_STORAGE_DIR.iterdir()) == []


def test_certificate_upload_rejects_files_over_five_megabytes(api):
    client, session = api
    headers = {"Authorization": f"Bearer {_admin_token(client)}"}
    oversized = b"%PDF-1.4\n" + b"x" * MAX_CERTIFICATE_SIZE + b"%%EOF"
    response = _upload_certificate(client, headers, "large.pdf", oversized)
    assert response.status_code == 413
    assert session.certificates == {}
    assert list(certificate_storage.CERTIFICATE_STORAGE_DIR.iterdir()) == []


def test_certificate_management_requires_authentication(api):
    client, _ = api
    unauthorized = client.post(
        "/api/admin/certificates",
        data=_certificate_form(),
        files={"file": ("test.pdf", _pdf_fixture(), "application/pdf")},
    )
    assert unauthorized.status_code == 401
    assert client.put(
        "/api/admin/certificates/1",
        data=_certificate_form(),
    ).status_code == 401
    assert client.delete("/api/admin/certificates/1").status_code == 401


def test_certificate_write_database_failure_removes_uploaded_file(api):
    client, session = api
    session.fail_commit = True
    headers = {"Authorization": f"Bearer {_admin_token(client)}"}
    response = _upload_certificate(client, headers, "test.pdf", _pdf_fixture())
    assert response.status_code == 503
    assert session.rollback_count == 1
    assert session.certificates == {}
    assert list(certificate_storage.CERTIFICATE_STORAGE_DIR.iterdir()) == []


def test_project_write_database_failure_rolls_back(api):
    client, session = api
    session.fail_commit = True
    headers = {"Authorization": f"Bearer {_admin_token(client)}"}
    response = client.post(
        "/api/admin/projects",
        json={
            "title": "Rollback test",
            "description": None,
            "technologies": None,
            "image": None,
            "github_url": None,
            "demo_url": None,
        },
        headers=headers,
    )
    assert response.status_code == 503
    assert session.rollback_count == 1
    assert session.projects == {}


def test_database_tls_configuration(tmp_path: Path):
    assert _mysql_connect_args("localhost", None) == {}
    with pytest.raises(ValueError, match="required"):
        _mysql_connect_args("db.example.com", None)
    with pytest.raises(ValueError, match="existing CA"):
        _mysql_connect_args("db.example.com", str(tmp_path / "missing.pem"))

    ca_file = tmp_path / "test-ca.pem"
    ca_file.write_text("test-only certificate fixture", encoding="utf-8")
    options = _mysql_connect_args("db.example.com", str(ca_file))
    assert options["ssl_ca"] == str(ca_file.resolve())
    assert options["ssl_verify_cert"] is True
    assert options["ssl_verify_identity"] is True


def test_cors_origins_are_explicit_and_production_uses_https(monkeypatch):
    monkeypatch.delenv("CORS_ALLOWED_ORIGINS", raising=False)
    assert main._allowed_origins() == [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    monkeypatch.setenv("CORS_ALLOWED_ORIGINS", "https://portfolio.example")
    assert main._allowed_origins() == ["https://portfolio.example"]
    monkeypatch.setenv("CORS_ALLOWED_ORIGINS", "*")
    with pytest.raises(ValueError, match="explicit"):
        main._allowed_origins()
    monkeypatch.setenv("CORS_ALLOWED_ORIGINS", "http://portfolio.example")
    with pytest.raises(ValueError, match="HTTPS"):
        main._allowed_origins()
