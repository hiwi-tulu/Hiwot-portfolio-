import logging
import os
import struct
import uuid
import zlib
from dataclasses import dataclass
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

logger = logging.getLogger(__name__)
MAX_CERTIFICATE_SIZE = 5 * 1024 * 1024
_DEFAULT_STORAGE_DIR = Path(__file__).resolve().parents[2] / "storage" / "certificates"
CERTIFICATE_STORAGE_DIR = Path(
    os.getenv("CERTIFICATE_STORAGE_DIR", str(_DEFAULT_STORAGE_DIR))
).expanduser()
_FILE_TYPES = {
    ".pdf": ("application/pdf", "pdf"),
    ".jpg": ("image/jpeg", "image"),
    ".jpeg": ("image/jpeg", "image"),
    ".png": ("image/png", "image"),
}
_JPEG_START_OF_FRAME_MARKERS = {
    0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
    0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF,
}


@dataclass(frozen=True)
class StoredCertificate:
    filename: str
    content_type: str
    file_type: str


def _valid_png(content: bytes) -> bool:
    if not content.startswith(b"\x89PNG\r\n\x1a\n"):
        return False

    position = 8
    has_header = False
    has_image_data = False
    while position + 12 <= len(content):
        chunk_size = int.from_bytes(content[position:position + 4], "big")
        chunk_end = position + 12 + chunk_size
        if chunk_end > len(content):
            return False

        chunk_type = content[position + 4:position + 8]
        chunk_data = content[position + 8:position + 8 + chunk_size]
        expected_crc = int.from_bytes(content[position + 8 + chunk_size:chunk_end], "big")
        if zlib.crc32(chunk_type + chunk_data) & 0xFFFFFFFF != expected_crc:
            return False

        if not has_header:
            if chunk_type != b"IHDR" or chunk_size != 13:
                return False
            width, height = struct.unpack(">II", chunk_data[:8])
            if not width or not height or width > 20000 or height > 20000:
                return False
            if width * height > 50_000_000:
                return False
            has_header = True
        elif chunk_type == b"IHDR":
            return False

        if chunk_type == b"IDAT":
            has_image_data = True
        if chunk_type == b"IEND":
            return (
                chunk_size == 0
                and has_header
                and has_image_data
                and chunk_end == len(content)
            )
        position = chunk_end

    return False


def _valid_jpeg(content: bytes) -> bool:
    if not content.startswith(b"\xff\xd8\xff") or not content.endswith(b"\xff\xd9"):
        return False

    position = 2
    has_frame = False
    while position < len(content) - 2:
        if content[position] != 0xFF:
            return False
        while position < len(content) and content[position] == 0xFF:
            position += 1
        if position >= len(content):
            return False

        marker = content[position]
        position += 1
        if marker == 0xD9:
            return has_frame and position == len(content)
        if marker == 0xD8 or marker == 0x00:
            return False
        if marker == 0x01 or 0xD0 <= marker <= 0xD7:
            continue
        if position + 2 > len(content):
            return False

        segment_size = int.from_bytes(content[position:position + 2], "big")
        segment_end = position + segment_size
        if segment_size < 2 or segment_end > len(content):
            return False
        if marker in _JPEG_START_OF_FRAME_MARKERS:
            if segment_size < 8:
                return False
            height = int.from_bytes(content[position + 3:position + 5], "big")
            width = int.from_bytes(content[position + 5:position + 7], "big")
            if not width or not height or width > 20000 or height > 20000:
                return False
            if width * height > 50_000_000:
                return False
            has_frame = True
        if marker == 0xDA:
            return has_frame and segment_end < len(content) - 2
        position = segment_end

    return False


def _valid_pdf(content: bytes) -> bool:
    return (
        content.startswith(b"%PDF-1.")
        and b"%%EOF" in content[-1024:]
    )


def _content_matches_extension(extension: str, content: bytes) -> bool:
    if extension == ".pdf":
        return _valid_pdf(content)
    if extension in {".jpg", ".jpeg"}:
        return _valid_jpeg(content)
    if extension == ".png":
        return _valid_png(content)
    return False


async def store_certificate_upload(upload: UploadFile) -> StoredCertificate:
    extension = Path(upload.filename or "").suffix.lower()
    try:
        if extension not in _FILE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail="Upload a PDF, JPG/JPEG, or PNG certificate.",
            )
        if upload.size is not None and upload.size > MAX_CERTIFICATE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Certificate files must be 5 MB or smaller.",
            )
        content = await upload.read(MAX_CERTIFICATE_SIZE + 1)
    finally:
        await upload.close()

    if len(content) > MAX_CERTIFICATE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Certificate files must be 5 MB or smaller.",
        )
    if not _content_matches_extension(extension, content):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="The file contents do not match a valid supported certificate format.",
        )

    content_type, file_type = _FILE_TYPES[extension]
    filename = f"{uuid.uuid4().hex}{extension}"
    try:
        CERTIFICATE_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
        file_path = CERTIFICATE_STORAGE_DIR / filename
        descriptor = os.open(file_path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        with os.fdopen(descriptor, "wb") as saved_file:
            saved_file.write(content)
    except OSError as exc:
        logger.error("Certificate file storage failed (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The certificate file could not be stored.",
        ) from None

    return StoredCertificate(filename, content_type, file_type)


def certificate_storage_path(filename: str) -> Path:
    storage_root = CERTIFICATE_STORAGE_DIR.resolve()
    candidate = (storage_root / filename).resolve()
    if candidate.parent != storage_root:
        raise ValueError("Invalid stored certificate path.")
    return candidate


def certificate_type_for_filename(filename: str) -> tuple[str, str]:
    extension = Path(filename).suffix.lower()
    try:
        return _FILE_TYPES[extension]
    except KeyError:
        raise ValueError("Invalid stored certificate extension.") from None


def remove_certificate_file(filename: str) -> None:
    certificate_storage_path(filename).unlink(missing_ok=True)
