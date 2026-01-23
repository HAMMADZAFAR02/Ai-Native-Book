"""
Authentication API endpoints.

Handles signup, login, logout with Better Auth integration.
"""
from fastapi import APIRouter, HTTPException, status
from datetime import datetime

from ..models import SignupRequest, LoginRequest, AuthResponse, UserProfileResponse
from ..auth.better_auth import better_auth

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup", response_model=AuthResponse)
async def signup(request: SignupRequest) -> AuthResponse:
    """
    Register a new user.

    Args:
        request: Signup request with email, password, and profile data

    Returns:
        AuthResponse with JWT token and user profile

    Raises:
        HTTPException: If signup fails (e.g., email already exists)
    """
    # TODO: Check if email already exists in database
    # TODO: Create user in database

    # Hash password
    password_hash = better_auth.hash_password(request.password)

    # For now, create mock user
    user_id = "mock-user-id"

    # Create JWT token
    access_token = better_auth.create_access_token(
        user_id=user_id,
        email=request.email,
        role=request.role,
        experience_level=request.software_experience,
        additional_claims={
            "hardware_experience": request.hardware_experience,
            "language_preference": request.language_preference,
        }
    )

    # Create user profile response
    user_profile = UserProfileResponse(
        user_id=user_id,
        email=request.email,
        full_name=request.full_name,
        software_experience=request.software_experience,
        hardware_experience=request.hardware_experience,
        role=request.role,
        language_preference=request.language_preference,
        learning_preferences=None,
        created_at=datetime.utcnow(),
        last_active_at=None
    )

    return AuthResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=better_auth.token_expiration,
        user=user_profile
    )


@router.post("/login", response_model=AuthResponse)
async def login(request: LoginRequest) -> AuthResponse:
    """
    Authenticate user and return JWT token.

    Args:
        request: Login request with email and password

    Returns:
        AuthResponse with JWT token and user profile

    Raises:
        HTTPException: If authentication fails
    """
    # TODO: Fetch user from database by email
    # TODO: Verify password with better_auth.verify_password()

    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Login not yet implemented - database integration required"
    )


@router.post("/logout")
async def logout():
    """
    Logout user (client-side token removal).

    Returns:
        Success message
    """
    return {"message": "Logged out successfully. Remove token from client."}


@router.post("/refresh")
async def refresh_token():
    """
    Refresh JWT access token.

    Returns:
        New access token

    Raises:
        HTTPException: If refresh fails
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Token refresh not yet implemented"
    )
