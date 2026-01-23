"""
User profile API endpoints.

Handles GET/PUT /api/profiles/me for user profile management.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any

from ..models import UserProfileResponse, UserProfileUpdate
from ..auth.middleware import get_current_user

router = APIRouter(prefix="/api/profiles", tags=["profiles"])


@router.get("/me", response_model=UserProfileResponse)
async def get_current_user_profile(
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> UserProfileResponse:
    """
    Get current user's profile.

    Args:
        current_user: Authenticated user from JWT token

    Returns:
        UserProfileResponse with profile data

    Raises:
        HTTPException: If profile not found
    """
    # TODO: Fetch from database
    # For now, return data from JWT token
    return UserProfileResponse(
        user_id=current_user.get("sub"),
        email=current_user.get("email"),
        full_name=current_user.get("full_name", ""),
        software_experience=current_user.get("experience_level", "intermediate"),
        hardware_experience=current_user.get("hardware_experience", "intermediate"),
        role=current_user.get("role", "student"),
        language_preference=current_user.get("language_preference", "en"),
        learning_preferences=current_user.get("learning_preferences"),
        created_at=current_user.get("iat"),
        last_active_at=None
    )


@router.put("/me", response_model=UserProfileResponse)
async def update_current_user_profile(
    profile_update: UserProfileUpdate,
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> UserProfileResponse:
    """
    Update current user's profile.

    Args:
        profile_update: Profile fields to update
        current_user: Authenticated user from JWT token

    Returns:
        Updated UserProfileResponse

    Raises:
        HTTPException: If update fails
    """
    # TODO: Update in database
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Profile update not yet implemented"
    )
