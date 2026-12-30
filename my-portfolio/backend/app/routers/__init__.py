from app.routers.admin import router as admin_router
from app.routers.auth import router as auth_router
from app.routers.certificates import router as admin_certificates_router
from app.routers.contact_messages import router as admin_contact_messages_router

__all__ = [
    "admin_router",
    "auth_router",
    "admin_certificates_router",
    "admin_contact_messages_router",
]
