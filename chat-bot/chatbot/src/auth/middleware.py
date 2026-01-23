"""
JWT authentication middleware for FastAPI.

Validates JWT tokens and injects user information into requests.
"""
from fastapi import Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional, Dict, Any

from .better_auth import better_auth

# HTTP Bearer token security scheme
security = HTTPBearer()


class JWTMiddleware:
    """Middleware for JWT token validation."""

    @staticmethod
    def get_token_from_header(authorization: str) -> Optional[str]:
        """
        Extract JWT token from Authorization header.

        Args:
            authorization: Authorization header value (e.g., "Bearer <token>")

        Returns:
            JWT token string or None
        """
        if not authorization:
            return None

        parts = authorization.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return None

        return parts[1]

    @staticmethod
    def validate_token(token: str) -> Dict[str, Any]:
        """
        Validate JWT token and return claims.

        Args:
            token: JWT token string

        Returns:
            Token claims dictionary

        Raises:
            HTTPException: If token is invalid or expired
        """
        claims = better_auth.validate_token(token)

        if not claims:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return claims

    @staticmethod
    async def get_current_user(
        credentials: HTTPAuthorizationCredentials = security
    ) -> Dict[str, Any]:
        """
        FastAPI dependency to get current authenticated user from JWT.

        Usage:
            @app.get("/protected")
            async def protected_route(user: dict = Depends(get_current_user)):
                return {"user_id": user["sub"]}

        Args:
            credentials: HTTP Bearer credentials from request

        Returns:
            User claims from JWT token

        Raises:
            HTTPException: If authentication fails
        """
        token = credentials.credentials
        return JWTMiddleware.validate_token(token)

    @staticmethod
    async def get_optional_user(request: Request) -> Optional[Dict[str, Any]]:
        """
        Get current user if authenticated, None otherwise.

        Useful for endpoints that work with or without authentication.

        Args:
            request: FastAPI request object

        Returns:
            User claims if authenticated, None otherwise
        """
        authorization = request.headers.get("Authorization")
        if not authorization:
            return None

        token = JWTMiddleware.get_token_from_header(authorization)
        if not token:
            return None

        try:
            return better_auth.validate_token(token)
        except Exception:
            return None


# Export dependency for use in route handlers
get_current_user = JWTMiddleware.get_current_user
get_optional_user = JWTMiddleware.get_optional_user
