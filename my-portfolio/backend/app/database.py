import os
from collections.abc import Generator
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL, create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def _required_setting(name: str, allow_empty: bool = False) -> str:
    value = os.getenv(name)
    if value is None or (not value and not allow_empty):
        raise ValueError(f"Required database setting {name} is missing.")
    return value


def _mysql_connect_args(host: str, ca_path: str | None) -> dict[str, object]:
    local_hosts = {"localhost", "127.0.0.1", "::1"}
    normalized_host = host.strip("[]").rstrip(".").lower()

    if ca_path:
        certificate = Path(ca_path).expanduser()
        if not certificate.is_file():
            raise ValueError("DB_SSL_CA must point to an existing CA certificate.")
        return {
            "ssl_ca": str(certificate.resolve()),
            "ssl_verify_cert": True,
            "ssl_verify_identity": True,
        }

    if normalized_host not in local_hosts:
        raise ValueError("DB_SSL_CA is required for non-local database hosts.")
    return {}


try:
    database_port = int(_required_setting("DB_PORT"))
except ValueError as exc:
    raise ValueError("DB_PORT must be a valid integer.") from exc

database_host = _required_setting("DB_HOST")
database_url = URL.create(
    drivername="mysql+pymysql",
    username=_required_setting("DB_USER"),
    password=_required_setting("DB_PASSWORD", allow_empty=True),
    host=database_host,
    port=database_port,
    database=_required_setting("DB_NAME"),
)

engine = create_engine(
    database_url,
    pool_pre_ping=True,
    connect_args=_mysql_connect_args(database_host, os.getenv("DB_SSL_CA")),
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    """Shared base class for SQLAlchemy models."""


def get_db() -> Generator[Session, None, None]:
    """Provide one database session per request and always close it afterward."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_connection() -> None:
    """Run a smoke test against the configured MySQL-compatible database."""
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1")).scalar_one()
        database_name = connection.execute(text("SELECT DATABASE()")).scalar_one()

    if result != 1:
        raise RuntimeError(f"SELECT 1 returned unexpected result: {result!r}")
    if database_name != "portfolio_db":
        raise RuntimeError(
            f"Connected to {database_name!r}; expected 'portfolio_db'."
        )

    print(f"Connected to {database_name}; SELECT 1 returned {result}.")


if __name__ == "__main__":
    test_connection()
