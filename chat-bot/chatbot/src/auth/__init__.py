"""Auth package initialization."""
from .better_auth import better_auth
from .middleware import get_current_user, get_optional_user

__all__ = [
    "better_auth",
    "get_current_user",
    "get_optional_user",
]
