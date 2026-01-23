"""
Better Auth integration for user authentication.

Provides JWT token generation, validation, and user management.
"""
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from jose import JWTError, jwt
from passlib.context import CryptContext

from ..config.settings import settings
from ..models import UserProfileCreate, SignupRequest

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class BetterAuth:
    """Better Auth service for authentication and authorization."""

    def __init__(self):
        """Initialize Better Auth with configuration."""
        self.secret_key = settings.better_auth_secret
        self.algorithm = settings.jwt_algorithm
        self.token_expiration = settings.better_auth_token_expiration

    def hash_password(self, password: str) -> str:
        """
        Hash a password using bcrypt.

        Args:
            password: Plain text password

        Returns:
            Hashed password
        """
        return pwd_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """
        Verify a password against its hash.

        Args:
            plain_password: Plain text password
            hashed_password: Hashed password from database

        Returns:
            True if password matches, False otherwise
        """
        return pwd_context.verify(plain_password, hashed_password)

    def create_access_token(
        self,
        user_id: str,
        email: str,
        role: str,
        experience_level: str,
        additional_claims: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Create a JWT access token.

        Args:
            user_id: User's unique identifier
            email: User's email address
            role: User's role (student, educator, professional)
            experience_level: User's experience level (beginner, intermediate, advanced)
            additional_claims: Optional additional JWT claims

        Returns:
            Encoded JWT token
        """
        now = datetime.utcnow()
        expires_at = now + timedelta(seconds=self.token_expiration)

        claims = {
            "sub": user_id,
            "email": email,
            "role": role,
            "experience_level": experience_level,
            "iat": now,
            "exp": expires_at,
        }

        if additional_claims:
            claims.update(additional_claims)

        token = jwt.encode(claims, self.secret_key, algorithm=self.algorithm)
        return token

    def decode_token(self, token: str) -> Dict[str, Any]:
        """
        Decode and validate a JWT token.

        Args:
            token: JWT token string

        Returns:
            Decoded token claims

        Raises:
            JWTError: If token is invalid or expired
        """
        try:
            payload = jwt.decode(
                token,
                self.secret_key,
                algorithms=[self.algorithm]
            )
            return payload
        except JWTError as e:
            raise ValueError(f"Invalid token: {str(e)}")

    def validate_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Validate a JWT token and return claims if valid.

        Args:
            token: JWT token string

        Returns:
            Token claims if valid, None otherwise
        """
        try:
            return self.decode_token(token)
        except ValueError:
            return None

    def extract_user_id(self, token: str) -> Optional[str]:
        """
        Extract user ID from JWT token.

        Args:
            token: JWT token string

        Returns:
            User ID if token is valid, None otherwise
        """
        claims = self.validate_token(token)
        return claims.get("sub") if claims else None


# Global Better Auth instance
better_auth = BetterAuth()
