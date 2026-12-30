import logging
from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.database import SessionLocal
from app.models import Admin
from app.security import hash_password

logger = logging.getLogger(__name__)
email_adapter = TypeAdapter(EmailStr)


def create_initial_admin() -> int:
    try:
        with SessionLocal() as db:
            existing_admin_id = db.scalar(select(Admin.id).limit(1))
    except SQLAlchemyError as exc:
        logger.error("Admin account check failed (%s).", type(exc).__name__)
        print("The database could not be checked; no account was created.")
        return 1

    if existing_admin_id is not None:
        print("An administrator already exists; no account was created.")
        return 0

    username = input("Administrator username: ").strip()
    if not username or len(username) > 100:
        print("Username must contain 1 to 100 characters.")
        return 1

    try:
        email = str(email_adapter.validate_python(input("Administrator email: ").strip()))
    except ValidationError:
        print("Enter a valid email address.")
        return 1

    if len(email) > 255:
        print("Email must be no longer than 255 characters.")
        return 1

    password = getpass("Password (minimum 12 characters): ")
    confirmation = getpass("Confirm password: ")
    if len(password) < 12:
        print("Password must contain at least 12 characters.")
        return 1
    if password != confirmation:
        print("Passwords do not match.")
        return 1

    password_hash = hash_password(password)
    password = ""
    confirmation = ""

    try:
        with SessionLocal() as db:
            duplicate = db.scalar(
                select(Admin.id)
                .where(or_(Admin.username == username, Admin.email == email))
                .limit(1)
            )
            if duplicate is not None:
                print("That username or email is already in use; no account was created.")
                return 1

            db.add(
                Admin(
                    username=username,
                    email=email,
                    password_hash=password_hash,
                )
            )
            db.commit()
    except IntegrityError:
        print("That username or email is already in use; no account was created.")
        return 1
    except SQLAlchemyError as exc:
        logger.error("Admin account creation failed (%s).", type(exc).__name__)
        print("The database operation failed; no account was created.")
        return 1

    print("Administrator account created. The password was stored as an Argon2 hash.")
    return 0


if __name__ == "__main__":
    raise SystemExit(create_initial_admin())
